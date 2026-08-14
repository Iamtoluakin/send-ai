# send -ai

send -ai is a mobile-first wallet for one universal AI credit.

Core promise:

**Send AI like money.**

The product is intentionally simple: buy one AI balance, send it to people, request it from people, then choose where to use it later.

```text
10,000 AI = $100
```

The conversion is configurable with `AI_CREDITS_PER_USD`.

## Product Model

- Users have one universal `AI` balance.
- Buy only sells universal AI credits.
- Send transfers universal AI credits between users.
- Request asks another user to pay universal AI credits.
- Use shows supported AI ecosystems and estimated values.
- Provider integrations must be clearly marked `Coming Soon` or `Integration Required` until officially supported.

The app should never present OpenAI, Copilot, Claude, Gemini, Cursor, or Perplexity as separate wallet balances.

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

Implemented API routes:

- `POST /api/buy/checkout` creates a Stripe Checkout Session for universal AI credits.
- `POST /api/stripe/webhook` verifies Stripe signatures and credits the wallet ledger after payment.
- `GET /api/wallet` returns the authenticated user's universal AI balance.
- `POST /api/send` atomically transfers AI credits to another username.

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
- `AI_CREDITS_PER_USD`

## Important Security Model

- Credits are stored as integers.
- The frontend never owns or mutates wallet balances.
- Purchases are credited only after server-side payment verification.
- Transfers must be written as atomic database transactions.
- Idempotency keys prevent duplicate credits/transfers.
- Provider conversion values are display estimates unless a server-side official integration says otherwise.
