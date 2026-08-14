export const CREDIT_SYMBOL = "sAI";
export const SAI_CREDITS_PER_USD = Number(process.env.SAI_CREDITS_PER_USD ?? 20);

export function dollarsToCredits(dollars: number) {
  return Math.round(dollars * SAI_CREDITS_PER_USD);
}

export function formatCredits(credits: number) {
  return new Intl.NumberFormat("en-US").format(credits);
}

export function estimateUsd(credits: number) {
  return credits / SAI_CREDITS_PER_USD;
}
