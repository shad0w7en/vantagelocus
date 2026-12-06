/**
 * Vercel Function: POST /api/enquiry
 *
 * Receives the enquiry form (plain HTML form post, works without JavaScript), drops spam,
 * validates the fields and emails the enquiry to the owner through Resend's HTTP API.
 * Visitors are redirected to /thanks/ on success, or /enquiry-error/ if sending failed.
 *
 * Deliberately self-contained (no imports from src/) so Vercel bundles it without
 * depending on how project files are resolved. Unit tests: tests/unit/enquiry.test.ts.
 *
 * Environment variables (set in Vercel, never committed):
 *   RESEND_API_KEY  required  API key from resend.com
 *   ENQUIRY_TO      optional  where enquiries go (default: the owner's public email)
 *   ENQUIRY_FROM    optional  sender (default: Resend's shared test sender, which can
 *                             only deliver to the email the Resend account was made with)
 */

export const DEFAULT_TO = 'uttamyadav2403@gmail.com';
export const DEFAULT_FROM = 'Vantage Locus website <onboarding@resend.dev>';
export const THANKS_PATH = '/thanks/';
export const ERROR_PATH = '/enquiry-error/';
const MAX_BODY_BYTES = 20_000;

export const LIMITS = { name: 100, email: 200, shoot: 200, date: 10, city: 100, message: 4000 };

export interface Enquiry {
  name: string;
  email: string;
  shoot: string;
  date: string;
  city: string;
  message: string;
}

export type ParseResult =
  { kind: 'ok'; enquiry: Enquiry } | { kind: 'spam' } | { kind: 'invalid'; errors: string[] };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Single-line text: trims and collapses whitespace, including newlines. */
const line = (v: FormDataEntryValue | null): string =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';

/** Multi-line text: trims, normalises line endings, removes control characters. */
const block = (v: FormDataEntryValue | null): string =>
  typeof v === 'string'
    ? v
        .replace(/\r\n?/g, '\n')
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .trim()
    : '';

export function parseEnquiry(form: FormData): ParseResult {
  // Honeypot: hidden from people, filled in by bots.
  if (line(form.get('bot-field')) !== '') return { kind: 'spam' };

  const enquiry: Enquiry = {
    name: line(form.get('name')),
    email: line(form.get('email')),
    shoot: line(form.get('shoot')),
    date: line(form.get('date')),
    city: line(form.get('city')),
    message: block(form.get('message')),
  };

  const errors: string[] = [];
  if (!enquiry.name) errors.push('name is required');
  if (!EMAIL.test(enquiry.email)) errors.push('a valid email is required');
  if (!enquiry.message) errors.push('message is required');
  if (enquiry.date && !ISO_DATE.test(enquiry.date)) errors.push('date must be YYYY-MM-DD');
  for (const [field, max] of Object.entries(LIMITS)) {
    if (enquiry[field as keyof Enquiry].length > max) errors.push(`${field} is too long`);
  }
  return errors.length > 0 ? { kind: 'invalid', errors } : { kind: 'ok', enquiry };
}

export function buildEmail(
  e: Enquiry,
  opts: { to: string; from: string },
): { from: string; to: string[]; reply_to: string; subject: string; text: string } {
  const rows: [string, string][] = [
    ['Name', e.name],
    ['Email', e.email],
    ['Shoot', e.shoot || 'not given'],
    ['Date', e.date || 'not given'],
    ['City', e.city || 'not given'],
  ];
  const text = [
    'New enquiry from vantagelocus.in',
    '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    'Message:',
    e.message,
    '',
    `Reply to this email to answer ${e.name} directly.`,
  ].join('\n');
  return {
    from: opts.from,
    to: [opts.to],
    reply_to: e.email,
    subject: `Enquiry from ${e.name}${e.shoot ? `: ${e.shoot}` : ''}`.slice(0, 150),
    text,
  };
}

export interface Env {
  RESEND_API_KEY?: string | undefined;
  ENQUIRY_TO?: string | undefined;
  ENQUIRY_FROM?: string | undefined;
}

const redirect = (path: string): Response =>
  new Response(null, { status: 303, headers: { Location: path, 'Cache-Control': 'no-store' } });

/** The whole request flow, with the environment and network injected so it can be tested. */
export async function handleEnquiry(
  request: Request,
  env: Env,
  send: typeof fetch = fetch,
  log: (msg: string) => void = (msg) => {
    console.error(msg);
  },
): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
  }
  if (Number(request.headers.get('content-length') ?? '0') > MAX_BODY_BYTES) {
    return new Response('Request too large', { status: 413 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return redirect(ERROR_PATH);
  }

  const parsed = parseEnquiry(form);
  if (parsed.kind === 'spam') return redirect(THANKS_PATH); // look successful, send nothing
  if (parsed.kind === 'invalid') {
    log(`enquiry rejected: ${parsed.errors.join(', ')}`);
    return redirect(ERROR_PATH);
  }

  const key = env.RESEND_API_KEY;
  if (!key) {
    log('enquiry not sent: RESEND_API_KEY is not set');
    return redirect(ERROR_PATH);
  }

  const email = buildEmail(parsed.enquiry, {
    to: env.ENQUIRY_TO || DEFAULT_TO,
    from: env.ENQUIRY_FROM || DEFAULT_FROM,
  });
  try {
    const res = await send('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(email),
    });
    if (!res.ok) {
      log(`enquiry not sent: Resend answered ${String(res.status)} ${await res.text()}`);
      return redirect(ERROR_PATH);
    }
  } catch (err) {
    log(`enquiry not sent: ${String(err)}`);
    return redirect(ERROR_PATH);
  }
  return redirect(THANKS_PATH);
}

/** Vercel entry points (Web standard Request/Response). */
export function POST(request: Request): Promise<Response> {
  return handleEnquiry(request, process.env);
}

export function GET(request: Request): Promise<Response> {
  return handleEnquiry(request, process.env);
}
