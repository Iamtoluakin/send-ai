# send -AI Business Plan

## Working Summary

send -AI is a mobile-first wallet for `sAI`, a universal internal credit that users can buy, send, request, and redeem toward supported AI provider products.

The core product promise is:

```text
Send sAI like money.
```

send -AI does not transfer OpenAI, Anthropic, Google, GitHub, Cursor, Perplexity, Replit, or other third-party provider credits between users. Users transfer `sAI` inside send -AI. When a recipient claims `sAI` for a provider, the recipient authorizes send -AI to attempt to purchase or provision eligible third-party AI credits, plans, seats, or usage access on the recipient's behalf, subject to provider support, provider terms, availability, identity checks, and compliance review.

## Currency And Exchange Model

send -AI's internal currency is `sAI`.

Default sAI purchase rate:

```text
$25 = 500 sAI
$10 = 200 sAI
```

Standard partner exchange model:

```text
500 sAI = $25
500 sAI = 500 OpenAI credits
500 sAI = 1 month Claude Pro
500 sAI = 1 month Google AI Pro
```

Configurable environment values:

- `SAI_CREDITS_PER_USD=20`

Provider equivalents shown in the UI are estimates until a provider integration is officially supported and verified.

## Product Model

- Users buy universal `sAI`.
- Users send `sAI` to another person by email or username.
- If the recipient does not have a send -AI account, send -AI sends a claim email.
- Recipient signs in with the same email address to claim the `sAI`.
- Recipient selects a provider and authorizes send -AI to fulfill on their behalf.
- send -AI moves the claimed amount into a redemption/escrow ledger state.
- send -AI fulfills using the best available fulfillment method:
  - Official provider API
  - Provider-approved admin/partner workflow
  - Manual operator workflow
  - Refund or reversal if unsupported or failed

## Important Distinction

send -AI must not describe itself as transferring provider credits unless a provider explicitly supports that action.

Correct framing:

```text
send -AI transfers sAI internally. When a recipient claims sAI, send -AI may purchase or provision eligible provider access on the recipient's behalf.
```

Avoid:

```text
send -AI transfers OpenAI credits.
send -AI gifts Anthropic credits.
send -AI resells Google credits.
```

This distinction matters because some providers restrict transfers, resale, gifting, or third-party dealing in service credits.

## Recipient Claim Flow

1. Sender chooses recipient email, provider, amount, and optional note.
2. send -AI validates sender balance and reserves the selected `sAI`.
3. send -AI creates a `RedemptionRequest` with status `PENDING_CLAIM`.
4. Recipient receives email with claim link.
5. Recipient signs in or creates an account using the recipient email.
6. Recipient reviews provider, amount, exchange estimate, and terms.
7. Recipient grants send -AI limited authorization to purchase or provision provider credits/access on their behalf.
8. send -AI moves the request to `AUTHORIZED`.
9. Fulfillment adapter attempts provider-specific fulfillment.
10. send -AI records final status:
    - `FULFILLED`
    - `MANUAL_REVIEW`
    - `FAILED`
    - `REFUNDED`
    - `EXPIRED`

## Fulfillment Strategy

Each provider should have a fulfillment adapter with explicit capability status.

```ts
type ProviderFulfillmentMode =
  | "api_supported"
  | "partner_supported"
  | "manual"
  | "unsupported";
```

Suggested provider statuses for MVP:

| Provider | MVP fulfillment mode | Notes |
| --- | --- | --- |
| OpenAI / ChatGPT | manual / unsupported pending review | Do not claim transfer/resale of OpenAI service credits. Fulfillment requires provider-compliant purchase path. |
| Anthropic Claude | manual / unsupported pending review | Billing credits are currently managed in Console workflows. |
| Google Gemini | manual / unsupported pending review | Gemini prepaid credits are tied to AI Studio / Cloud Billing. |
| GitHub Copilot | api_supported for org seats only | GitHub has Copilot org seat APIs, but this is a license/seat model, not credits by email. |
| Cursor | manual / partner_supported pending agreement | Requires provider terms/API review. |
| Perplexity | manual / partner_supported pending agreement | Requires provider terms/API review. |
| Replit | manual / partner_supported pending agreement | Requires provider terms/API review. |

## Escrow And Ledger Model

send -AI should use a ledger-first wallet system. The frontend must never mutate balances directly.

Required ledger entries:

- `PURCHASE`: user buys sAI.
- `TRANSFER_OUT`: sender sends sAI.
- `TRANSFER_IN`: recipient receives sAI.
- `REDEMPTION_HOLD`: claimed sAI is reserved for provider fulfillment.
- `REDEMPTION_FULFILLED`: provider purchase/provisioning completed.
- `REDEMPTION_FAILED`: fulfillment failed.
- `REVERSAL`: sAI returned after failed/expired redemption.

Recommended redemption fields:

- `id`
- `recipientUserId`
- `recipientEmail`
- `providerKey`
- `amountSai`
- `estimatedProviderCredits`
- `status`
- `authorizationAcceptedAt`
- `authorizationIpHash`
- `authorizationUserAgent`
- `providerFulfillmentMode`
- `providerReference`
- `operatorNotes`
- `idempotencyKey`
- `createdAt`
- `claimedAt`
- `fulfilledAt`
- `expiresAt`

## Compliance And Risk Notes

This model needs legal review before launch.

Key risks:

- Stored-value, gift-card, prepaid-access, escrow, and money-transmission classification.
- Provider terms that restrict resale, transfers, gifts, account sharing, automated purchasing, or third-party procurement.
- Chargebacks and refund handling.
- Fraud, stolen cards, account takeover, and synthetic identities.
- Tax treatment and sales tax/VAT.
- Expiration and breakage rules for unclaimed balances.
- Customer support obligations when provider fulfillment fails.

Risk controls:

- Do not call `sAI` legal tender, cash, crypto, or provider credits.
- Keep `sAI` redeemable only for supported AI access or send -AI-approved uses.
- Require recipient authorization before provider fulfillment.
- Keep all wallet mutations server-side and ledger-backed.
- Use Stripe webhooks and idempotency keys.
- Add manual review thresholds for large or unusual redemptions.
- Add provider-specific terms and disclosure before each claim.
- Do not automate browser purchases unless provider terms and account permissions clearly allow it.

## MVP Build Plan

### Phase 1: Internal Claim And Escrow

- Add recipient-email send flow.
- Create redemption request model.
- Reserve sAI in ledger when recipient claims.
- Add claim email.
- Add recipient authorization checkbox and claim confirmation.
- Add admin queue for manual fulfillment.

### Phase 2: Manual Fulfillment Console

- Admin sees pending authorized redemptions.
- Admin marks provider purchase as fulfilled, failed, or refunded.
- Admin records provider reference and notes.
- User and recipient receive status emails.

### Phase 3: Provider Adapter Layer

- Add provider capability registry.
- Add adapter interface.
- Implement official APIs only where permitted.
- Keep unsupported providers visible as `Integration Required`.

### Phase 4: Partner And Compliance Expansion

- Establish provider reseller/partner agreements.
- Review stored-value and money-transmission implications.
- Add compliance policies, KYC/KYB thresholds, fraud tooling, and audit exports.

## Accounts Needed For Testing

- Stripe test account:
  - `STRIPE_SECRET_KEY`
  - `STRIPE_WEBHOOK_SECRET`
- Supabase/Postgres test database:
  - `DATABASE_URL`
  - `DIRECT_URL`
- Auth:
  - `AUTH_SECRET`
  - Google OAuth credentials or email magic-link SMTP credentials
- Email provider:
  - Resend, Postmark, SendGrid, Mailgun, Amazon SES, or another SMTP provider
- Test users:
  - Sender email
  - Recipient email
  - Admin/operator email
- Provider admin/test accounts:
  - OpenAI / ChatGPT account with billing access
  - Anthropic Console account with billing access
  - Google AI Studio / Cloud Billing account
  - GitHub organization with Copilot Business or Enterprise for seat testing
  - Cursor, Perplexity, and Replit admin/business accounts if pursuing provider-specific fulfillment

Do not store production provider passwords in send -AI. Use official APIs, OAuth, partner credentials, admin workflows, or documented provider-approved processes only.
