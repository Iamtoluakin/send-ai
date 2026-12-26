const PAYSTACK_API = "https://api.paystack.co";

export type PaystackTransaction = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
};

type PaystackEnvelope<T> = { status: boolean; message?: string; data?: T };

function secretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is required.");
  return key;
}

async function paystackRequest<T>(path: string, init: RequestInit = {}) {
  const response = await fetch(`${PAYSTACK_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    cache: "no-store",
  });
  const result = (await response.json().catch(() => null)) as PaystackEnvelope<T> | null;
  if (!response.ok || !result?.status || !result.data) {
    throw new Error(result?.message || "Paystack request failed.");
  }
  return result.data;
}

export function getPaystackNgnPerUsd() {
  const rate = Number(process.env.PAYSTACK_NGN_PER_USD);
  return Number.isFinite(rate) && rate > 0 ? rate : null;
}

export function getPaystackNgnAmountMinor(dollars: number) {
  const rate = getPaystackNgnPerUsd();
  if (!rate) throw new Error("PAYSTACK_NGN_PER_USD is required and must be positive.");
  const amountMinor = Math.round(dollars * rate * 100);
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 5000 || amountMinor > 2_147_483_647) {
    throw new Error("The NGN checkout amount is outside Paystack's supported range.");
  }
  return amountMinor;
}

export function initializePaystackTransaction(input: {
  email: string;
  amount: number;
  reference: string;
  callbackUrl: string;
}) {
  return paystackRequest<{ authorization_url: string; reference: string }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: input.email,
      amount: input.amount,
      currency: "NGN",
      reference: input.reference,
      callback_url: input.callbackUrl,
      channels: ["card", "bank", "bank_transfer", "ussd"],
    }),
  });
}

export function verifyPaystackTransaction(reference: string) {
  return paystackRequest<PaystackTransaction>(`/transaction/verify/${encodeURIComponent(reference)}`);
}
