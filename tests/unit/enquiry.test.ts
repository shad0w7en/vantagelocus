import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_FROM,
  DEFAULT_TO,
  ERROR_PATH,
  GET,
  LIMITS,
  POST,
  THANKS_PATH,
  buildEmail,
  handleEnquiry,
  parseEnquiry,
} from '../../api/enquiry';
import { ENQUIRY, SITE } from '../../src/lib/site';

const fields = (over: Record<string, string> = {}): Record<string, string> => ({
  'form-name': 'enquiry',
  'bot-field': '',
  name: 'Asha Rao',
  email: 'asha@example.com',
  shoot: 'Brand film',
  date: '2027-01-15',
  city: 'Delhi',
  message: 'Hello,\r\nwe would like a short film.',
  ...over,
});

const formData = (f: Record<string, string>): FormData => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(f)) fd.append(k, v);
  return fd;
};

const post = (f: Record<string, string>, headers: Record<string, string> = {}): Request =>
  new Request('https://vantagelocus.in/api/enquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams(f).toString(),
  });

const ok = () => vi.fn<typeof fetch>(() => Promise.resolve(new Response('{"id":"1"}')));
const quiet = () => vi.fn<(msg: string) => void>();
const env = { RESEND_API_KEY: 're_test' };
const bodyOf = (init: RequestInit | undefined): Record<string, unknown> =>
  JSON.parse(typeof init?.body === 'string' ? init.body : '{}') as Record<string, unknown>;

describe('enquiry config agrees with the site', () => {
  it('sends to the owner email and redirects to pages that exist', () => {
    expect(DEFAULT_TO).toBe(SITE.email);
    expect(THANKS_PATH).toBe(ENQUIRY.thanksPath);
    expect(ERROR_PATH).toBe(ENQUIRY.errorPath);
  });
});

describe('parseEnquiry', () => {
  it('accepts a complete enquiry and cleans it', () => {
    const r = parseEnquiry(formData(fields({ name: '  Asha   Rao ', city: 'New\nDelhi' })));
    expect(r).toEqual({
      kind: 'ok',
      enquiry: {
        name: 'Asha Rao',
        email: 'asha@example.com',
        shoot: 'Brand film',
        date: '2027-01-15',
        city: 'New Delhi',
        message: 'Hello,\nwe would like a short film.',
      },
    });
  });
  it('accepts an enquiry without the optional fields', () => {
    const r = parseEnquiry(formData(fields({ shoot: '', date: '', city: '' })));
    expect(r.kind).toBe('ok');
  });
  it('treats a filled honeypot as spam', () => {
    expect(parseEnquiry(formData(fields({ 'bot-field': 'http://spam' })))).toEqual({
      kind: 'spam',
    });
  });
  it('rejects missing required fields', () => {
    const r = parseEnquiry(formData(fields({ name: ' ', email: 'nope', message: '' })));
    expect(r).toEqual({
      kind: 'invalid',
      errors: ['name is required', 'a valid email is required', 'message is required'],
    });
  });
  it('treats absent fields and file uploads as empty', () => {
    const fd = new FormData();
    fd.append('name', new Blob(['x']));
    const r = parseEnquiry(fd);
    expect(r.kind).toBe('invalid');
  });
  it('rejects a malformed date and over-long fields', () => {
    const r = parseEnquiry(
      formData(fields({ date: '15/01/2027', message: 'x'.repeat(LIMITS.message + 1) })),
    );
    expect(r).toEqual({
      kind: 'invalid',
      errors: ['date must be YYYY-MM-DD', 'message is too long'],
    });
  });
  it('strips control characters from the message', () => {
    const r = parseEnquiry(formData(fields({ message: 'Hi\u0000 there\u0007' })));
    expect(r.kind === 'ok' && r.enquiry.message).toBe('Hi there');
  });
});

describe('buildEmail', () => {
  const base = {
    name: 'Asha Rao',
    email: 'asha@example.com',
    shoot: '',
    date: '',
    city: '',
    message: 'Hello',
  };
  it('addresses the owner and lets them reply to the visitor', () => {
    const m = buildEmail(base, { to: 'owner@example.com', from: 'Site <a@b.c>' });
    expect(m.to).toEqual(['owner@example.com']);
    expect(m.from).toBe('Site <a@b.c>');
    expect(m.reply_to).toBe('asha@example.com');
    expect(m.subject).toBe('Enquiry from Asha Rao');
    expect(m.text).toContain('Shoot: not given');
    expect(m.text).toContain('Message:\nHello');
  });
  it('puts the shoot in the subject and keeps the subject short', () => {
    const m = buildEmail({ ...base, shoot: 'y'.repeat(300) }, { to: 'a@b.c', from: 'a@b.c' });
    expect(m.subject.startsWith('Enquiry from Asha Rao: yyy')).toBe(true);
    expect(m.subject.length).toBe(150);
  });
});

describe('handleEnquiry', () => {
  it('sends through Resend and redirects to the thank-you page', async () => {
    const send = ok();
    const res = await handleEnquiry(post(fields()), env, send, quiet());
    expect(res.status).toBe(303);
    expect(res.headers.get('Location')).toBe(THANKS_PATH);
    expect(send).toHaveBeenCalledOnce();
    const [url, init] = send.mock.calls[0] ?? [];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer re_test');
    const body = bodyOf(init);
    expect(body['to']).toEqual([DEFAULT_TO]);
    expect(body['from']).toBe(DEFAULT_FROM);
    expect(body['reply_to']).toBe('asha@example.com');
  });
  it('uses ENQUIRY_TO and ENQUIRY_FROM when set', async () => {
    const send = ok();
    await handleEnquiry(
      post(fields()),
      { ...env, ENQUIRY_TO: 'x@example.com', ENQUIRY_FROM: 'Site <hi@vantagelocus.in>' },
      send,
      quiet(),
    );
    const body = bodyOf(send.mock.calls[0]?.[1]);
    expect(body['to']).toEqual(['x@example.com']);
    expect(body['from']).toBe('Site <hi@vantagelocus.in>');
  });
  it('quietly drops spam without sending', async () => {
    const send = ok();
    const res = await handleEnquiry(post(fields({ 'bot-field': 'x' })), env, send, quiet());
    expect(res.headers.get('Location')).toBe(THANKS_PATH);
    expect(send).not.toHaveBeenCalled();
  });
  it('sends invalid submissions to the error page and logs why', async () => {
    const send = ok();
    const log = quiet();
    const res = await handleEnquiry(post(fields({ email: 'bad' })), env, send, log);
    expect(res.headers.get('Location')).toBe(ERROR_PATH);
    expect(send).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledWith(expect.stringContaining('a valid email is required'));
  });
  it('fails safely when the API key is missing', async () => {
    const log = quiet();
    const res = await handleEnquiry(post(fields()), {}, ok(), log);
    expect(res.headers.get('Location')).toBe(ERROR_PATH);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('RESEND_API_KEY'));
  });
  it('reports a Resend error', async () => {
    const send = vi.fn<typeof fetch>(() =>
      Promise.resolve(new Response('invalid key', { status: 401 })),
    );
    const log = quiet();
    const res = await handleEnquiry(post(fields()), env, send, log);
    expect(res.headers.get('Location')).toBe(ERROR_PATH);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('401 invalid key'));
  });
  it('reports a network failure', async () => {
    const send = vi.fn<typeof fetch>(() => Promise.reject(new Error('offline')));
    const log = quiet();
    const res = await handleEnquiry(post(fields()), env, send, log);
    expect(res.headers.get('Location')).toBe(ERROR_PATH);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('offline'));
  });
  it('rejects other methods, oversized bodies and unreadable forms', async () => {
    const get = await handleEnquiry(new Request('https://x/api/enquiry'), env, ok(), quiet());
    expect(get.status).toBe(405);
    expect(get.headers.get('Allow')).toBe('POST');
    const big = await handleEnquiry(
      post(fields(), { 'content-length': '999999' }),
      env,
      ok(),
      quiet(),
    );
    expect(big.status).toBe(413);
    const junk = new Request('https://x/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    const bad = await handleEnquiry(junk, env, ok(), quiet());
    expect(bad.headers.get('Location')).toBe(ERROR_PATH);
  });
  it('logs to the console by default', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await handleEnquiry(post(fields()), {});
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('RESEND_API_KEY'));
    spy.mockRestore();
  });
});

describe('Vercel entry points', () => {
  it('POST and GET read the environment', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const prev = process.env['RESEND_API_KEY'];
    delete process.env['RESEND_API_KEY'];
    expect((await POST(post(fields()))).headers.get('Location')).toBe(ERROR_PATH);
    expect((await GET(new Request('https://x/api/enquiry'))).status).toBe(405);
    if (prev !== undefined) process.env['RESEND_API_KEY'] = prev;
    spy.mockRestore();
  });
});
