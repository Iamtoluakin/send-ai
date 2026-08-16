# AI Currency Conversion Wallet

## Idea

When a user taps **Buy**, they buy credits in one selected AI currency/ecosystem.

Example:

- OpenAI credits
- GitHub Copilot credits
- Claude credits
- Gemini credits
- Cursor credits

When a user taps **Send**, they should be able to see the value of their wallet converted across different AI model currencies.

## User Experience

A user may own one AI balance, but the send screen can show equivalent values across supported AI ecosystems.

Example:

```text
Wallet balance
12,500 send -AI credits

Equivalent value
OpenAI        12,500 AI
GitHub        10,000 Copilot credits
Claude         8,750 Claude credits
Gemini        11,200 Gemini credits
Cursor         9,500 Cursor credits
```

The user still sends a clear amount, but the interface helps them understand what that value means across providers.

## Product Rule

Do not pretend provider credits are directly interchangeable unless official provider APIs or partnerships support it.

Conversions should be shown as estimated wallet value until a provider integration is officially supported.

Use labels such as:

- Estimated value
- Integration Required
- Coming Soon
- Redeemable when supported

## Backend Implication

The wallet ledger should keep balances as integer send -AI credits.

Provider-specific conversion rates should live in a configurable provider/product pricing table, separate from the ledger.

Possible model:

```text
Provider: OpenAI
Product: ChatGPT
Conversion: 1 send -AI credit = 1 OpenAI-estimated credit
Status: Integration Required

Provider: GitHub
Product: Copilot
Conversion: 1 send -AI credit = 0.8 Copilot-estimated credits
Status: Integration Required
```

The frontend should never calculate final authoritative balances for transfers. It can display estimates, but the server must quote and execute final conversion values.

## Open Questions

- Should users buy provider-specific credits or universal send -AI credits with provider estimates?
- Should sending always happen in send -AI credits, with provider equivalents shown as helper text?
- Should redemption lock credits to a provider only after confirmed official integration support?
