"use client";

import { ArrowLeft, Check, ExternalLink, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CREDIT_SYMBOL, formatCredits } from "@/lib/credits";

type ClaimDetails = {
  id: string;
  recipientEmail: string;
  providerKey: string;
  providerName: string;
  amountCredits: number;
  estimatedProviderCredits: number;
  providerEquivalentLabel: string;
  status: string;
  note?: string | null;
  senderName: string;
  expiresAt: string;
  claimedAt?: string | null;
  authorizationAcceptedAt?: string | null;
};

export function ClaimClient({
  token,
  signedInEmail,
}: {
  token: string;
  signedInEmail: string | null;
}) {
  const [claim, setClaim] = useState<ClaimDetails | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadClaim() {
      setLoading(true);
      const response = await fetch(`/api/claims/${token}`);
      const data = (await response.json().catch(() => null)) as { claim?: ClaimDetails; error?: string } | null;

      if (!response.ok || !data?.claim) {
        setError(data?.error ?? "Claim not found.");
        setLoading(false);
        return;
      }

      setClaim(data.claim);
      setLoading(false);
    }

    void loadClaim();
  }, [token]);

  async function accept() {
    setClaiming(true);
    setError(null);

    const response = await fetch(`/api/claims/${token}/accept`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ acceptedTerms }),
    });
    const data = (await response.json().catch(() => null)) as {
      claim?: Partial<ClaimDetails>;
      error?: string;
    } | null;

    if (!response.ok || !data?.claim) {
      setError(data?.error ?? "Could not accept this claim.");
      setClaiming(false);
      return;
    }

    setClaim((current) => current ? { ...current, ...data.claim } : null);
    setClaiming(false);
  }

  const signedInAsRecipient = Boolean(
    signedInEmail && claim && signedInEmail.toLowerCase() === claim.recipientEmail.toLowerCase(),
  );
  const isAccepted = claim?.status === "AUTHORIZED" || claim?.status === "MANUAL_REVIEW";

  return (
    <main className="min-h-screen bg-[#f7f8fa] px-4 py-5 text-ink dark:bg-[#101214] dark:text-white">
      <section className="mx-auto flex min-h-[calc(100vh-40px)] w-full max-w-[430px] flex-col">
        <Link href="/" className="grid size-10 place-items-center rounded-lg border border-black/10 bg-white shadow-sm dark:border-white/10 dark:bg-white/10" aria-label="Back home">
          <ArrowLeft size={18} />
        </Link>

        <div className="flex flex-1 flex-col justify-center py-8">
          {loading && (
            <div className="rounded-lg border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/10">
              <p className="text-sm font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">Loading claim</p>
              <h1 className="mt-3 text-3xl font-black">Checking sAI details</h1>
            </div>
          )}

          {!loading && error && !claim && (
            <div className="rounded-lg border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/10">
              <p className="text-sm font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">Claim unavailable</p>
              <h1 className="mt-3 text-3xl font-black">{error}</h1>
            </div>
          )}

          {claim && (
            <div className="grid gap-4">
              <div className="rounded-lg bg-black p-5 text-white shadow-soft dark:bg-white dark:text-black">
                <p className="text-xs font-black uppercase tracking-[0.14em] text-white/55 dark:text-black/45">
                  sAI claim
                </p>
                <h1 className="mt-4 text-4xl font-black leading-none">
                  {formatCredits(claim.amountCredits)} {CREDIT_SYMBOL}
                </h1>
                <p className="mt-3 text-sm font-bold text-white/60 dark:text-black/50">
                  From {claim.senderName} for {claim.providerName}
                </p>
              </div>

              <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10">
                <Detail label="Recipient" value={claim.recipientEmail} />
                <Detail label="Provider equivalent" value={claim.providerEquivalentLabel} />
                <Detail label="Status" value={claim.status.replaceAll("_", " ").toLowerCase()} />
                {claim.note && <Detail label="Note" value={claim.note} />}
              </div>

              {isAccepted ? (
                <div className="rounded-lg border border-mint/30 bg-mint/15 p-4 text-black dark:text-white">
                  <div className="flex items-start gap-3">
                    <Check size={20} className="mt-0.5 text-mint" />
                    <div>
                      <h2 className="font-black">Claim authorized</h2>
                      <p className="mt-1 text-sm font-semibold text-black/55 dark:text-white/60">
                        send -AI can now attempt provider-compliant fulfillment on your behalf. This request is ready for the fulfillment queue.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10">
                  <div className="flex items-start gap-3">
                    <ShieldCheck size={21} className="mt-0.5 text-mint" />
                    <div>
                      <h2 className="font-black">Authorize provider fulfillment</h2>
                      <p className="mt-1 text-sm font-semibold text-black/55 dark:text-white/60">
                        By claiming, you authorize send -AI to attempt to purchase or provision eligible {claim.providerName} credits or access for this claim using send -AI-controlled payment or approved provider workflows.
                      </p>
                    </div>
                  </div>

                  <label className="mt-4 flex items-start gap-3 rounded-lg bg-black/5 p-3 text-sm font-semibold dark:bg-white/10">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(event) => setAcceptedTerms(event.target.checked)}
                      className="mt-1"
                    />
                    <span>
                      I accept the send -AI Terms of Service and authorize fulfillment for this provider claim.
                    </span>
                  </label>

                  {!signedInEmail && (
                    <Link
                      href={`/login?callbackUrl=${encodeURIComponent(`/claim/${token}`)}`}
                      className="mt-4 flex h-12 items-center justify-center gap-2 rounded-lg bg-black font-black text-white dark:bg-white dark:text-black"
                    >
                      Sign in to claim
                      <ExternalLink size={17} />
                    </Link>
                  )}

                  {signedInEmail && !signedInAsRecipient && (
                    <p className="mt-4 rounded-lg bg-ember/15 p-3 text-sm font-bold text-ember">
                      You are signed in as {signedInEmail}. This claim must be accepted by {claim.recipientEmail}.
                    </p>
                  )}

                  {signedInAsRecipient && (
                    <button
                      disabled={!acceptedTerms || claiming}
                      onClick={accept}
                      className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-mint font-black text-black transition disabled:cursor-not-allowed disabled:opacity-45 active:scale-[0.98]"
                    >
                      <Check size={18} />
                      {claiming ? "Authorizing..." : "Authorize and claim"}
                    </button>
                  )}

                  {error && <p className="mt-3 text-sm font-bold text-ember">{error}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-black/10 py-3 last:border-b-0 dark:border-white/10">
      <p className="text-sm font-semibold text-black/50 dark:text-white/50">{label}</p>
      <p className="text-right text-sm font-black">{value}</p>
    </div>
  );
}
