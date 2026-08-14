"use client";

import { ArrowLeft, Bell, Check, ExternalLink, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CREDIT_SYMBOL, formatCredits } from "@/lib/credits";

type RequestDetails = {
  id: string;
  payerEmail: string;
  amountCredits: number;
  status: string;
  note?: string | null;
  requesterName: string;
  expiresAt: string;
  paidAt?: string | null;
};

export function RequestClient({
  token,
  signedInEmail,
}: {
  token: string;
  signedInEmail: string | null;
}) {
  const [request, setRequest] = useState<RequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadRequest() {
      setLoading(true);
      const response = await fetch(`/api/requests/${token}`);
      const data = (await response.json().catch(() => null)) as { request?: RequestDetails; error?: string } | null;

      if (!response.ok || !data?.request) {
        setError(data?.error ?? "Request not found.");
        setLoading(false);
        return;
      }

      setRequest(data.request);
      setLoading(false);
    }

    void loadRequest();
  }, [token]);

  async function pay() {
    setPaying(true);
    setError(null);

    const response = await fetch(`/api/requests/${token}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const data = (await response.json().catch(() => null)) as { request?: RequestDetails; error?: string } | null;

    if (!response.ok || !data?.request) {
      setError(data?.error ?? "Could not pay this request.");
      setPaying(false);
      return;
    }

    setRequest(data.request);
    setPaying(false);
  }

  const signedInAsPayer = Boolean(
    signedInEmail && request && signedInEmail.toLowerCase() === request.payerEmail.toLowerCase(),
  );
  const isPaid = request?.status === "PAID";
  const isPending = request?.status === "PENDING";

  return (
    <main className="min-h-screen bg-[#f7f8fa] px-4 py-5 text-ink dark:bg-[#101214] dark:text-white">
      <section className="mx-auto flex min-h-[calc(100vh-40px)] w-full max-w-[430px] flex-col">
        <Link href="/" className="grid size-10 place-items-center rounded-lg border border-black/10 bg-white shadow-sm dark:border-white/10 dark:bg-white/10" aria-label="Back home">
          <ArrowLeft size={18} />
        </Link>

        <div className="flex flex-1 flex-col justify-center py-8">
          {loading && (
            <div className="rounded-lg border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/10">
              <p className="text-sm font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">Loading request</p>
              <h1 className="mt-3 text-3xl font-black">Checking sAI details</h1>
            </div>
          )}

          {!loading && error && !request && (
            <div className="rounded-lg border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/10">
              <p className="text-sm font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">Request unavailable</p>
              <h1 className="mt-3 text-3xl font-black">{error}</h1>
            </div>
          )}

          {request && (
            <div className="grid gap-4">
              <div className="rounded-lg bg-black p-5 text-white shadow-soft dark:bg-white dark:text-black">
                <Bell size={24} className="text-mint" />
                <p className="mt-4 text-xs font-black uppercase tracking-[0.14em] text-white/55 dark:text-black/45">
                  sAI request
                </p>
                <h1 className="mt-4 text-4xl font-black leading-none">
                  {formatCredits(request.amountCredits)} {CREDIT_SYMBOL}
                </h1>
                <p className="mt-3 text-sm font-bold text-white/60 dark:text-black/50">
                  Requested by {request.requesterName}
                </p>
              </div>

              <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10">
                <Detail label="Payer" value={request.payerEmail} />
                <Detail label="Status" value={request.status.replaceAll("_", " ").toLowerCase()} />
                {request.note && <Detail label="Note" value={request.note} />}
              </div>

              {isPaid ? (
                <div className="rounded-lg border border-mint/30 bg-mint/15 p-4 text-black dark:text-white">
                  <div className="flex items-start gap-3">
                    <Check size={20} className="mt-0.5 text-mint" />
                    <div>
                      <h2 className="font-black">Request paid</h2>
                      <p className="mt-1 text-sm font-semibold text-black/55 dark:text-white/60">
                        The sAI has been transferred to {request.requesterName}.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10">
                  <div className="flex items-start gap-3">
                    <Send size={21} className="mt-0.5 text-mint" />
                    <div>
                      <h2 className="font-black">Pay this request</h2>
                      <p className="mt-1 text-sm font-semibold text-black/55 dark:text-white/60">
                        Approving will transfer {formatCredits(request.amountCredits)} {CREDIT_SYMBOL} from your wallet to {request.requesterName}.
                      </p>
                    </div>
                  </div>

                  {!signedInEmail && (
                    <Link
                      href={`/login?callbackUrl=${encodeURIComponent(`/request/${token}`)}`}
                      className="mt-4 flex h-12 items-center justify-center gap-2 rounded-lg bg-black font-black text-white dark:bg-white dark:text-black"
                    >
                      Sign in to pay
                      <ExternalLink size={17} />
                    </Link>
                  )}

                  {signedInEmail && !signedInAsPayer && (
                    <p className="mt-4 rounded-lg bg-ember/15 p-3 text-sm font-bold text-ember">
                      You are signed in as {signedInEmail}. This request must be paid by {request.payerEmail}.
                    </p>
                  )}

                  {signedInAsPayer && (
                    <button
                      disabled={!isPending || paying}
                      onClick={pay}
                      className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-mint font-black text-black transition disabled:cursor-not-allowed disabled:opacity-45 active:scale-[0.98]"
                    >
                      <Check size={18} />
                      {paying ? "Paying..." : `Pay ${formatCredits(request.amountCredits)} ${CREDIT_SYMBOL}`}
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
