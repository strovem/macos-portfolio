export interface ContactInput {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  channel?: unknown;
}

export interface SanitizedContactPayload {
  name: string;
  email: string;
  message: string;
  channel: 'huseyin' | 'collaboration';
}

export type ContactValidationResult =
  | { ok: true; data: SanitizedContactPayload }
  | { ok: false; error: string };

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
}

const DEFAULT_TARGET_EMAIL = 'korumtashuseyin@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactPayload(input: ContactInput): ContactValidationResult {
  const rawName = typeof input.name === 'string' ? input.name.replace(/[\r\n]+/g, ' ').trim() : '';
  const rawEmail = typeof input.email === 'string' ? input.email.trim() : '';
  const rawMessage = typeof input.message === 'string' ? input.message.trim() : '';
  const channel: 'huseyin' | 'collaboration' =
    input.channel === 'collaboration' ? 'collaboration' : 'huseyin';

  if (rawName.length < 2) {
    return { ok: false, error: 'Please provide a valid name (at least 2 characters).' };
  }
  if (rawName.length > 100) {
    return { ok: false, error: 'Name must not exceed 100 characters.' };
  }
  if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }
  if (rawEmail.length > 254) {
    return { ok: false, error: 'Email must not exceed 254 characters.' };
  }
  if (rawMessage.length < 3) {
    return { ok: false, error: 'Please enter a message (at least 3 characters).' };
  }
  if (rawMessage.length > 5000) {
    return { ok: false, error: 'Message must not exceed 5,000 characters.' };
  }

  return {
    ok: true,
    data: {
      name: rawName,
      email: rawEmail,
      message: rawMessage,
      channel,
    },
  };
}

export function readSmtpConfig(
  env: Record<string, string | undefined> = process.env
): SmtpConfig | null {
  const host = env.SMTP_HOST?.trim();
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS?.trim();
  if (!host || !user || !pass) {
    return null;
  }

  const parsedPort = Number(env.SMTP_PORT || '465');
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 465;
  const secure =
    env.SMTP_SECURE !== undefined ? env.SMTP_SECURE.toLowerCase() === 'true' : port === 465;
  const from = env.SMTP_FROM?.trim() || user;
  const to = env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TARGET_EMAIL;

  return { host, port, secure, user, pass, from, to };
}

export function buildContactMailtoHref(params: {
  name: string;
  email?: string;
  message: string;
  channel?: 'huseyin' | 'collaboration';
  to?: string;
}): string {
  const recipient = params.to || DEFAULT_TARGET_EMAIL;
  const channelLabel =
    params.channel === 'collaboration'
      ? 'Proje & İşbirliği / Collaboration'
      : 'Portfolio İletişim / Direct Message';
  const subject = `[korumtas.com] ${channelLabel} — ${params.name}`;
  const bodyLines = [
    `Gönderen / From: ${params.name}`,
    params.email ? `E-posta / Email: ${params.email}` : '',
    '',
    params.message,
  ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));

  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    bodyLines.join('\n')
  )}`;
}
