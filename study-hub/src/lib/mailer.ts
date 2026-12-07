import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { SUPER_ADMIN_EMAIL } from '@/lib/store';
import type { CloudUserProfile } from '@/types/study';

function getSigningSecret(): string {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    (process.env.VERCEL ? '' : 'local-dev-playwright-handbook-hmac-secret-2026');
  if (!secret) {
    throw new Error('AUTH_SECRET is required to sign approval tokens in production.');
  }
  return secret;
}

export function createApprovalToken(rawEmail: string): string {
  const email = rawEmail.trim().toLowerCase();
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`approve-v1:${email}`)
    .digest('hex');
}

export function verifyApprovalToken(rawEmail: string, token: string): boolean {
  if (!rawEmail || !token) return false;
  try {
    const expected = createApprovalToken(rawEmail);
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(token.trim(), 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendHtmlEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ delivered: boolean; channel: 'gmail_smtp' | 'resend' | 'dev_log' }> {
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').trim();
  const gmailUser = (process.env.GMAIL_SMTP_USER || SUPER_ADMIN_EMAIL).trim();

  if (gmailPass) {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });
    await transporter.sendMail({
      from: `"Playwright Handbook" <${gmailUser}>`,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    return { delivered: true, channel: 'gmail_smtp' };
  }

  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    const fromAddr = process.env.RESEND_FROM_EMAIL || 'Playwright Handbook <onboarding@resend.dev>';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });
    if (!res.ok) {
      throw new Error(`Resend API error: ${res.status}`);
    }
    return { delivered: true, channel: 'resend' };
  }

  console.info(`[Playwright Handbook Mailer DevLog] To: ${params.to} | Subject: ${params.subject}`);
  return { delivered: false, channel: 'dev_log' };
}

export async function sendAccessRequestNotification(params: {
  user: CloudUserProfile;
  baseUrl: string;
}): Promise<{ delivered: boolean; channel: string; approveUrl: string }> {
  const token = createApprovalToken(params.user.email);
  const approveUrl = `${params.baseUrl.replace(/\/$/, '')}/admin/approve?email=${encodeURIComponent(params.user.email)}&token=${encodeURIComponent(token)}`;

  const safeName = escapeHtml(params.user.name || params.user.email);
  const safeEmail = escapeHtml(params.user.email);
  const safeNote = escapeHtml(params.user.note || 'Không có lời nhắn đính kèm');

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:540px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;color:#1c1e21;">
      <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#2ead33;margin-bottom:8px;">
        Playwright Handbook · Access Control
      </div>
      <h2 style="margin:0 0 16px;font-size:20px;line-height:1.35;">
        Yêu cầu cấp quyền học mới từ ${safeName}
      </h2>
      <div style="background:#f8f9fb;border:1px solid #e5e7eb;border-radius:8px;padding:14px 16px;margin-bottom:20px;font-size:14px;line-height:1.6;">
        <div><strong>Họ tên:</strong> ${safeName}</div>
        <div><strong>Gmail:</strong> ${safeEmail}</div>
        <div><strong>Lời nhắn:</strong> ${safeNote}</div>
      </div>
      <a href="${approveUrl}" style="display:inline-block;background:#2ead33;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:11px 20px;border-radius:8px;">
        Mở trang Xác nhận Phê duyệt / Từ chối
      </a>
      <p style="margin:18px 0 0;font-size:12px;color:#6b7280;line-height:1.5;">
        Trang xác nhận yêu cầu thao tác bấm nút xác thực để chống trình quét liên kết tự động duyệt nhầm.
      </p>
    </div>
  `;

  const result = await sendHtmlEmail({
    to: SUPER_ADMIN_EMAIL,
    subject: `[Playwright Handbook] Duyệt quyền truy cập: ${params.user.name} (${params.user.email})`,
    html,
  });

  return { ...result, approveUrl };
}

export async function sendLearnerApprovedEmail(params: {
  user: CloudUserProfile;
  baseUrl: string;
}): Promise<void> {
  // Only send learner notification when Gmail SMTP is active (Resend sandbox without custom domain only delivers to owner)
  if (!(process.env.GMAIL_APP_PASSWORD || '').trim()) return;

  const safeName = escapeHtml(params.user.name || params.user.email);
  const appUrl = params.baseUrl.replace(/\/$/, '');
  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:540px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;color:#1c1e21;">
      <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#2ead33;margin-bottom:8px;">
        Playwright Handbook
      </div>
      <h2 style="margin:0 0 12px;font-size:20px;">
        Tài khoản của bạn đã được Admin phê duyệt
      </h2>
      <p style="font-size:14px;line-height:1.65;color:#374151;margin:0 0 20px;">
        Chào ${safeName}, yêu cầu truy cập <strong>Playwright Handbook</strong> của bạn đã được chấp thuận. Toàn bộ 42 bài học chuyên sâu, Flashcards, Quiz Soi Bug và tính năng đồng bộ tiến trình học theo Gmail đã sẵn sàng.
      </p>
      <a href="${appUrl}" style="display:inline-block;background:#2ead33;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:11px 20px;border-radius:8px;">
        Vào học ngay
      </a>
    </div>
  `;

  try {
    await sendHtmlEmail({
      to: params.user.email,
      subject: '[Playwright Handbook] Tài khoản của bạn đã được cấp quyền truy cập',
      html,
    });
  } catch {
    // Non-blocking welcome email
  }
}
