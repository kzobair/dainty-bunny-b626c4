# Turning on the Lumina checkout

The website already has the pricing page, the policy pages and the automatic step that emails a licence key after payment. They stay switched off until the settings below are filled in. Until then, **Buy now** opens an email to you instead of the checkout.

Do everything in **Paddle Sandbox** first (test money, no real cards). When a test purchase delivers a key, repeat steps 2, 3 and 5 in the live Paddle account.

## 1. Accounts you need

| Service | Why | Sign up |
|---|---|---|
| Paddle | Takes the card payment, handles tax, pays you out to Payoneer | paddle.com → Get started (choose Individual / sole trader). For tests: sandbox-login.paddle.com |
| Resend | Sends the licence email from your own domain | resend.com → Sign up (free plan: 3,000 emails a month) |

## 2. Create the product in Paddle

1. Paddle → **Catalog → Products → New product**. Name: `Lumina Engineer licence`. Tax category: **Standard digital goods**.
2. In that product → **New price**: `129.00 USD`, billing period **Yearly**, no trial.
3. Copy the price id (starts with `pri_`).

## 3. Get the keys from Paddle

1. **My account → Settings → Authentication → Client-side tokens tab → New client-side token**. Copy it (starts with `test_` in sandbox, `live_` in live).
2. Same page, **API keys tab → New API key**. Give it only the permission to **read customers**, set the expiry to the longest allowed (one year) and copy it (starts with `pdl_sdbx_apikey_` in sandbox). Put a reminder in your calendar to make a new one before it expires.
3. **Events → Notifications → New destination**:
   - URL: `https://luminadwdmsim.net/api/paddle-webhook`
   - Events: tick only **transaction.completed**
   - Save, then open it and copy the **secret key** (starts with `pdl_ntfset_`).
4. **Checkout → Checkout settings**: set the default payment link to `https://luminadwdmsim.net/pricing.html`.
5. **Checkout → Website approval**: add `luminadwdmsim.net` (live account only, after this PR is merged).

## 4. Set up the email sender (Resend)

1. Resend → **Domains → Add domain** → `luminadwdmsim.net`.
2. Resend shows three or four DNS records. Add them where the domain's DNS is managed (Netlify → Domains → luminadwdmsim.net → DNS settings → Add new record), then click **Verify** in Resend.
3. Resend → **API keys → Create API key** (Sending access). Copy it.

## 5. Put the secrets into Netlify

Netlify → the site → **Site configuration → Environment variables → Add a variable** (scope: Functions). Add:

| Name | Value |
|---|---|
| `PADDLE_ENV` | `sandbox` (later `production`) |
| `PADDLE_WEBHOOK_SECRET` | the `pdl_ntfset_...` secret |
| `PADDLE_API_KEY` | the Paddle API key |
| `ENGINEER_PRICE_IDS` | the `pri_...` price id |
| `LICENCE_PRIVATE_KEY` | the whole private key file made by the Lumina app's `tools/licence/keygen.py init` (paste all lines, including BEGIN and END) |
| `RESEND_API_KEY` | the Resend API key |
| `MAIL_FROM` | `Lumina <licence@luminadwdmsim.net>` |
| `SUPPORT_EMAIL` | the address customers should write to |
| `DOWNLOAD_URL` | the download link for the installers |
| `SELLER_COPY_EMAIL` | optional: your own address, to get a copy of every licence email |

For a secret (tick **Contains secret values**), Netlify asks for a value per deploy context: fill in **Production** only and leave the others empty. For the other rows choose **Same value for all deploy contexts**.

Then **Deploys → Trigger deploy → Deploy site** so the function picks them up.

**Check the settings:** open `https://luminadwdmsim.net/api/paddle-webhook` in a browser. It lists each setting as `set` or `MISSING` and checks that the private key can be read and that the Paddle API key may read customers. It never shows the values.

The private licence key never goes into GitHub or any page; it lives only in this Netlify setting and on your own computer.

## 6. Switch on the Buy button

In `pricing.html`, near the top, fill in `clientToken` and `engineerPriceId` (both are public values, safe in the page). Keep `environment: 'sandbox'` for testing and change it to `'production'` with the live token and price id when going live. (Claude can do this edit for you as a small PR.)

## 7. Test purchase (sandbox)

While `environment` is `'sandbox'`, the Buy button opens the test checkout only on `https://luminadwdmsim.net/pricing.html?test=1`; other visitors still get the email button. Keys from test payments say "TEST" and work for 2 days only.

1. Open `pricing.html?test=1`, click **Buy now**, pay with card `4242 4242 4242 4242`, any future expiry date, CVC `100`.
2. You land on the thank-you page. Within a minute the licence email arrives.
3. Paste the key into Lumina and check it shows your name and the expiry date.
4. If no email arrives: open the settings check above first. Then Paddle → Developer tools → Notifications → the destination → **Logs** shows the answer from the website; Netlify → Logs → Functions → `paddle-webhook` shows the reason. After fixing, use **Replay** on that notification in Paddle to send it again.

## How the automatic step works

`netlify/functions/paddle-webhook.mjs` runs on Netlify each time Paddle reports a completed payment, including every yearly renewal. It checks Paddle's signature, finds the Engineer price in the order, looks up the buyer's name and email, signs a `LUM1.` licence key valid until the end of the paid year (the app itself keeps working 7 more days, so a late renewal payment does not lock anyone out), and emails it with the download link. If anything fails it answers with an error, so Paddle tries again later; the email is sent at most once per payment.

Run its offline test with `node tools/test-paddle-webhook.mjs`.
