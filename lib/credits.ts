export const AI_CREDITS_PER_USD = Number(process.env.AI_CREDITS_PER_USD ?? 100);

export function dollarsToCredits(dollars: number) {
  return Math.round(dollars * AI_CREDITS_PER_USD);
}

export function formatCredits(credits: number) {
  return new Intl.NumberFormat("en-US").format(credits);
}

export function estimateUsd(credits: number) {
  return credits / AI_CREDITS_PER_USD;
}
