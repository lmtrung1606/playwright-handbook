import fs from 'node:fs';
import path from 'node:path';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { Redis } from '@upstash/redis';
import type { AdminUserSummary, CloudUserProfile, LearnerLocalState } from '@/types/study';

export const SUPER_ADMIN_EMAIL = (
  process.env.ADMIN_APPROVER_EMAIL || 'trungminh203@gmail.com'
)
  .trim()
  .toLowerCase();

const USERS_INDEX_KEY = 'ph:users:index';
const userKey = (email: string) => `ph:user:${email.trim().toLowerCase()}`;
const progressKey = (email: string) => `ph:progress:${email.trim().toLowerCase()}`;

export const EMPTY_LEARNER_STATE: LearnerLocalState = {
  version: 2,
  completedLessons: {},
  starredLessons: {},
  personalNotes: {},
  flashcardRatings: {},
  quizAnswers: {},
  personalMistakes: [],
};

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}

function getNeonUrl(): string {
  return (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
}

let _sql: NeonQueryFunction<false, false> | null = null;
let _neonSchemaPromise: Promise<void> | null = null;

function getNeonSql(): NeonQueryFunction<false, false> | null {
  const url = getNeonUrl();
  if (!url) return null;
  if (!_sql) {
    _sql = neon(url);
  }
  return _sql;
}

async function ensureNeonSchema(sql: NeonQueryFunction<false, false>): Promise<void> {
  if (!_neonSchemaPromise) {
    _neonSchemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS ph_users (
          email TEXT PRIMARY KEY,
          profile JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS ph_progress (
          email TEXT PRIMARY KEY,
          state JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((err) => {
      _neonSchemaPromise = null;
      throw err;
    });
  }
  await _neonSchemaPromise;
}

function parseJsonColumn<T>(val: unknown): T | null {
  if (!val) return null;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return null;
    }
  }
  return val as T;
}

function getRedisCredentials(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  if (url && token) return { url, token };
  return null;
}

let _redis: Redis | null = null;
function getRedis(): Redis | null {
  const creds = getRedisCredentials();
  if (!creds) return null;
  if (!_redis) {
    _redis = new Redis({ url: creds.url, token: creds.token });
  }
  return _redis;
}

export function isCloudStorageConfigured(): boolean {
  if (getNeonUrl() || getRedisCredentials()) return true;
  // Local dev/test uses a persistent local JSON store safely when not running on Vercel serverless
  return process.env.VERCEL !== '1';
}

interface LocalStoreFile {
  users: Record<string, CloudUserProfile>;
  progress: Record<string, LearnerLocalState>;
}

function getLocalStorePath(): string {
  return process.env.LOCAL_STORE_FILE_PATH || path.join(process.cwd(), '.local-cloud-store.json');
}

function readLocalStore(): LocalStoreFile {
  try {
    const p = getLocalStorePath();
    if (!fs.existsSync(p)) return { users: {}, progress: {} };
    const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
    return {
      users: parsed.users || {},
      progress: parsed.progress || {},
    };
  } catch {
    return { users: {}, progress: {} };
  }
}

function writeLocalStore(store: LocalStoreFile): void {
  if (process.env.VERCEL === '1') {
    throw new Error('CLOUD_DATABASE_NOT_CONFIGURED');
  }
  const p = getLocalStorePath();
  fs.writeFileSync(p, JSON.stringify(store, null, 2), 'utf8');
}

export function sanitizeProgress(input: Partial<LearnerLocalState> | null | undefined): LearnerLocalState {
  const raw = input || {};
  const completedLessons: Record<string, string> = {};
  if (raw.completedLessons && typeof raw.completedLessons === 'object') {
    for (const [k, v] of Object.entries(raw.completedLessons)) {
      if (/^C\d{2}$/.test(k) && typeof v === 'string') {
        completedLessons[k] = v.slice(0, 40);
      }
    }
  }

  const starredLessons: Record<string, boolean> = {};
  if (raw.starredLessons && typeof raw.starredLessons === 'object') {
    for (const [k, v] of Object.entries(raw.starredLessons)) {
      if (/^C\d{2}$/.test(k) && Boolean(v)) {
        starredLessons[k] = true;
      }
    }
  }

  const personalNotes: Record<string, string> = {};
  if (raw.personalNotes && typeof raw.personalNotes === 'object') {
    for (const [k, v] of Object.entries(raw.personalNotes)) {
      if (/^C\d{2}$/.test(k) && typeof v === 'string' && v.trim()) {
        personalNotes[k] = v.slice(0, 4000);
      }
    }
  }

  const flashcardRatings: Record<string, 'hard' | 'medium' | 'easy'> = {};
  if (raw.flashcardRatings && typeof raw.flashcardRatings === 'object') {
    for (const [k, v] of Object.entries(raw.flashcardRatings)) {
      if (v === 'hard' || v === 'medium' || v === 'easy') {
        flashcardRatings[k.slice(0, 24)] = v;
      }
    }
  }

  const quizAnswers: Record<string, { selectedIndex: number; correct: boolean }> = {};
  if (raw.quizAnswers && typeof raw.quizAnswers === 'object') {
    for (const [k, v] of Object.entries(raw.quizAnswers)) {
      if (v && typeof v.selectedIndex === 'number' && typeof v.correct === 'boolean') {
        quizAnswers[k.slice(0, 24)] = {
          selectedIndex: v.selectedIndex,
          correct: v.correct,
        };
      }
    }
  }

  const personalMistakes = Array.isArray(raw.personalMistakes)
    ? raw.personalMistakes
        .filter((m) => m && typeof m.mistakeTitle === 'string' && m.mistakeTitle.trim())
        .slice(0, 200)
        .map((m) => ({
          lessonId: typeof m.lessonId === 'string' && /^C\d{2}$/.test(m.lessonId) ? m.lessonId : 'C01',
          date: typeof m.date === 'string' ? m.date.slice(0, 20) : new Date().toISOString().slice(0, 10),
          mistakeTitle: String(m.mistakeTitle).trim().slice(0, 200),
          whatHappened: String(m.whatHappened || '').trim().slice(0, 1000),
          howFixed: String(m.howFixed || '').trim().slice(0, 1000),
          keyRule: String(m.keyRule || '').trim().slice(0, 500),
        }))
    : [];

  return {
    version: 2,
    completedLessons,
    starredLessons,
    personalNotes,
    flashcardRatings,
    quizAnswers,
    personalMistakes,
    lastLessonId:
      typeof raw.lastLessonId === 'string' && /^C\d{2}$/.test(raw.lastLessonId)
        ? raw.lastLessonId
        : undefined,
    updatedAt: new Date().toISOString(),
  };
}

export async function getUserProfile(rawEmail: string): Promise<CloudUserProfile | null> {
  const email = rawEmail.trim().toLowerCase();
  const sql = getNeonSql();
  if (sql) {
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT profile FROM ph_users WHERE email = ${email} LIMIT 1`;
    return rows.length > 0 ? parseJsonColumn<CloudUserProfile>(rows[0].profile) : null;
  }

  const redis = getRedis();
  if (redis) {
    const profile = await redis.get<CloudUserProfile>(userKey(email));
    return profile || null;
  }

  if (process.env.VERCEL === '1') return null;
  const store = readLocalStore();
  return store.users[email] || null;
}

async function saveUserProfile(profile: CloudUserProfile): Promise<CloudUserProfile> {
  const email = profile.email.trim().toLowerCase();
  const normalized: CloudUserProfile = { ...profile, email };

  const sql = getNeonSql();
  if (sql) {
    await ensureNeonSchema(sql);
    const jsonPayload = JSON.stringify(normalized);
    await sql`
      INSERT INTO ph_users (email, profile, updated_at)
      VALUES (${email}, ${jsonPayload}::jsonb, NOW())
      ON CONFLICT (email)
      DO UPDATE SET profile = EXCLUDED.profile, updated_at = NOW()
    `;
    return normalized;
  }

  const redis = getRedis();
  if (redis) {
    await Promise.all([
      redis.set(userKey(email), normalized),
      redis.sadd(USERS_INDEX_KEY, email),
    ]);
    return normalized;
  }

  const store = readLocalStore();
  store.users[email] = normalized;
  writeLocalStore(store);
  return normalized;
}

export async function getOrInitUser(input: {
  email: string;
  name?: string | null;
  image?: string | null;
}): Promise<CloudUserProfile> {
  const email = input.email.trim().toLowerCase();
  const admin = isAdminEmail(email);
  const now = new Date().toISOString();

  if (!isCloudStorageConfigured()) {
    return {
      email,
      name: input.name || email.split('@')[0],
      image: input.image || null,
      role: admin ? 'admin' : 'learner',
      status: admin ? 'approved' : 'unrequested',
      note: '',
      requestedAt: null,
      lastEmailSentAt: null,
      reviewedAt: admin ? now : null,
      createdAt: now,
      updatedAt: now,
    };
  }

  const existing = await getUserProfile(email);
  if (existing) {
    const needsAdminUpgrade = admin && (existing.role !== 'admin' || existing.status !== 'approved');
    const nameChanged = Boolean(input.name && input.name !== existing.name);
    const imageChanged = Boolean(input.image && input.image !== existing.image);
    if (needsAdminUpgrade || nameChanged || imageChanged) {
      return saveUserProfile({
        ...existing,
        name: input.name || existing.name,
        image: input.image ?? existing.image,
        role: admin ? 'admin' : existing.role,
        status: admin ? 'approved' : existing.status,
        updatedAt: now,
      });
    }
    return existing;
  }

  return saveUserProfile({
    email,
    name: input.name || email.split('@')[0],
    image: input.image || null,
    role: admin ? 'admin' : 'learner',
    status: admin ? 'approved' : 'unrequested',
    note: '',
    requestedAt: null,
    lastEmailSentAt: null,
    reviewedAt: admin ? now : null,
    createdAt: now,
    updatedAt: now,
  });
}

export async function submitAccessRequest(
  rawEmail: string,
  noteInput: string,
  fallbackUser?: { name?: string | null; image?: string | null },
): Promise<{ profile: CloudUserProfile; shouldSendEmail: boolean }> {
  const email = rawEmail.trim().toLowerCase();
  const base = await getOrInitUser({
    email,
    name: fallbackUser?.name,
    image: fallbackUser?.image,
  });

  if (base.status === 'approved') {
    return { profile: base, shouldSendEmail: false };
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const cleanNote = (noteInput || '').trim().slice(0, 240);

  // Anti-spam cooldown: send at most 1 email per 24 hours per pending Gmail
  const cooldownMs = 24 * 60 * 60 * 1000;
  const recentlyEmailed =
    base.lastEmailSentAt && now.getTime() - new Date(base.lastEmailSentAt).getTime() < cooldownMs;

  const shouldSendEmail = !recentlyEmailed;

  const updated = await saveUserProfile({
    ...base,
    status: 'pending',
    note: cleanNote || base.note,
    requestedAt: base.requestedAt || nowIso,
    lastEmailSentAt: shouldSendEmail ? nowIso : base.lastEmailSentAt,
    updatedAt: nowIso,
  });

  return { profile: updated, shouldSendEmail };
}

export async function reviewUserAccess(
  rawEmail: string,
  decision: 'approved' | 'rejected' | 'revoked',
): Promise<CloudUserProfile | null> {
  const email = rawEmail.trim().toLowerCase();
  if (isAdminEmail(email) && decision !== 'approved') {
    return getUserProfile(email);
  }
  const existing =
    (await getUserProfile(email)) ||
    (await getOrInitUser({ email, name: email.split('@')[0], image: null }));

  const now = new Date().toISOString();
  return saveUserProfile({
    ...existing,
    status: decision,
    reviewedAt: now,
    updatedAt: now,
  });
}

export async function getUserProgress(rawEmail: string): Promise<LearnerLocalState> {
  const email = rawEmail.trim().toLowerCase();
  const sql = getNeonSql();
  if (sql) {
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT state FROM ph_progress WHERE email = ${email} LIMIT 1`;
    const parsed = rows.length > 0 ? parseJsonColumn<LearnerLocalState>(rows[0].state) : null;
    return parsed ? sanitizeProgress(parsed) : { ...EMPTY_LEARNER_STATE };
  }

  const redis = getRedis();
  if (redis) {
    const saved = await redis.get<LearnerLocalState>(progressKey(email));
    return saved ? sanitizeProgress(saved) : { ...EMPTY_LEARNER_STATE };
  }

  if (process.env.VERCEL === '1') {
    return { ...EMPTY_LEARNER_STATE };
  }
  const store = readLocalStore();
  return store.progress[email] ? sanitizeProgress(store.progress[email]) : { ...EMPTY_LEARNER_STATE };
}

export async function saveUserProgress(
  rawEmail: string,
  input: Partial<LearnerLocalState>,
): Promise<LearnerLocalState> {
  const email = rawEmail.trim().toLowerCase();
  const clean = sanitizeProgress(input);

  const sql = getNeonSql();
  if (sql) {
    await ensureNeonSchema(sql);
    const jsonPayload = JSON.stringify(clean);
    await sql`
      INSERT INTO ph_progress (email, state, updated_at)
      VALUES (${email}, ${jsonPayload}::jsonb, NOW())
      ON CONFLICT (email)
      DO UPDATE SET state = EXCLUDED.state, updated_at = NOW()
    `;
    return clean;
  }

  const redis = getRedis();
  if (redis) {
    await redis.set(progressKey(email), clean);
    return clean;
  }

  const store = readLocalStore();
  store.progress[email] = clean;
  writeLocalStore(store);
  return clean;
}

export async function listAllUsersWithProgress(): Promise<AdminUserSummary[]> {
  const sql = getNeonSql();
  if (sql) {
    await ensureNeonSchema(sql);
    const rows = await sql`
      SELECT u.profile, p.state
      FROM ph_users u
      LEFT JOIN ph_progress p ON p.email = u.email
    `;
    const list: AdminUserSummary[] = [];
    for (const row of rows) {
      const profile = parseJsonColumn<CloudUserProfile>(row.profile);
      if (!profile) continue;
      const progress = parseJsonColumn<LearnerLocalState>(row.state) || EMPTY_LEARNER_STATE;
      const completedLessonIds = Object.keys(progress.completedLessons || {});
      list.push({
        ...profile,
        completedCount: completedLessonIds.length,
        completedLessonIds,
        lastLessonId: progress.lastLessonId || 'C01',
        progressUpdatedAt: progress.updatedAt || null,
      });
    }
    return sortAdminSummaries(list);
  }

  const redis = getRedis();
  let emails: string[] = [];

  if (redis) {
    const members = await redis.smembers<string[]>(USERS_INDEX_KEY);
    emails = members || [];
  } else if (process.env.VERCEL !== '1') {
    const store = readLocalStore();
    emails = Object.keys(store.users);
  }

  const summaries: Array<AdminUserSummary | null> = await Promise.all(
    emails.map(async (email): Promise<AdminUserSummary | null> => {
      const [profile, progress] = await Promise.all([
        getUserProfile(email),
        getUserProgress(email),
      ]);
      if (!profile) return null;
      const completedLessonIds = Object.keys(progress.completedLessons || {});
      return {
        ...profile,
        completedCount: completedLessonIds.length,
        completedLessonIds,
        lastLessonId: progress.lastLessonId || 'C01',
        progressUpdatedAt: progress.updatedAt || null,
      } satisfies AdminUserSummary;
    }),
  );

  return sortAdminSummaries(summaries.filter((u): u is AdminUserSummary => u !== null));
}

function sortAdminSummaries(items: AdminUserSummary[]): AdminUserSummary[] {
  return items.sort((a, b) => {
    const order = { pending: 0, approved: 1, unrequested: 2, rejected: 3, revoked: 4 };
    const diff = order[a.status] - order[b.status];
    if (diff !== 0) return diff;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export async function countPendingRequests(): Promise<number> {
  if (!isCloudStorageConfigured()) return 0;
  const sql = getNeonSql();
  if (sql) {
    await ensureNeonSchema(sql);
    const rows = await sql`
      SELECT COUNT(*)::int AS cnt
      FROM ph_users
      WHERE profile->>'status' = 'pending'
    `;
    return Number(rows[0]?.cnt || 0);
  }
  const users = await listAllUsersWithProgress();
  return users.filter((u) => u.status === 'pending').length;
}

export async function deleteUserCompletely(rawEmail: string): Promise<boolean> {
  const email = rawEmail.trim().toLowerCase();
  if (!email || isAdminEmail(email)) {
    return false;
  }

  const sql = getNeonSql();
  if (sql) {
    await ensureNeonSchema(sql);
    await sql`DELETE FROM ph_progress WHERE email = ${email}`;
    await sql`DELETE FROM ph_users WHERE email = ${email}`;
    return true;
  }

  const redis = getRedis();
  if (redis) {
    await Promise.all([
      redis.del(userKey(email)),
      redis.del(progressKey(email)),
      redis.srem(USERS_INDEX_KEY, email),
    ]);
    return true;
  }

  if (process.env.VERCEL === '1') {
    return false;
  }

  const store = readLocalStore();
  delete store.users[email];
  delete store.progress[email];
  writeLocalStore(store);
  return true;
}
