// Paddle -> licence key -> email.
//
// Paddle calls this URL after every completed payment (event "transaction.completed",
// also sent for each yearly renewal). The function checks that the call really comes
// from Paddle, works out the plan from the price that was bought, creates a signed
// Lumina licence key and emails it to the buyer with the download link.
//
// Licence key format (agreed with the Lumina app, which checks keys offline):
//   "LUM1." + base64url(JSON payload) + "." + base64url(Ed25519 signature of those payload bytes)
//   payload fields: v, id, plan, name, email, seats, issued, expires (YYYY-MM-DD, UTC); extra fields are ignored by the app.
//
// Settings (Netlify > Site configuration > Environment variables), see CHECKOUT-SETUP.md:
//   PADDLE_WEBHOOK_SECRET   secret key of the Paddle notification destination (pdl_ntfset_...)
//   PADDLE_API_KEY          Paddle API key, used to look up the buyer's email and name
//   PADDLE_ENV              "sandbox" or "production"
//   ENGINEER_PRICE_IDS      Paddle price id(s) of the Engineer licence, comma separated (pri_...)
//   LICENCE_PRIVATE_KEY     Ed25519 private key, PKCS#8 PEM (from the app's tools/licence/keygen.py init)
//   RESEND_API_KEY          API key of the email service (resend.com)
//   MAIL_FROM               sender, e.g. "Lumina <licence@luminadwdmsim.net>"
//   DOWNLOAD_URL            page or link where the installers can be downloaded
//   SUPPORT_EMAIL           reply-to and support address
//   SELLER_COPY_EMAIL       optional: also send a copy of every licence email here
//   GRACE_DAYS              optional: extra days after the paid period (default 0; the app already allows 7 days after expiry)

import crypto from 'node:crypto';

export const config = { path: '/api/paddle-webhook' };

const env = (k, d = '') => (process.env[k] ?? d).toString().trim();
const b64url = (buf) => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const day = (d) => new Date(d).toISOString().slice(0, 10);

export function verifyPaddleSignature(rawBody, header, secret, nowSec = Math.floor(Date.now() / 1000), toleranceSec = 300) {
    if (!header || !secret) return false;
    const parts = Object.create(null);
    const h1s = [];
    for (const piece of header.split(';')) {
        const [k, v] = piece.split('=');
        if (!k || !v) continue;
        if (k.trim() === 'h1') h1s.push(v.trim()); else parts[k.trim()] = v.trim();
    }
    const ts = Number(parts.ts);
    if (!Number.isFinite(ts) || Math.abs(nowSec - ts) > toleranceSec || !h1s.length) return false;
    const expected = crypto.createHmac('sha256', secret).update(`${parts.ts}:${rawBody}`).digest();
    return h1s.some((h) => {
        const got = Buffer.from(h, 'hex');
        return got.length === expected.length && crypto.timingSafeEqual(got, expected);
    });
}

// Accept the private key however it was pasted: real line breaks, "\n" text, or all on one line with spaces.
export function normalisePem(text) {
    const t = String(text || '').replace(/\\n/g, '\n').trim();
    const m = t.match(/-----BEGIN ([A-Z ]+)-----([\s\S]*?)-----END \1-----/);
    if (!m) return t;
    const body = m[2].replace(/\s+/g, '');
    return `-----BEGIN ${m[1]}-----\n${body.match(/.{1,64}/g).join('\n')}\n-----END ${m[1]}-----\n`;
}

export function signLicence(payload, privateKeyPem) {
    const payloadBuf = Buffer.from(JSON.stringify(payload), 'utf8');
    const key = crypto.createPrivateKey(normalisePem(privateKeyPem));
    const sig = crypto.sign(null, payloadBuf, key);
    return `LUM1.${b64url(payloadBuf)}.${b64url(sig)}`;
}

// Build the licence payload from a Paddle transaction. Returns null if nothing in it is a Lumina licence.
export function licenceFromTransaction(txn, customer, { engineerPriceIds, graceDays, sandbox = false }) {
    const items = Array.isArray(txn.items) ? txn.items : [];
    const seats = items
        .filter((it) => engineerPriceIds.includes(it?.price?.id ?? it?.price_id))
        .reduce((n, it) => n + (Number(it.quantity) || 1), 0);
    if (!seats) return null;
    const paidAt = new Date(txn.billed_at || txn.created_at || Date.now());
    let end = txn.billing_period?.ends_at ? new Date(txn.billing_period.ends_at) : null;
    if (!end || Number.isNaN(end.getTime())) {
        end = new Date(paidAt);
        end.setUTCFullYear(end.getUTCFullYear() + 1);
    }
    end.setUTCDate(end.getUTCDate() + graceDays);
    if (sandbox) {
        // Test payments must never produce a usable licence: the key works for 2 days only.
        end = new Date(paidAt);
        end.setUTCDate(end.getUTCDate() + 1);
    }
    const email = customer?.email || '';
    return {
        v: 1,
        id: txn.id,
        plan: 'engineer',
        name: (sandbox ? 'TEST - ' : '') + ((customer?.name || '').trim() || email),
        email,
        seats,
        issued: day(paidAt),
        expires: day(end),
        txn: txn.id,
        sub: txn.subscription_id || undefined,
    };
}

async function paddleCustomer(customerId) {
    const base = env('PADDLE_ENV') === 'production' ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com';
    const res = await fetch(`${base}/customers/${encodeURIComponent(customerId)}`, {
        headers: { Authorization: `Bearer ${env('PADDLE_API_KEY')}` },
    });
    if (!res.ok) throw new Error(`Paddle customer lookup failed: ${res.status}`);
    return (await res.json()).data;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function licenceEmail(payload, key, { downloadUrl, supportEmail }) {
    // Greet by name only when the buyer gave one (the licensee falls back to the email address).
    const person = payload.name.replace(/^TEST - /, '');
    const hello = person && !person.includes('@') ? `Hello ${person},` : 'Hello,';
    const subject = 'Your Lumina licence key and download';
    const text = [
        hello,
        '',
        'Thank you for buying Lumina DWDM Simulator. Here is everything you need to start.',
        '',
        `1. Download Lumina for Windows, macOS or Linux: ${downloadUrl}`,
        '2. Install it and start Lumina.',
        '3. When Lumina asks for a licence key, paste this key (one line):',
        '',
        key,
        '',
        `Licensed to: ${payload.name}`,
        `Plan: Engineer, ${payload.seats} user${payload.seats > 1 ? 's' : ''}`,
        `Valid until: ${payload.expires}`,
        '',
        'Your licence renews every year and you will receive a new key by email at each renewal. You can cancel with the link in your Paddle receipt.',
        '',
        `Questions or problems? Reply to this email or write to ${supportEmail}.`,
        '',
        'Lumina DWDM Simulator · https://luminadwdmsim.net',
    ].join('\n');
    const html = `<!DOCTYPE html><html><body style="margin:0;background:#f3f6fb;font-family:Segoe UI,Roboto,Arial,sans-serif;color:#33445c">
<div style="max-width:600px;margin:0 auto;padding:32px 20px">
 <div style="background:#fff;border:1px solid #e3e9f2;border-radius:16px;padding:32px">
  <div style="height:4px;border-radius:4px;background:linear-gradient(90deg,#06b6d4,#3b82f6,#8b5cf6,#d946ef,#f59e0b);margin-bottom:24px"></div>
  <h1 style="font-size:22px;color:#0b1b2e;margin:0 0 12px">Your Lumina licence is ready</h1>
  <p>${esc(hello)}</p>
  <p>Thank you for buying Lumina DWDM Simulator. Here is everything you need to start.</p>
  <p style="margin:24px 0"><a href="${esc(downloadUrl)}" style="background:#0369a1;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px;display:inline-block">Download Lumina</a></p>
  <p>Install it, start Lumina, and paste this licence key when it asks for one:</p>
  <div style="font-family:Consolas,Menlo,monospace;font-size:13px;word-break:break-all;background:#f3f6fb;border:1px solid #e3e9f2;border-radius:10px;padding:14px;color:#0b1b2e">${esc(key)}</div>
  <table style="margin:20px 0;font-size:15px;border-collapse:collapse">
   <tr><td style="padding:3px 16px 3px 0;color:#5d6b82">Licensed to</td><td>${esc(payload.name)}</td></tr>
   <tr><td style="padding:3px 16px 3px 0;color:#5d6b82">Plan</td><td>Engineer, ${payload.seats} user${payload.seats > 1 ? 's' : ''}</td></tr>
   <tr><td style="padding:3px 16px 3px 0;color:#5d6b82">Valid until</td><td>${esc(payload.expires)}</td></tr>
  </table>
  <p style="font-size:14px;color:#5d6b82">Your licence renews every year and you will receive a new key by email at each renewal. You can cancel with the link in your Paddle receipt.</p>
  <p style="font-size:14px;color:#5d6b82">Questions or problems? Reply to this email or write to <a href="mailto:${esc(supportEmail)}">${esc(supportEmail)}</a>.</p>
 </div>
 <p style="text-align:center;font-size:12px;color:#5d6b82">Lumina DWDM Simulator · <a href="https://luminadwdmsim.net" style="color:#0369a1">luminadwdmsim.net</a></p>
</div></body></html>`;
    return { subject, text, html };
}

async function sendEmail({ to, bcc, subject, text, html, idempotencyKey }) {
    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${env('RESEND_API_KEY')}`,
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({ from: env('MAIL_FROM'), to: [to], bcc: bcc ? [bcc] : undefined, reply_to: env('SUPPORT_EMAIL') || undefined, subject, text, html }),
    });
    if (!res.ok) throw new Error(`Email send failed: ${res.status} ${await res.text()}`);
}

// GET /api/paddle-webhook shows which settings are present and working, never their values.
async function healthCheck() {
    const names = ['PADDLE_ENV', 'PADDLE_WEBHOOK_SECRET', 'PADDLE_API_KEY', 'ENGINEER_PRICE_IDS', 'LICENCE_PRIVATE_KEY',
        'RESEND_API_KEY', 'MAIL_FROM', 'DOWNLOAD_URL', 'SUPPORT_EMAIL'];
    const out = { settings: {}, checks: {} };
    for (const n of names) out.settings[n] = env(n) ? 'set' : 'MISSING';
    out.checks.paddle_env = env('PADDLE_ENV') || 'MISSING';
    out.checks.webhook_secret_looks_right = /^pdl_ntfset_/.test(env('PADDLE_WEBHOOK_SECRET'));
    out.checks.api_key_matches_env = env('PADDLE_ENV') === 'production'
        ? /^pdl_live_apikey_/.test(env('PADDLE_API_KEY')) : /^pdl_sdbx_apikey_/.test(env('PADDLE_API_KEY'));
    try { signLicence({ v: 1, test: true }, env('LICENCE_PRIVATE_KEY')); out.checks.private_key = 'ok'; }
    catch (e) { out.checks.private_key = 'cannot read: ' + e.message; }
    try {
        const base = env('PADDLE_ENV') === 'production' ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com';
        const r = await fetch(`${base}/customers?per_page=1`, { headers: { Authorization: `Bearer ${env('PADDLE_API_KEY')}` } });
        out.checks.paddle_api_read_customers = r.ok ? 'ok' : `refused (${r.status})`;
    } catch (e) { out.checks.paddle_api_read_customers = 'error: ' + e.message; }
    out.checks.resend_key_looks_right = /^re_/.test(env('RESEND_API_KEY'));
    return new Response(JSON.stringify(out, null, 2), { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

export default async (req) => {
    if (req.method === 'GET') return healthCheck();
    if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
    const raw = await req.text();
    if (!verifyPaddleSignature(raw, req.headers.get('paddle-signature'), env('PADDLE_WEBHOOK_SECRET'))) {
        console.error('Paddle signature check failed: check PADDLE_WEBHOOK_SECRET matches the destination secret');
        return new Response('Invalid signature', { status: 401 });
    }
    let event;
    try { event = JSON.parse(raw); } catch { return new Response('Bad JSON', { status: 400 }); }
    if (event.event_type !== 'transaction.completed') return new Response('Ignored', { status: 200 });

    const txn = event.data || {};
    try {
        const customer = await paddleCustomer(txn.customer_id);
        const payload = licenceFromTransaction(txn, customer, {
            engineerPriceIds: env('ENGINEER_PRICE_IDS').split(',').map((s) => s.trim()).filter(Boolean),
            graceDays: Number(env('GRACE_DAYS', '0')) || 0,
            sandbox: env('PADDLE_ENV') !== 'production',
        });
        if (!payload) {
            console.log(`transaction ${txn.id}: no Lumina licence price in it, nothing to send`);
            return new Response('No licence item', { status: 200 });
        }
        if (!payload.email) throw new Error(`transaction ${txn.id}: customer has no email`);
        const key = signLicence(payload, env('LICENCE_PRIVATE_KEY'));
        const mail = licenceEmail(payload, key, { downloadUrl: env('DOWNLOAD_URL'), supportEmail: env('SUPPORT_EMAIL') });
        await sendEmail({ to: payload.email, bcc: env('SELLER_COPY_EMAIL'), ...mail, idempotencyKey: `lumina-${txn.id}` });
        console.log(`transaction ${txn.id}: licence ${payload.id} sent, expires ${payload.expires}`);
        return new Response('Licence sent', { status: 200 });
    } catch (err) {
        // A non-2xx answer makes Paddle retry later.
        console.error(err);
        return new Response('Could not issue licence: ' + String(err.message).slice(0, 300), { status: 500 });
    }
};
