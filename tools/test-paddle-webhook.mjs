// Offline test of the Paddle webhook: run `node tools/test-paddle-webhook.mjs`. Uses a throwaway key pair and fake Paddle/email calls.
import crypto from 'node:crypto';
const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
const pem = privateKey.export({ type: 'pkcs8', format: 'pem' });
Object.assign(process.env, { PADDLE_WEBHOOK_SECRET: 'pdl_ntfset_test', PADDLE_API_KEY: 'k', PADDLE_ENV: 'production', ENGINEER_PRICE_IDS: 'pri_eng',
  LICENCE_PRIVATE_KEY: pem.replace(/\n/g, '\\n'), RESEND_API_KEY: 'r', MAIL_FROM: 'Lumina <l@x>', DOWNLOAD_URL: 'https://example/dl', SUPPORT_EMAIL: 's@x' });
const mod = await import(new URL('../netlify/functions/paddle-webhook.mjs', import.meta.url).href);
const sent = [];
globalThis.fetch = async (url, opts = {}) => {
  if (url.includes('/customers/')) return new Response(JSON.stringify({ data: { email: 'buyer@example.com', name: 'Test <Buyer>' } }));
  sent.push({ url, headers: opts.headers, body: JSON.parse(opts.body) }); return new Response('{}');
};
function req(body, sigTs = Math.floor(Date.now()/1000), secret = 'pdl_ntfset_test') {
  const raw = JSON.stringify(body);
  const h1 = crypto.createHmac('sha256', secret).update(`${sigTs}:${raw}`).digest('hex');
  return new Request('http://x/api/paddle-webhook', { method: 'POST', body: raw, headers: { 'Paddle-Signature': `ts=${sigTs};h1=${h1}` } });
}
const txn = { id: 'txn_01abc', customer_id: 'ctm_1', subscription_id: 'sub_1', billed_at: '2026-12-13T10:00:00Z',
  billing_period: { starts_at: '2026-12-13T10:00:00Z', ends_at: '2027-12-13T10:00:00Z' }, items: [{ price: { id: 'pri_eng' }, quantity: 1 }] };
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
let r = await mod.default(req({ event_type: 'transaction.completed', data: txn }));
ok(r.status === 200, 'valid event 200 ' + r.status);
ok(sent.length === 1 && sent[0].body.to[0] === 'buyer@example.com', 'email sent to buyer');
ok(sent[0].headers['Idempotency-Key'] === 'lumina-txn_01abc', 'idempotency key');
const key = sent[0].body.text.match(/LUM1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/)[0];
const [, p, s] = key.split('.');
const payloadBuf = Buffer.from(p, 'base64url');
ok(crypto.verify(null, payloadBuf, publicKey, Buffer.from(s, 'base64url')), 'signature verifies');
const pl = JSON.parse(payloadBuf); console.log(pl);
ok(pl.expires === '2027-12-13' && pl.issued === '2026-12-13' && pl.plan === 'engineer' && pl.seats === 1, 'payload fields');
ok(!sent[0].body.html.includes('<Buyer>'), 'html escaped');
ok(mod.licenceEmail({ name: 'TEST - a@b.com', seats: 1, expires: 'x' }, 'K', { downloadUrl: 'u', supportEmail: 's' }).text.startsWith('Hello,\n'), 'no name: plain Hello');
ok(!/=/.test(p + s), 'no padding');
r = await mod.default(req({ event_type: 'transaction.completed', data: txn }, undefined, 'wrong')); ok(r.status === 401, 'bad sig 401');
r = await mod.default(req({ event_type: 'transaction.completed', data: txn }, Math.floor(Date.now()/1000) - 1000)); ok(r.status === 401, 'old ts 401');
r = await mod.default(req({ event_type: 'transaction.created', data: txn })); ok(r.status === 200 && sent.length === 1, 'other event ignored');
r = await mod.default(req({ event_type: 'transaction.completed', data: { ...txn, items: [{ price: { id: 'pri_other' }, quantity: 1 }] } })); ok(r.status === 200 && sent.length === 1, 'other product no key');
const t2 = { ...txn, billing_period: undefined, subscription_id: undefined, items: [{ price: { id: 'pri_eng' }, quantity: 3 }] };
r = await mod.default(req({ event_type: 'transaction.completed', data: t2 })); const pl2 = JSON.parse(Buffer.from(sent[1].body.text.match(/LUM1\.([^.]+)\./)[1], 'base64url'));
ok(pl2.expires === '2027-12-13' && pl2.seats === 3 && !('sub' in pl2), 'one-time purchase fallback ' + JSON.stringify(pl2));
globalThis.fetch = async (url) => url.includes('/customers/') ? new Response(JSON.stringify({ data: { email: 'a@b' } })) : new Response('err', { status: 500 });
r = await mod.default(req({ event_type: 'transaction.completed', data: txn })); ok(r.status === 500, 'email failure -> 500 so Paddle retries');
const sb = mod.licenceFromTransaction(txn, { email: 'a@b', name: 'X' }, { engineerPriceIds: ['pri_eng'], graceDays: 0, sandbox: true });
ok(sb.expires === '2026-12-14' && sb.name === 'TEST - X', 'sandbox keys last 2 days and say TEST ' + JSON.stringify(sb));
