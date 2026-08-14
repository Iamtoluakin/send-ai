# send -ai

send -ai is a mobile-first wallet for AI credits.

Core promise:

**Send AI like money.**

The app uses Next.js, TypeScript, Tailwind CSS, Prisma, Auth.js, Stripe, and PostgreSQL. Supabase is the recommended hosted Postgres option for the MVP.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run prisma:generate
npm run dev
```

## Login

The login page lives at `/login` and uses Auth.js email magic links.

Required email variables:

- `EMAIL_SERVER_HOST`
- `EMAIL_SERVER_PORT`
- `EMAIL_SERVER_USER`
- `EMAIL_SERVER_PASSWORD`
- `EMAIL_FROM`

Use a transactional email provider such as Resend, Postmark, SendGrid, Mailgun, or Amazon SES. The provider must expose SMTP credentials for the current Nodemailer setup.

## Supabase Postgres Setup

1. Create a Supabase project.
2. Copy the pooled connection string into `DATABASE_URL`.
3. Copy the direct connection string into `DIRECT_URL`.
4. Run Prisma migrations against Supabase:

```bash
npx prisma migrate dev --name init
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

## Vercel Environment Variables

Add these in Vercel Project Settings before deploying the full backend flows:

- `DATABASE_URL`
- `DIRECT_URL`
- `AUTH_SECRET`
- `AUTH_URL`
- `NEXTAUTH_URL`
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
