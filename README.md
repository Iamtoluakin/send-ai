# send -ai

send -ai is a mobile-first wallet for AI credits.

Core promise:

**Send AI like money.**

The MVP uses Next.js, TypeScript, Tailwind CSS, Prisma, Auth.js, Stripe, and a server-side integer ledger model.

## Run locally

```bash
npm install
npm run dev
```

## Important security model

- Credits are stored as integers.
- The frontend never owns or mutates wallet balances.
- Purchases are credited only after server-side payment verification.
- Transfers must be written as atomic database transactions.
- Idempotency keys prevent duplicate credits/transfers.
