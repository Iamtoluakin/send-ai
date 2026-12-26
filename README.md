# send -AI

send -AI is a mobile-first wallet for one universal sAI credit.

Core promise:

**Send sAI like money.**

The product is intentionally simple: buy one sAI balance, send it to people, request it from people, then choose where to use it later.

```text
$25 = 500 sAI
$10 = 200 sAI
```

The sAI conversion is configurable with `SAI_CREDITS_PER_USD`.

Standard exchange model:

```text
500 sAI = $25
500 sAI = 500 OpenAI credits
500 sAI = 1 month Claude Pro
500 sAI = 1 month Google AI Pro
```

## Product Model

- Users have one universal `sAI` balance.
- Buy only sells universal sAI credits.
- Send transfers universal sAI credits between users.
- Request asks another user to pay universal sAI credits.
- Use shows supported AI ecosystems and estimated values.
- Provider claims currently support OpenAI, Anthropic, and Gemini only.
- GitHub Copilot, Cursor, Perplexity, and Replit remain visible in the app as disabled roadmap providers.
- Provider claims authorize send -AI to attempt provider-compliant purchase or provisioning on the recipient's behalf.
- Provider integrations must be clearly marked `Coming Soon` or `Integration Required` until officially supported.

The app should never present OpenAI, Copilot, Claude, Gemini, Cursor, or Perplexity as separate wallet balances.

## Business And Terms Drafts

- [Business plan](./business%20plan.md)
- [Terms of Service draft](./TERMS_OF_SERVICE.md)

## Run locally

```bash
npm install
cp .env.example .env.local
npm run prisma:generate
npm run dev
```

## Login

The login page lives at `/login` and supports Google sign-in plus Auth.js email magic links. New users get a username and wallet automatically.

Required Google OAuth variables:

- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`

Google callback URL:

```text
https://www.sendaicredits.com/api/auth/callback/google
```

For local development:

```text
http://localhost:3000/api/auth/callback/google
```

Required email variables:

- `EMAIL_SERVER_HOST`
- `EMAIL_SERVER_PORT`
- `EMAIL_SERVER_USER`
- `EMAIL_SERVER_PASSWORD`
- `EMAIL_FROM`

Use a transactional email provider such as Resend, Postmark, SendGrid, Mailgun, or Amazon SES. The provider must expose SMTP credentials for the current Nodemailer setup.

## Supabase Postgres Setup

1. Create a Supabase project.
2. Copy the Transaction pooler connection string into `DATABASE_URL`.
3. Use Supabase's direct connection string for `DIRECT_URL`. If the direct host is unreachable from your machine, use the Session pooler URL on port `5432` for `DIRECT_URL`.
4. Run Prisma migrations against Supabase:

```bash
set -a; source .env.local; set +a; npx prisma migrate dev --name init
```

For production, use:

```bash
npx prisma migrate deploy
```

This project uses Auth.js for identity. Do not also enable Supabase Auth for the same users unless you intentionally add an identity-linking layer.

## Stripe Setup

Set:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

Only credit wallets from a verified server-side Stripe webhook. The frontend should never mutate balances directly.

The Stripe Checkout flow accepts cards and U.S. bank accounts through Stripe Financial Connections. Configure the webhook to send `checkout.session.completed`, `checkout.session.async_payment_succeeded`, and `checkout.session.async_payment_failed` to the endpoint below. Bank payments can take time to settle; the app credits sAI only after Stripe confirms payment.

## Paystack Setup (Nigeria)

Set:

- `PAYSTACK_SECRET_KEY`
- `PAYSTACK_NGN_PER_USD` to the NGN per USD rate your business has approved for checkout pricing

The app uses that configured rate to show and initialize NGN purchases. Set and update it deliberately; the app does not fetch or hard-code a live FX rate. Paystack displays the final charge at checkout. Configure the Paystack webhook URL below and subscribe to `charge.success` (and optionally `charge.failed`). Both the webhook and browser return verify the transaction with Paystack before any wallet credits are added.

Paystack dashboard webhook endpoint:

```text
https://www.sendaicredits.com/api/paystack/webhook
```

Paystack checkout requires the signed-in user's email address. The API secret stays server-side.

Implemented API routes:

- `POST /api/buy/checkout` creates a Stripe Checkout Session for universal sAI credits.
- `POST /api/buy/paystack` initializes a Paystack NGN transaction for universal sAI credits.
- `GET /api/buy/paystack/callback` verifies Paystack's browser return before crediting the wallet ledger.
- `POST /api/stripe/webhook` verifies Stripe signatures and credits the wallet ledger after payment.
- `POST /api/paystack/webhook` validates Paystack signatures and verifies transactions before crediting the wallet ledger.
- `GET /api/wallet` returns the authenticated user's universal sAI balance.
- `POST /api/send` atomically transfers sAI credits to another registered user by username or email.
- `POST /api/claims` reserves sender sAI and creates an email-based provider claim.
- `GET /api/claims/[token]` returns public-safe claim details for the recipient claim page.
- `POST /api/claims/[token]/accept` records recipient authorization for provider fulfillment.
- `POST /api/requests` creates an email-based sAI payment request.
- `GET /api/requests/[token]` returns public-safe request details for the payer page.
- `POST /api/requests/[token]/pay` transfers sAI from the signed-in payer wallet to the requester wallet.

Recipient claim page:

```text
/claim/CLAIM_TOKEN
```

Payment request page:

```text
/request/REQUEST_TOKEN
```

When SMTP is configured, send -AI emails claim and request links. In local development without SMTP, `POST /api/claims` returns `claimUrl` and `POST /api/requests` returns `requestUrl` so testers can open them manually.

Stripe webhook endpoint:

```text
https://www.sendaicredits.com/api/stripe/webhook
```

## Vercel Environment Variables

Add these in Vercel Project Settings before deploying the full backend flows:

- `DATABASE_URL`
- `DIRECT_URL`
- `AUTH_SECRET`
- `AUTH_URL`
- `NEXTAUTH_URL`
- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`
- `EMAIL_SERVER_HOST`
- `EMAIL_SERVER_PORT`
- `EMAIL_SERVER_USER`
- `EMAIL_SERVER_PASSWORD`
- `EMAIL_FROM`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_APP_URL`
- `SAI_CREDITS_PER_USD`

## Important Security Model

- Credits are stored as integers.
- The frontend never owns or mutates wallet balances.
- Purchases are credited only after server-side payment verification.
- Transfers must be written as atomic database transactions.
- Idempotency keys prevent duplicate credits/transfers.
- Provider conversion values are display estimates unless a server-side official integration says otherwise.
