const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 4173);
const PUBLIC_DIR = path.join(__dirname, 'public');

// In-memory store for API testing exercises (400 / 401 / 403 / 404 / 500)
let nextId = 3;
let tasks = [
  { id: 1, title: 'Review Locator Ladder', done: false, owner: 'member' },
  { id: 2, title: 'Practice Auto-waiting', done: true, owner: 'admin' },
];

const TOKENS = {
  'token-admin-secret': { email: 'admin@autobase.local', role: 'admin' },
  'token-member-secret': { email: 'member@autobase.local', role: 'member' },
};

function parseCookies(cookieHeader = '') {
  return Object.fromEntries(
    cookieHeader
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((pair) => {
        const idx = pair.indexOf('=');
        return idx === -1 ? [pair, ''] : [pair.slice(0, idx), decodeURIComponent(pair.slice(idx + 1))];
      }),
  );
}

function getAuthUser(req) {
  const authHeader = req.headers['authorization'] || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (TOKENS[token]) return TOKENS[token];
  }
  const cookies = parseCookies(req.headers.cookie);
  if (cookies.session_token && TOKENS[cookies.session_token]) {
    return TOKENS[cookies.session_token];
  }
  return null;
}

function sendJson(res, status, payload, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const { pathname } = url;

  // Health check for Playwright webServer
  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, service: 'autobase-sandbox' });
  }

  // Auth Login endpoint (returns Bearer token + sets session_token cookie for storageState exercises)
  if (pathname === '/api/login' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      if (!body.email || !body.password) {
        return sendJson(res, 400, { error: 'MISSING_FIELDS', message: 'email and password are required' });
      }
      if (body.email === 'admin@autobase.local' && body.password === 'Admin@123') {
        return sendJson(
          res,
          200,
          { token: 'token-admin-secret', role: 'admin', email: body.email },
          { 'Set-Cookie': 'session_token=token-admin-secret; Path=/; HttpOnly' },
        );
      }
      if (body.email === 'member@autobase.local' && body.password === 'Member@123') {
        return sendJson(
          res,
          200,
          { token: 'token-member-secret', role: 'member', email: body.email },
          { 'Set-Cookie': 'session_token=token-member-secret; Path=/; HttpOnly' },
        );
      }
      return sendJson(res, 401, { error: 'INVALID_CREDENTIALS', message: 'Wrong email or password' });
    } catch {
      return sendJson(res, 400, { error: 'INVALID_JSON', message: 'Malformed JSON body' });
    }
  }

  // Profile endpoint -> 401 if unauthenticated, 200 if valid token/cookie
  if (pathname === '/api/profile' && req.method === 'GET') {
    const user = getAuthUser(req);
    if (!user) {
      return sendJson(res, 401, { error: 'UNAUTHORIZED', message: 'Missing or invalid token' });
    }
    return sendJson(res, 200, user);
  }

  // Admin-only endpoint -> 401 if unauthenticated, 403 if member, 200 if admin
  if (pathname === '/api/admin/users' && req.method === 'GET') {
    const user = getAuthUser(req);
    if (!user) {
      return sendJson(res, 401, { error: 'UNAUTHORIZED', message: 'Authentication required' });
    }
    if (user.role !== 'admin') {
      return sendJson(res, 403, { error: 'FORBIDDEN', message: 'Admin role required' });
    }
    return sendJson(res, 200, {
      users: [
        { email: 'admin@autobase.local', role: 'admin' },
        { email: 'member@autobase.local', role: 'member' },
      ],
    });
  }

  // Tasks CRUD -> 200 / 201 / 400 / 404
  if (pathname === '/api/tasks' && req.method === 'GET') {
    return sendJson(res, 200, { items: tasks });
  }

  if (pathname === '/api/tasks' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
        return sendJson(res, 400, { error: 'VALIDATION_ERROR', field: 'title', message: 'Title is required' });
      }
      const item = { id: nextId++, title: body.title.trim(), done: Boolean(body.done), owner: 'member' };
      tasks.push(item);
      return sendJson(res, 201, item);
    } catch {
      return sendJson(res, 400, { error: 'INVALID_JSON', message: 'Malformed JSON body' });
    }
  }

  const taskMatch = pathname.match(/^\/api\/tasks\/(\d+)$/);
  if (taskMatch) {
    const id = Number(taskMatch[1]);
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) {
      return sendJson(res, 404, { error: 'NOT_FOUND', message: `Task ${id} does not exist` });
    }
    if (req.method === 'GET') {
      return sendJson(res, 200, tasks[idx]);
    }
    if (req.method === 'PATCH') {
      const body = await readBody(req);
      if (typeof body.title === 'string') tasks[idx].title = body.title.trim();
      if (typeof body.done === 'boolean') tasks[idx].done = body.done;
      return sendJson(res, 200, tasks[idx]);
    }
    if (req.method === 'DELETE') {
      const [removed] = tasks.splice(idx, 1);
      return sendJson(res, 200, { deleted: removed.id });
    }
  }

  // Simulated 500 endpoint for API error-handling drills
  if (pathname === '/api/orders/500' && req.method === 'GET') {
    return sendJson(res, 500, { error: 'INTERNAL_ERROR', traceId: 'trace-500-demo', message: 'Database connection lost' });
  }

  // File download endpoint for waitForEvent('download') drills
  if (pathname === '/download/sample-report.txt' && req.method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'attachment; filename="sample-report.txt"',
    });
    return res.end('AutoBase Sample Export\nStatus: READY\n');
  }

  // Static files
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.join(PUBLIC_DIR, path.normalize(safePath));
  if (filePath.startsWith(PUBLIC_DIR) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const mime =
      ext === '.html'
        ? 'text/html; charset=utf-8'
        : ext === '.js'
          ? 'text/javascript; charset=utf-8'
          : ext === '.css'
            ? 'text/css; charset=utf-8'
            : 'text/plain; charset=utf-8';
    res.writeHead(200, { 'Content-Type': mime });
    return fs.createReadStream(filePath).pipe(res);
  }

  sendJson(res, 404, { error: 'ROUTE_NOT_FOUND', path: pathname });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`AutoBase Sandbox running at http://127.0.0.1:${PORT}`);
});
