"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  CreditCard,
  Gift,
  Github,
  Globe,
  Home,
  Landmark,
  LogOut,
  Moon,
  QrCode,
  Send,
  Sparkles,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { CREDIT_SYMBOL, dollarsToCredits, estimateUsd, formatCredits } from "@/lib/credits";
import {
  aiProviders,
  formatProviderEquivalent,
  formatProviderExchangeRate,
  supportedProviders,
  type AiProvider,
  type ProviderKey,
} from "@/lib/providers";
import { LogoMark } from "@/components/LogoMark";
import anthropicLogo from "@/components/anthropic.svg";
import cursorLogo from "@/components/cursor-ai.png";
import copilotLogo from "@/components/githubcopilot.png";
import geminiLogo from "@/components/Google_Gemini_icon_2025.svg.png";
import openAiLogo from "@/components/openai.png";
import type { StaticImageData } from "next/image";

type Flow = "send" | "request" | "buy" | "use" | "receive" | null;
type Tab = "home" | "activity" | "send" | "profile";
type BuyStep = "amount" | "review" | "success";
type ClaimResult = {
  claimUrl: string;
  emailSent: boolean;
  providerName: string;
  amountCredits: number;
  providerEquivalentLabel: string;
  recipientEmail: string;
};
type RequestResult = {
  requestUrl: string | null;
  emailSent: boolean;
  amountCredits: number;
  payerEmail: string;
};

type RecipientVerification = {
  found: boolean;
  isSelf: boolean;
  message: string;
  recipient?: {
    name: string | null;
    username: string | null;
    email: string;
    image: string | null;
  };
  authProviders: string[];
  provider?: {
    key: ProviderKey;
    name: string;
    availability: AiProvider["availability"];
    enabled: boolean;
    productSummary: string;
  };
};

const buyOptions = [5, 10, 25, 50, 100];

const socialLinks = [
  { label: "Website", href: "https://www.sendaicredits.com", icon: Globe },
  { label: "GitHub", href: "https://github.com/Iamtoluakin/send-ai", icon: Github },
];

const investorDemoActivity: ActivityItem[] = [
  { id: "demo-buy", kind: "buy", amount: 5000, title: "Purchased", detail: "Demo card • verified" },
  { id: "demo-in", kind: "in", amount: 2500, title: "From @james", detail: "For the Codex project" },
  { id: "demo-out", kind: "out", amount: 1800, title: "To @maya", detail: "Claude workspace sprint" },
  { id: "demo-gift", kind: "gift", amount: 750, title: "Gift from @ruth", detail: "Gemini research session" },
];

export type ActivityItem = {
  id: string;
  kind: "in" | "out" | "buy" | "gift";
  amount: number;
  title: string;
  detail: string;
};

export function DashboardClient({
  initialBalance,
  activity,
  username,
  signOutAction,
}: {
  initialBalance: number;
  activity: ActivityItem[];
  username: string;
  signOutAction: () => Promise<void>;
}) {
  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [flow, setFlow] = useState<Flow>(null);
  const [amount, setAmount] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [providerKey, setProviderKey] = useState<ProviderKey>("openai");
  const [note, setNote] = useState("");
  const [buyAmount, setBuyAmount] = useState(25);
  const [buyStep, setBuyStep] = useState<BuyStep>("amount");
  const [confirming, setConfirming] = useState(false);
  const [claimResult, setClaimResult] = useState<ClaimResult | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimLoading, setClaimLoading] = useState(false);
  const [requestResult, setRequestResult] = useState<RequestResult | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [requestLoading, setRequestLoading] = useState(false);
  const [recipientVerification, setRecipientVerification] = useState<RecipientVerification | null>(null);
  const [recipientVerificationLoading, setRecipientVerificationLoading] = useState(false);
  const [selectedProviderKey, setSelectedProviderKey] = useState<ProviderKey>("openai");

  const isInvestorDemo = initialBalance === 0 && activity.length === 0;
  const balance = isInvestorDemo ? 12500 : initialBalance;
  const displayActivity = isInvestorDemo ? investorDemoActivity : activity;
  const selectedProvider = aiProviders.find((provider) => provider.key === selectedProviderKey) ?? aiProviders[0];
  const creditsFromPurchase = useMemo(() => dollarsToCredits(buyAmount), [buyAmount]);

  function openFlow(nextFlow: Exclude<Flow, null>) {
    setConfirming(false);
    setClaimError(null);
    setClaimResult(null);
    setRequestError(null);
    setRequestResult(null);
    if (nextFlow === "buy") {
      setBuyStep("amount");
    }
    setFlow(nextFlow);
  }

  function handleRecipientEmailChange(value: string) {
    setRecipientEmail(value);
    setRecipientVerification(null);
  }

  async function verifyRecipient() {
    setRecipientVerificationLoading(true);
    setRecipientVerification(null);

    const response = await fetch("/api/users/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientEmail, providerKey }),
    });
    const data = (await response.json().catch(() => null)) as RecipientVerification | { error?: string } | null;

    if (!response.ok || !data || "error" in data) {
      setRecipientVerification({
        found: false,
        isSelf: false,
        message: data && "error" in data && data.error ? data.error : "Could not verify this email.",
        authProviders: [],
      });
      setRecipientVerificationLoading(false);
      return;
    }

    setRecipientVerification(data as RecipientVerification);
    setRecipientVerificationLoading(false);
  }

  function closeFlow() {
    setConfirming(false);
    setClaimError(null);
    setClaimResult(null);
    setRequestError(null);
    setRequestResult(null);
    setRecipientVerification(null);
    setFlow(null);
  }

  async function createClaim() {
    setClaimLoading(true);
    setClaimError(null);
    setClaimResult(null);

    const amountCredits = Number(amount || 0);
    const response = await fetch("/api/claims", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipientEmail,
        providerKey,
        amountCredits,
        note,
        idempotencyKey: crypto.randomUUID(),
      }),
    });
    const data = (await response.json().catch(() => null)) as {
      claim?: {
        recipientEmail: string;
        providerName: string;
        amountCredits: number;
        providerEquivalentLabel?: string;
      };
      claimUrl?: string;
      emailSent?: boolean;
      error?: string;
    } | null;

    if (!response.ok || !data?.claim || !data.claimUrl) {
      setClaimError(data?.error ?? "Could not create this claim.");
      setClaimLoading(false);
      return;
    }

    setClaimResult({
      claimUrl: data.claimUrl,
      emailSent: Boolean(data.emailSent),
      providerName: data.claim.providerName,
      amountCredits: data.claim.amountCredits,
      providerEquivalentLabel: data.claim.providerEquivalentLabel ?? `${formatCredits(data.claim.amountCredits)} ${data.claim.providerName}`,
      recipientEmail: data.claim.recipientEmail,
    });
    setClaimLoading(false);
  }

  async function createRequest() {
    setRequestLoading(true);
    setRequestError(null);
    setRequestResult(null);

    const amountCredits = Number(amount || 0);
    const response = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        payerEmail: recipientEmail,
        amountCredits,
        note,
        idempotencyKey: crypto.randomUUID(),
      }),
    });
    const data = (await response.json().catch(() => null)) as {
      request?: {
        payerEmail: string;
        amountCredits: number;
      };
      requestUrl?: string | null;
      emailSent?: boolean;
      error?: string;
    } | null;

    if (!response.ok || !data?.request) {
      setRequestError(data?.error ?? "Could not create this request.");
      setRequestLoading(false);
      return;
    }

    setRequestResult({
      requestUrl: data.requestUrl ?? null,
      emailSent: Boolean(data.emailSent),
      amountCredits: data.request.amountCredits,
      payerEmail: data.request.payerEmail,
    });
    setRequestLoading(false);
  }

  return (
    <main className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-[#f7f8fa] text-ink transition-colors duration-200 dark:bg-[#101214] dark:text-white">
        <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col px-4 pb-24 pt-4">
          <header className="flex items-center justify-between">
            <button
              className="flex items-center gap-3 rounded-lg px-1 py-1 text-left transition active:scale-[0.98]"
              aria-label="Go to signed-in home"
              onClick={() => {
                closeFlow();
                setTab("home");
              }}
            >
              <LogoMark size="sm" />
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.16em] text-black/45 dark:text-white/45">
                  send -AI
                </p>
                <h1 className="text-base font-black leading-tight">Send AI credits like money.</h1>
              </div>
            </button>
            <button
              className="grid size-10 place-items-center rounded-lg border border-black/10 bg-white text-black shadow-sm transition active:scale-95 dark:border-white/10 dark:bg-white/10 dark:text-white"
              aria-label={dark ? "Use light mode" : "Use dark mode"}
              onClick={() => setDark((value) => !value)}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </header>

          {tab === "home" && (
            <section className="animate-float-in">
              <div className="mt-6 overflow-hidden rounded-lg bg-black p-5 text-white shadow-soft dark:bg-white dark:text-black">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.14em] text-white/55 dark:text-black/45">
                      Universal sAI balance
                    </p>
                    <div className="mt-4 flex items-end gap-2">
                      <h2 className="text-5xl font-black leading-none">{formatCredits(balance)}</h2>
                      <span className="pb-1 text-xl font-black">{CREDIT_SYMBOL}</span>
                    </div>
                  </div>
                  <span className="rounded-md bg-white/10 px-3 py-1.5 text-xs font-black text-mint dark:bg-black/5">
                    {isInvestorDemo ? "Demo" : "Active"}
                  </span>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-sm dark:border-black/10">
                  <span className="font-bold text-white/60 dark:text-black/50">Estimated USD</span>
                  <span className="font-black">${estimateUsd(balance).toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => openFlow("use")}
                className="mt-3 flex w-full items-center justify-between rounded-lg border border-black/10 bg-white px-4 py-3 text-left shadow-sm transition active:scale-[0.99] dark:border-white/10 dark:bg-white/10"
              >
                <span>
                  <span className="block text-sm font-black">
                    {formatCredits(balance)} {CREDIT_SYMBOL} · ${estimateUsd(balance).toFixed(2)}
                  </span>
                  <span className="block text-xs font-bold text-black/45 dark:text-white/45">
                    {selectedProvider.name}: {formatProviderEquivalent(balance, selectedProvider)}
                  </span>
                </span>
                <ChevronRight size={18} className="text-black/40 dark:text-white/45" />
              </button>

              <div className="mt-5 grid grid-cols-4 gap-2">
                <ActionButton icon={<Send size={20} />} label="Send" onClick={() => openFlow("send")} primary />
                <ActionButton icon={<ArrowDownLeft size={20} />} label="Request" onClick={() => openFlow("request")} />
                <ActionButton icon={<Landmark size={20} />} label="Buy" onClick={() => openFlow("buy")} />
                <ActionButton icon={<Sparkles size={20} />} label="Use" onClick={() => openFlow("use")} />
              </div>

              <section className="mt-8">
                <SectionHeader title="Recent Activity" action="View all" onAction={() => setTab("activity")} />
                <ActivityList activity={displayActivity} compact />
              </section>
            </section>
          )}

          {tab === "activity" && (
            <section className="animate-float-in pt-7">
              <PageTitle title="Activity" subtitle="Every AI credit move, simple and readable." />
              <div className="mt-5">
                <ActivityList activity={displayActivity} />
              </div>
            </section>
          )}

          {tab === "send" && (
            <section className="animate-float-in pt-7">
              <PageTitle title="Send AI credits" subtitle="Create a provider claim for a recipient email." />
              <WalletValue balance={balance} />
              <div className="mt-5 grid gap-3">
                <button
                  onClick={() => openFlow("send")}
                  className="flex items-center justify-between rounded-lg border border-black/10 bg-white p-4 text-left shadow-sm transition active:scale-[0.99] dark:border-white/10 dark:bg-white/10"
                >
                  <span>
                    <span className="block font-black">Send to recipient</span>
                    <span className="block text-sm font-semibold text-black/45 dark:text-white/45">
                      Email a claim link for provider fulfillment
                    </span>
                  </span>
                  <Send size={19} className="text-mint" />
                </button>
                <button
                  onClick={() => openFlow("request")}
                  className="flex items-center justify-between rounded-lg border border-black/10 bg-white p-4 text-left shadow-sm transition active:scale-[0.99] dark:border-white/10 dark:bg-white/10"
                >
                  <span>
                    <span className="block font-black">Request AI credits</span>
                    <span className="block text-sm font-semibold text-black/45 dark:text-white/45">
                      Ask someone to send AI credits to you
                    </span>
                  </span>
                  <Bell size={19} className="text-mint" />
                </button>
              </div>
            </section>
          )}

          {tab === "profile" && (
            <section className="animate-float-in pt-7">
              <div className="rounded-lg border border-black/10 bg-white p-5 text-center shadow-sm dark:border-white/10 dark:bg-white/10">
                <div className="mx-auto w-fit">
                  <LogoMark size="lg" />
                </div>
                <h2 className="mt-4 text-3xl font-black">@{username}</h2>
                <p className="mt-1 text-sm font-semibold text-black/50 dark:text-white/50">Your send -AI username</p>
                <div className="mt-6 grid gap-2">
                  <form action={signOutAction}>
                    <button className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-black px-5 font-black text-white transition active:scale-[0.98] dark:bg-white dark:text-black">
                      <LogOut size={18} />
                      Sign out
                    </button>
                  </form>
                  <button
                    onClick={() => openFlow("receive")}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-mint px-5 font-black text-black transition active:scale-[0.98]"
                  >
                    <QrCode size={18} />
                    Show QR
                  </button>
                </div>
              </div>
              <section className="mt-7">
                <SectionHeader title="Socials" />
                <div className="grid grid-cols-2 gap-2">
                  {socialLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.label}
                        title={item.label}
                        className="relative grid h-12 place-items-center rounded-lg border border-black/10 bg-white text-black shadow-sm transition hover:-translate-y-0.5 active:scale-95 dark:border-white/10 dark:bg-white/10 dark:text-white"
                      >
                        <Icon size={19} />
                        <span className="absolute right-2 top-2 grid size-4 place-items-center rounded-full bg-mint text-black ring-2 ring-white dark:ring-[#2a2c30]">
                          <Check size={10} strokeWidth={4} />
                        </span>
                      </a>
                    );
                  })}
                </div>
              </section>
            </section>
          )}
        </div>

        <nav className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[430px] border-t border-black/10 bg-white/95 px-3 py-2 shadow-[0_-10px_30px_rgba(0,0,0,0.08)] backdrop-blur dark:border-white/10 dark:bg-[#17191c]/95">
          <div className="grid grid-cols-4 gap-1">
            <NavButton icon={<Home size={19} />} label="Home" active={tab === "home"} onClick={() => setTab("home")} />
            <NavButton icon={<Bell size={19} />} label="Activity" active={tab === "activity"} onClick={() => setTab("activity")} />
            <NavButton icon={<Send size={19} />} label="Send" active={tab === "send"} onClick={() => setTab("send")} />
            <NavButton icon={<UserRound size={19} />} label="Profile" active={tab === "profile"} onClick={() => setTab("profile")} />
          </div>
        </nav>

        {flow && (
          <FlowSheet
            flow={flow}
            amount={amount}
            setAmount={setAmount}
            recipientEmail={recipientEmail}
            setRecipientEmail={handleRecipientEmailChange}
            providerKey={providerKey}
            setProviderKey={(value) => {
              setProviderKey(value);
              setSelectedProviderKey(value);
              setRecipientVerification(null);
            }}
            selectedProviderKey={selectedProviderKey}
            setSelectedProviderKey={setSelectedProviderKey}
            recipientVerification={recipientVerification}
            recipientVerificationLoading={recipientVerificationLoading}
            onVerifyRecipient={verifyRecipient}
            note={note}
            setNote={setNote}
            buyAmount={buyAmount}
            setBuyAmount={setBuyAmount}
            buyStep={buyStep}
            setBuyStep={setBuyStep}
            creditsFromPurchase={creditsFromPurchase}
            balance={balance}
            username={username}
            confirming={confirming}
            setConfirming={setConfirming}
            claimResult={claimResult}
            claimError={claimError}
            claimLoading={claimLoading}
            requestResult={requestResult}
            requestError={requestError}
            requestLoading={requestLoading}
            onCreateClaim={createClaim}
            onCreateRequest={createRequest}
            onClose={closeFlow}
          />
        )}
      </div>
    </main>
  );
}

function PageTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h2 className="text-3xl font-black leading-tight">{title}</h2>
      <p className="mt-1 text-sm font-semibold text-black/50 dark:text-white/50">{subtitle}</p>
    </div>
  );
}

function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-sm font-black uppercase tracking-[0.12em] text-black/45 dark:text-white/45">{title}</h3>
      {action && (
        <button className="text-sm font-black text-black dark:text-white" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}

function ActionButton({
  icon,
  label,
  primary,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  primary?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex h-[74px] flex-col items-center justify-center gap-2 rounded-lg border text-sm font-black shadow-sm transition active:scale-95 ${
        primary
          ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
          : "border-black/10 bg-white text-black dark:border-white/10 dark:bg-white/10 dark:text-white"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function NavButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-black transition ${
        active ? "bg-black text-white dark:bg-white dark:text-black" : "text-black/45 dark:text-white/45"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function WalletValue({ balance }: { balance: number }) {
  return (
    <div className="mt-5 rounded-lg border border-black/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">Wallet</p>
          <p className="mt-2 text-3xl font-black">
            {formatCredits(balance)} {CREDIT_SYMBOL}
          </p>
          <p className="mt-1 text-sm font-bold text-black/45 dark:text-white/45">≈ ${estimateUsd(balance).toFixed(2)}</p>
        </div>
        <span className="rounded-md bg-mint/15 px-3 py-1.5 text-xs font-black text-mint">Universal</span>
      </div>
    </div>
  );
}

function ProviderLogo({ provider }: { provider: AiProvider }) {
  const providerIcons: Partial<Record<ProviderKey, { src: StaticImageData; alt: string; padded?: boolean }>> = {
    openai: { src: openAiLogo, alt: "OpenAI logo" },
    anthropic: { src: anthropicLogo, alt: "Anthropic logo" },
    google: { src: geminiLogo, alt: "Google Gemini logo" },
    github: { src: copilotLogo, alt: "GitHub Copilot logo" },
    cursor: { src: cursorLogo, alt: "Cursor logo", padded: true },
  };
  const icon = providerIcons[provider.key];

  return (
    <span className={`grid size-10 shrink-0 place-items-center overflow-hidden rounded-md text-xs font-black ${provider.accent}`}>
      {icon ? (
        <img
          src={icon.src.src}
          alt={icon.alt}
          className={icon.padded ? "size-6 object-contain" : "size-7 object-contain"}
          loading="lazy"
        />
      ) : (
        provider.logo
      )}
    </span>
  );
}

function AvailabilityPill({ status }: { status: AiProvider["availability"] }) {
  const available = status === "Available";
  return (
    <span
      className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-black ${
        available ? "bg-mint/15 text-mint" : "bg-black/5 text-black/45 dark:bg-white/10 dark:text-white/55"
      }`}
    >
      {status}
    </span>
  );
}

function ProviderEstimateList({
  balance,
  compact = false,
  title = "Platform Exchange Value",
  selectedProviderKey,
  onSelectProvider,
}: {
  balance: number;
  compact?: boolean;
  title?: string;
  selectedProviderKey?: ProviderKey;
  onSelectProvider?: (value: ProviderKey) => void;
}) {
  const providers = compact ? supportedProviders.slice(0, 3) : aiProviders;

  return (
    <div className="grid gap-2">
      <SectionHeader title={title} />
      {providers.map((provider) => {
        const selected = selectedProviderKey === provider.key;
        return (
          <button
            type="button"
            key={provider.key}
            onClick={() => onSelectProvider?.(provider.key)}
            className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left shadow-sm transition active:scale-[0.99] ${
              selected
                ? "border-mint bg-mint/10 ring-2 ring-mint/20"
                : "border-black/10 bg-white dark:border-white/10 dark:bg-white/10"
            }`}
          >
            <ProviderLogo provider={provider} />
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-2">
                <p className="truncate text-sm font-black">{provider.name}</p>
                <AvailabilityPill status={provider.availability} />
              </div>
              <p className="truncate text-xs font-semibold text-black/50 dark:text-white/50">
                {formatCredits(balance)} {CREDIT_SYMBOL} ≈ {formatProviderEquivalent(balance, provider)}
              </p>
              <p className="truncate text-[10px] font-bold text-black/35 dark:text-white/35">{provider.productSummary}</p>
            </div>
            <div className="flex max-w-28 shrink-0 flex-col items-end gap-1 text-right">
              <p className="text-xs font-black leading-tight text-black/45 dark:text-white/45">{formatProviderExchangeRate(provider)}</p>
              {selected ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-mint px-2 py-1 text-[10px] font-black text-black">
                  <Check size={11} />
                  Selected
                </span>
              ) : (
                <ChevronRight size={16} className="text-black/30 dark:text-white/35" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function BuyFlow({
  buyStep,
  setBuyStep,
  buyAmount,
  setBuyAmount,
  creditsFromPurchase,
  selectedProviderKey,
  setSelectedProviderKey,
  onClose,
}: {
  buyStep: BuyStep;
  setBuyStep: (value: BuyStep) => void;
  buyAmount: number;
  setBuyAmount: (value: number) => void;
  creditsFromPurchase: number;
  selectedProviderKey: ProviderKey;
  setSelectedProviderKey: (value: ProviderKey) => void;
  onClose: () => void;
}) {
  if (buyStep === "amount") {
    return (
      <div className="grid gap-4">
        <div className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-white/10">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-md bg-black text-white dark:bg-white dark:text-black">
              <Sparkles size={22} />
            </div>
            <div>
              <h3 className="text-xl font-black">Buy universal sAI</h3>
              <p className="text-sm font-bold text-black/45 dark:text-white/45">{formatCredits(creditsFromPurchase)} {CREDIT_SYMBOL} for ${buyAmount}</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {buyOptions.map((option) => (
            <button
              key={option}
              onClick={() => setBuyAmount(option)}
              className={`h-12 rounded-lg border text-base font-black transition active:scale-95 ${
                buyAmount === option
                  ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                  : "border-black/10 bg-white dark:border-white/10 dark:bg-white/10"
              }`}
            >
              ${option}
            </button>
          ))}
          <label className="col-span-3 grid gap-2 rounded-lg border border-black/10 bg-white p-3 dark:border-white/10 dark:bg-white/10">
            <span className="text-xs font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">Custom amount</span>
            <div className="flex items-center gap-2">
              <span className="font-black text-black/45 dark:text-white/45">$</span>
              <input
                inputMode="numeric"
                value={String(buyAmount)}
                onChange={(event) => {
                  const nextAmount = Number(event.target.value.replace(/\D/g, ""));
                  setBuyAmount(nextAmount > 0 ? nextAmount : 1);
                }}
                className="min-w-0 flex-1 border-0 bg-transparent text-xl font-black outline-none"
                aria-label="Custom purchase amount"
              />
            </div>
          </label>
        </div>
        <div className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-white/10">
          <p className="text-xs font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">You get</p>
          <p className="mt-2 text-3xl font-black">
            {formatCredits(creditsFromPurchase)} {CREDIT_SYMBOL}
          </p>
          <p className="mt-2 text-sm font-semibold text-black/45 dark:text-white/45">
            Credits are added after verified server-side payment.
          </p>
        </div>
        <ProviderEstimateList
          balance={creditsFromPurchase}
          compact
          title="What this can send"
          selectedProviderKey={selectedProviderKey}
          onSelectProvider={setSelectedProviderKey}
        />
        <PrimaryButton label="Continue" onClick={() => setBuyStep("review")} icon={<ChevronRight size={19} />} />
      </div>
    );
  }

  async function startCheckout() {
    const response = await fetch("/api/buy/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dollars: buyAmount }),
    });
    const data = (await response.json().catch(() => null)) as { url?: string; error?: string } | null;

    if (data?.url) {
      window.location.href = data.url;
      return;
    }

    alert(data?.error ?? "Could not start checkout.");
  }

  if (buyStep === "review") {
    return (
      <div className="grid gap-4">
        <div className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-white/10">
          <h3 className="text-xl font-black">Review purchase</h3>
          <p className="mt-1 text-sm font-bold text-black/45 dark:text-white/45">Universal sAI credits</p>
          <ReviewRow label="Purchase amount" value={`$${buyAmount.toFixed(2)}`} />
          <ReviewRow label="sAI credits" value={`${formatCredits(creditsFromPurchase)} ${CREDIT_SYMBOL}`} />
          <ReviewRow label="OpenAI equivalent" value={formatProviderEquivalent(creditsFromPurchase, supportedProviders[0])} />
          <ReviewRow label="Payment" value="Stripe Checkout" />
          <ReviewRow label="Fees" value="$0.00" />
          <div className="mt-4 border-t border-black/10 pt-4 dark:border-white/10">
            <ReviewRow label="Total" value={`$${buyAmount.toFixed(2)}`} strong />
          </div>
        </div>
        <p className="rounded-lg border border-black/10 bg-white p-3 text-sm font-semibold text-black/55 dark:border-white/10 dark:bg-white/10 dark:text-white/55">
          sAI credits are added only after Stripe confirms payment on the server.
        </p>
        <PrimaryButton label="Buy now" onClick={startCheckout} icon={<CreditCard size={19} />} />
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-lg bg-mint text-black">
        <Check size={30} />
      </div>
      <h3 className="mt-4 text-2xl font-black">sAI purchased</h3>
      <p className="mt-2 text-sm font-semibold text-black/50 dark:text-white/50">
        {formatCredits(creditsFromPurchase)} universal sAI credits will appear after verified payment confirmation.
      </p>
      <div className="mt-6 grid gap-2">
        <PrimaryButton label="Send AI credits" onClick={onClose} icon={<Send size={19} />} />
        <button className="h-12 rounded-lg border border-black/10 bg-white font-black dark:border-white/10 dark:bg-white/10" onClick={onClose}>
          View wallet
        </button>
      </div>
    </div>
  );
}

function ReviewRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="mt-4 flex items-center justify-between gap-4">
      <p className={strong ? "font-black" : "text-sm font-semibold text-black/50 dark:text-white/50"}>{label}</p>
      <p className={strong ? "text-lg font-black" : "text-sm font-black"}>{value}</p>
    </div>
  );
}

function ActivityList({ activity, compact = false }: { activity: ActivityItem[]; compact?: boolean }) {
  const items = compact ? activity.slice(0, 3) : activity;

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-black/10 bg-white p-5 text-center shadow-sm dark:border-white/10 dark:bg-white/10">
        <p className="text-sm font-black">No activity yet</p>
        <p className="mt-1 text-xs font-semibold text-black/45 dark:text-white/45">Buy or receive AI credits and your real transactions will show here.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      {items.map((item) => {
        const positive = item.kind === "in" || item.kind === "buy" || item.kind === "gift";
        return (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-lg border border-black/10 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-white/10"
          >
            <div
              className={`grid size-10 shrink-0 place-items-center rounded-md ${
                positive ? "bg-mint/15 text-mint" : "bg-ember/15 text-ember"
              }`}
            >
              {positive ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-black">{item.title}</p>
              <p className="truncate text-xs font-semibold text-black/45 dark:text-white/45">{item.detail}</p>
            </div>
            <p className={`shrink-0 text-sm font-black ${positive ? "text-mint" : "text-ember"}`}>
              {positive ? "+" : "-"} {formatCredits(item.amount)} {CREDIT_SYMBOL}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function FlowSheet(props: {
  flow: Exclude<Flow, null>;
  amount: string;
  setAmount: (value: string) => void;
  recipientEmail: string;
  setRecipientEmail: (value: string) => void;
  providerKey: ProviderKey;
  setProviderKey: (value: ProviderKey) => void;
  selectedProviderKey: ProviderKey;
  setSelectedProviderKey: (value: ProviderKey) => void;
  recipientVerification: RecipientVerification | null;
  recipientVerificationLoading: boolean;
  onVerifyRecipient: () => Promise<void>;
  note: string;
  setNote: (value: string) => void;
  buyAmount: number;
  setBuyAmount: (value: number) => void;
  buyStep: BuyStep;
  setBuyStep: (value: BuyStep) => void;
  creditsFromPurchase: number;
  balance: number;
  username: string;
  confirming: boolean;
  setConfirming: (value: boolean) => void;
  claimResult: ClaimResult | null;
  claimError: string | null;
  claimLoading: boolean;
  requestResult: RequestResult | null;
  requestError: string | null;
  requestLoading: boolean;
  onCreateClaim: () => void;
  onCreateRequest: () => void;
  onClose: () => void;
}) {
  const {
    flow,
    amount,
    setAmount,
    recipientEmail,
    setRecipientEmail,
    providerKey,
    setProviderKey,
    selectedProviderKey,
    setSelectedProviderKey,
    recipientVerification,
    recipientVerificationLoading,
    onVerifyRecipient,
    note,
    setNote,
    buyAmount,
    setBuyAmount,
    buyStep,
    setBuyStep,
    creditsFromPurchase,
    balance,
    username,
    confirming,
    setConfirming,
    claimResult,
    claimError,
    claimLoading,
    requestResult,
    requestError,
    requestLoading,
    onCreateClaim,
    onCreateRequest,
    onClose,
  } = props;

  const title = {
    send: "Send AI credits",
    request: "Request AI credits",
    buy: "Buy AI credits",
    use: "Use AI credits",
    receive: "Receive AI credits",
  }[flow];
  const recipientVerified = Boolean(recipientVerification?.found && !recipientVerification.isSelf);

  return (
    <div className="fixed inset-0 z-20 overflow-hidden bg-black/45 px-3 pb-3 backdrop-blur-sm">
      <section className="animate-float-in fixed inset-x-3 bottom-3 top-8 mx-auto w-auto max-w-[430px] overflow-y-auto rounded-lg bg-[#f7f8fa] p-4 text-ink shadow-soft dark:bg-[#17191c] dark:text-white">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">{title}</h2>
          <button
            className="grid size-9 place-items-center rounded-lg border border-black/10 bg-white dark:border-white/10 dark:bg-white/10"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {flow === "send" && (
          <div className="grid gap-3">
            <WalletMini balance={balance} />
            <AmountInput value={amount} onChange={setAmount} />
            <RecipientEmailInput value={recipientEmail} onChange={setRecipientEmail} />
            <RecipientGuard
              email={recipientEmail}
              verification={recipientVerification}
              loading={recipientVerificationLoading}
              onVerify={onVerifyRecipient}
              providerKey={providerKey}
            />
            <ProviderPicker providerKey={providerKey} setProviderKey={setProviderKey} balance={Number(amount || 0)} />
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="h-12 rounded-lg border border-black/10 bg-white px-4 text-sm font-semibold outline-none dark:border-white/10 dark:bg-white/10"
              placeholder="Optional note"
            />
            <ProviderEstimateList
              balance={Number(amount || 0)}
              compact
              selectedProviderKey={selectedProviderKey}
              onSelectProvider={setSelectedProviderKey}
            />
            {claimResult ? (
              <div className="rounded-lg border border-mint/30 bg-mint/15 p-4">
                <h3 className="font-black">Claim created</h3>
                <p className="mt-1 text-sm font-semibold text-black/60 dark:text-white/65">
                  {claimResult.emailSent ? "Email sent to" : "Share this claim link with"} {claimResult.recipientEmail}.
                  {" "}They can authorize {claimResult.providerEquivalentLabel} after signing in.
                </p>
                <a
                  href={claimResult.claimUrl}
                  className="mt-3 block break-all rounded-lg bg-white p-3 text-sm font-bold text-black dark:bg-black/20 dark:text-white"
                >
                  {claimResult.claimUrl}
                </a>
              </div>
            ) : confirming ? (
              <Confirmation
                title={`Send ${formatCredits(Number(amount || 0))} ${CREDIT_SYMBOL} to ${recipientEmail}?`}
                detail={`Recipient can claim this for ${aiProviders.find((provider) => provider.key === providerKey)?.name ?? providerKey}.`}
                onCancel={() => setConfirming(false)}
                onConfirm={onCreateClaim}
                confirmLabel={claimLoading ? "Creating..." : "Create claim"}
                confirmDisabled={claimLoading}
              />
            ) : (
              <>
                {claimError && <p className="rounded-lg bg-ember/15 p-3 text-sm font-bold text-ember">{claimError}</p>}
                <PrimaryButton
                  label={recipientVerified ? (claimLoading ? "Creating claim..." : "Create claim") : "Verify recipient first"}
                  onClick={() => {
                    if (!recipientVerified) {
                      void onVerifyRecipient();
                      return;
                    }
                    setConfirming(true);
                  }}
                  icon={<Send size={19} />}
                />
              </>
            )}
          </div>
        )}

        {flow === "request" && (
          <div className="grid gap-3">
            <RecipientEmailInput label="Payer email" value={recipientEmail} onChange={setRecipientEmail} />
            <RecipientGuard
              email={recipientEmail}
              verification={recipientVerification}
              loading={recipientVerificationLoading}
              onVerify={onVerifyRecipient}
            />
            <AmountInput value={amount} onChange={setAmount} />
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="h-12 rounded-lg border border-black/10 bg-white px-4 text-sm font-semibold outline-none dark:border-white/10 dark:bg-white/10"
              placeholder="Optional note"
            />
            {requestResult ? (
              <div className="rounded-lg border border-mint/30 bg-mint/15 p-4">
                <h3 className="font-black">Request created</h3>
                <p className="mt-1 text-sm font-semibold text-black/60 dark:text-white/65">
                  {requestResult.emailSent ? "Email sent to" : "Share this request link with"} {requestResult.payerEmail}.
                </p>
                {requestResult.requestUrl && (
                  <a
                    href={requestResult.requestUrl}
                    className="mt-3 block break-all rounded-lg bg-white p-3 text-sm font-bold text-black dark:bg-black/20 dark:text-white"
                  >
                    {requestResult.requestUrl}
                  </a>
                )}
              </div>
            ) : confirming ? (
              <Confirmation
                title={`Request ${formatCredits(Number(amount || 0))} ${CREDIT_SYMBOL} from ${recipientEmail}?`}
                detail="They will receive a request link to review."
                onCancel={() => setConfirming(false)}
                onConfirm={onCreateRequest}
                confirmLabel={requestLoading ? "Creating..." : "Create request"}
                confirmDisabled={requestLoading}
              />
            ) : (
              <>
                {requestError && <p className="rounded-lg bg-ember/15 p-3 text-sm font-bold text-ember">{requestError}</p>}
                <PrimaryButton
                  label={recipientVerified ? (requestLoading ? "Creating request..." : "Create request") : "Verify payer first"}
                  onClick={() => {
                    if (!recipientVerified) {
                      void onVerifyRecipient();
                      return;
                    }
                    setConfirming(true);
                  }}
                  icon={<Bell size={19} />}
                />
              </>
            )}
          </div>
        )}

        {flow === "buy" && (
          <BuyFlow
            buyStep={buyStep}
            setBuyStep={setBuyStep}
            buyAmount={buyAmount}
            setBuyAmount={setBuyAmount}
            creditsFromPurchase={creditsFromPurchase}
            selectedProviderKey={selectedProviderKey}
            setSelectedProviderKey={setSelectedProviderKey}
            onClose={onClose}
          />
        )}

        {flow === "use" && (
          <div className="grid gap-3">
            <WalletMini balance={balance} />
            <ProviderEstimateList
              balance={balance}
              selectedProviderKey={selectedProviderKey}
              onSelectProvider={setSelectedProviderKey}
            />
            <p className="rounded-lg border border-black/10 bg-white p-3 text-sm font-semibold text-black/55 dark:border-white/10 dark:bg-white/10 dark:text-white/55">
              Provider values are estimates. send -AI does not claim direct redemption or partnerships unless an official integration is available.
            </p>
          </div>
        )}

        {flow === "receive" && (
          <div className="text-center">
            <div className="mx-auto grid size-52 grid-cols-5 gap-2 rounded-lg border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-white">
              {Array.from({ length: 25 }).map((_, index) => (
                <span
                  key={index}
                  className={`rounded-[3px] ${
                    [0, 1, 2, 5, 7, 10, 12, 14, 17, 19, 20, 22, 23, 24].includes(index)
                      ? "bg-black"
                      : "bg-black/10"
                  }`}
                />
              ))}
            </div>
            <h3 className="mt-4 text-2xl font-black">@{username}</h3>
            <p className="mt-1 text-sm font-semibold text-black/50 dark:text-white/50">Scan to send AI credits</p>
            <PrimaryButton label="Gift AI credits" onClick={onClose} icon={<Gift size={19} />} />
          </div>
        )}
      </section>
    </div>
  );
}

function WalletMini({ balance }: { balance: number }) {
  return (
    <div className="rounded-lg border border-black/10 bg-white p-3 dark:border-white/10 dark:bg-white/10">
      <p className="text-xs font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">Available</p>
      <p className="mt-1 text-2xl font-black">
        {formatCredits(balance)} {CREDIT_SYMBOL}
      </p>
      <p className="text-xs font-bold text-black/45 dark:text-white/45">≈ ${estimateUsd(balance).toFixed(2)}</p>
    </div>
  );
}

function AmountInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="block rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-white/10">
      <span className="text-xs font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">Amount</span>
      <div className="mt-2 flex items-end gap-2">
        <input
          inputMode="numeric"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
          className="min-w-0 flex-1 border-0 bg-transparent text-4xl font-black leading-none outline-none"
          aria-label="sAI credit amount"
        />
        <span className="pb-1 text-xl font-black">{CREDIT_SYMBOL}</span>
      </div>
    </label>
  );
}

function RecipientEmailInput({
  label = "Recipient email",
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-white/10">
      <span className="text-xs font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">{label}</span>
      <input
        type="email"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-10 w-full border-0 bg-transparent text-lg font-black outline-none placeholder:text-black/25 dark:placeholder:text-white/25"
        placeholder="recipient@example.com"
      />
    </label>
  );
}

function RecipientGuard({
  email,
  verification,
  loading,
  onVerify,
  providerKey,
}: {
  email: string;
  verification: RecipientVerification | null;
  loading: boolean;
  onVerify: () => Promise<void>;
  providerKey?: ProviderKey;
}) {
  const provider = providerKey ? aiProviders.find((item) => item.key === providerKey) : null;
  const verified = Boolean(verification?.found && !verification.isSelf);
  const hasEmail = email.trim().includes("@");
  const stateClass = verified
    ? "border-mint/30 bg-mint/10"
    : verification
      ? "border-ember/25 bg-ember/10"
      : "border-black/10 bg-white dark:border-white/10 dark:bg-white/10";
  const recipientLabel = verification?.recipient?.username
    ? "@" + verification.recipient.username
    : verification?.recipient?.email;

  return (
    <div className={"rounded-lg border p-3 " + stateClass}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">
            Recipient check
          </p>
          {verification ? (
            <p className="mt-1 text-sm font-black">
              {verified ? "Verified " + recipientLabel : verification.message}
            </p>
          ) : (
            <p className="mt-1 text-sm font-bold text-black/50 dark:text-white/50">
              Verify the email before sending or requesting AI credits.
            </p>
          )}
        </div>
        <button
          type="button"
          disabled={!hasEmail || loading}
          onClick={() => void onVerify()}
          className="h-10 shrink-0 rounded-lg bg-black px-3 text-xs font-black text-white transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-black"
        >
          {loading ? "Checking" : verification ? "Recheck" : "Verify"}
        </button>
      </div>

      {verified && verification && (
        <div className="mt-3 grid gap-2 text-xs font-semibold text-black/55 dark:text-white/60">
          <p>{verification.message}</p>
          {verification.authProviders.length > 0 && <p>Sign-in method: {verification.authProviders.join(", ")}</p>}
          {provider && (
            <p>
              {provider.name}: {provider.enabled ? "available for compliant claim flow" : provider.availability}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ProviderPicker({
  providerKey,
  setProviderKey,
  balance,
}: {
  providerKey: ProviderKey;
  setProviderKey: (value: ProviderKey) => void;
  balance: number;
}) {
  return (
    <div className="rounded-lg border border-black/10 bg-white p-3 dark:border-white/10 dark:bg-white/10">
      <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">
        <Sparkles size={14} />
        Provider
      </div>
      <div className="grid gap-2">
        {aiProviders.map((provider) => {
          const selected = provider.key === providerKey;
          const disabled = !provider.enabled;

          return (
            <button
              key={provider.key}
              disabled={disabled}
              onClick={() => setProviderKey(provider.key)}
              className={`flex items-center gap-3 rounded-lg border p-3 text-left transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 ${
                selected
                  ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                  : "border-black/10 bg-white dark:border-white/10 dark:bg-white/10"
              }`}
            >
              <ProviderLogo provider={provider} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-black">{provider.name}</span>
                <span className={`block truncate text-xs font-semibold ${selected ? "text-white/60 dark:text-black/55" : "text-black/45 dark:text-white/45"}`}>
                  {formatCredits(balance)} {CREDIT_SYMBOL} ≈ {formatProviderEquivalent(balance, provider)}
                </span>
                {disabled && (
                  <span className="mt-1 block text-xs font-black text-black/35 dark:text-white/35">Disabled for now</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PrimaryButton({ label, icon, onClick }: { label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-mint text-base font-black text-black transition active:scale-[0.98]"
    >
      {icon}
      {label}
    </button>
  );
}

function Confirmation({
  title,
  detail,
  onCancel,
  onConfirm,
  confirmLabel = "Confirm",
  confirmDisabled = false,
}: {
  title: string;
  detail: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  confirmDisabled?: boolean;
}) {
  return (
    <div className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-white/10">
      <p className="text-lg font-black">{title}</p>
      <p className="mt-1 text-sm font-semibold text-black/45 dark:text-white/45">{detail}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button className="flex h-11 items-center justify-center gap-2 rounded-lg bg-black/5 font-black dark:bg-white/10" onClick={onCancel}>
          <X size={17} />
          Cancel
        </button>
        <button
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-mint font-black text-black disabled:cursor-not-allowed disabled:opacity-45"
          onClick={onConfirm}
          disabled={confirmDisabled}
        >
          <Check size={17} />
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}
