"use client";

import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  CreditCard,
  Gift,
  Home,
  Landmark,
  Moon,
  QrCode,
  RefreshCcw,
  Search,
  Send,
  Sparkles,
  Sun,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { dollarsToCredits, estimateUsd, formatCredits } from "@/lib/credits";
import { aiProviders, getPrimaryProduct, type AiProvider } from "@/lib/providers";

type Flow = "send" | "request" | "buy" | "redeem" | "receive" | null;
type Tab = "home" | "activity" | "ai" | "profile";

const recentActivity = [
  { id: 1, kind: "in", amount: 2000, title: "From @james", detail: "For your Codex project" },
  { id: 2, kind: "out", amount: 500, title: "To @kiki", detail: "Design review tokens" },
  { id: 3, kind: "buy", amount: 5000, title: "Purchased", detail: "Stripe verified" },
  { id: 4, kind: "gift", amount: 1000, title: "Gift from @maya", detail: "Weekend build fuel" },
];

const people = ["@james", "@kiki", "@maya", "@devon"];
const buyOptions = [5, 10, 25, 50, 100];

export default function HomePage() {
  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [flow, setFlow] = useState<Flow>(null);
  const [amount, setAmount] = useState("2000");
  const [person, setPerson] = useState("@james");
  const [note, setNote] = useState("For your Codex project");
  const [buyAmount, setBuyAmount] = useState(25);
  const [provider, setProvider] = useState("openai");
  const [buyStep, setBuyStep] = useState<"choose" | "amount" | "review" | "success">("choose");
  const [providerSearch, setProviderSearch] = useState("");
  const [confirming, setConfirming] = useState(false);

  const balance = 12500;
  const creditsFromPurchase = useMemo(() => dollarsToCredits(buyAmount), [buyAmount]);
  const selectedProvider = aiProviders.find((item) => item.key === provider) ?? aiProviders[0];

  function openFlow(nextFlow: Exclude<Flow, null>) {
    setConfirming(false);
    if (nextFlow === "buy") {
      setBuyStep("choose");
      setProviderSearch("");
    }
    setFlow(nextFlow);
  }

  function closeFlow() {
    setConfirming(false);
    setFlow(null);
  }

  return (
    <main className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-fog text-ink transition-colors duration-300 dark:bg-[#101113] dark:text-white">
        <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col px-5 pb-24 pt-5">
          <header className="flex items-center justify-between">
            <button
              className="grid size-11 place-items-center rounded-full bg-white shadow-sm transition active:scale-95 dark:bg-white/10"
              aria-label="Open profile"
              onClick={() => setTab("profile")}
            >
              <UserRound size={20} />
            </button>
            <div className="text-center">
              <p className="text-sm font-semibold tracking-[0.18em] text-black/45 dark:text-white/45">
                SEND -AI
              </p>
              <h1 className="text-xl font-black">Send AI like money.</h1>
            </div>
            <button
              className="grid size-11 place-items-center rounded-full bg-white shadow-sm transition active:scale-95 dark:bg-white/10"
              aria-label={dark ? "Use light mode" : "Use dark mode"}
              onClick={() => setDark((value) => !value)}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </header>

          {tab === "home" && (
            <section className="animate-float-in">
              <div className="pt-12 text-center">
                <p className="mb-3 text-sm font-bold text-black/45 dark:text-white/45">AI balance</p>
                <div className="relative inline-flex items-center justify-center">
                  <span className="absolute size-40 rounded-full bg-mint/20 blur-xl animate-pulse-ring" />
                  <h2 className="relative text-6xl font-black leading-none tracking-normal">
                    {formatCredits(balance)} <span className="text-3xl">AI</span>
                  </h2>
                </div>
                <p className="mt-4 text-xl font-bold text-black/45 dark:text-white/45">
                  ≈ ${estimateUsd(balance).toFixed(0)}
                </p>
              </div>

              <div className="mt-10 grid grid-cols-4 gap-3">
                <ActionButton icon={<Send size={21} />} label="Send" onClick={() => openFlow("send")} primary />
                <ActionButton icon={<ArrowDownLeft size={22} />} label="Request" onClick={() => openFlow("request")} />
                <ActionButton icon={<Landmark size={21} />} label="Buy" onClick={() => openFlow("buy")} />
                <ActionButton icon={<RefreshCcw size={21} />} label="Redeem" onClick={() => openFlow("redeem")} />
              </div>

              <section className="mt-10">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-black">Recent activity</h3>
                  <button className="text-sm font-bold text-black/45 dark:text-white/45" onClick={() => setTab("activity")}>
                    View all
                  </button>
                </div>
                <ActivityList compact />
              </section>
            </section>
          )}

          {tab === "activity" && (
            <section className="animate-float-in pt-8">
              <h2 className="text-3xl font-black">Activity</h2>
              <p className="mt-1 text-black/50 dark:text-white/50">Every token move, simple and readable.</p>
              <div className="mt-7">
                <ActivityList />
              </div>
            </section>
          )}

          {tab === "ai" && (
            <section className="animate-float-in pt-8">
              <h2 className="text-3xl font-black">Your AI</h2>
              <p className="mt-1 text-black/50 dark:text-white/50">Choose your AI. Buy credits. Send them anywhere send -ai supports.</p>
              <div className="mt-7 rounded-[30px] bg-white p-5 shadow-sm dark:bg-white/10">
                <p className="text-sm font-bold text-black/45 dark:text-white/45">Total AI Value</p>
                <p className="mt-1 text-4xl font-black">$175.00</p>
              </div>
              <div className="mt-7 grid gap-3">
                {aiProviders.filter((item) => item.balanceCredits > 0).map((item) => (
                  <button
                    key={item.key}
                    className="flex items-center justify-between rounded-[28px] bg-white p-5 text-left shadow-sm transition active:scale-[0.99] dark:bg-white/10"
                    onClick={() => {
                      setProvider(item.key);
                      openFlow("buy");
                      setBuyStep("amount");
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <ProviderLogo provider={item} />
                      <div>
                        <p className="text-lg font-black">{item.products.length === 1 ? item.productSummary : item.name}</p>
                        <p className="mt-1 text-sm text-black/45 dark:text-white/45">
                          {formatCredits(item.balanceCredits)} AI · ${estimateUsd(item.balanceCredits).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={20} />
                  </button>
                ))}
              </div>
            </section>
          )}

          {tab === "profile" && (
            <section className="animate-float-in pt-8 text-center">
              <div className="mx-auto grid size-24 place-items-center rounded-full bg-black text-white dark:bg-white dark:text-black">
                <Sparkles size={38} />
              </div>
              <h2 className="mt-5 text-3xl font-black">@tolu</h2>
              <p className="mt-2 text-black/50 dark:text-white/50">Your send -ai username</p>
              <div className="mt-8 grid gap-3">
                <a
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-7 py-4 font-black text-white transition active:scale-95 dark:bg-white dark:text-black"
                >
                  Sign in with email
                </a>
                <button
                  onClick={() => openFlow("receive")}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-mint px-7 py-4 font-black text-black transition active:scale-95"
                >
                  <QrCode size={20} />
                  Show QR
                </button>
              </div>
            </section>
          )}
        </div>

        <nav className="fixed inset-x-0 bottom-0 mx-auto max-w-[430px] px-5 pb-5">
          <div className="grid grid-cols-4 rounded-[30px] bg-white/90 p-2 shadow-soft backdrop-blur dark:bg-[#202226]/90">
            <NavButton icon={<Home size={20} />} label="Home" active={tab === "home"} onClick={() => setTab("home")} />
            <NavButton icon={<Bell size={20} />} label="Activity" active={tab === "activity"} onClick={() => setTab("activity")} />
            <NavButton icon={<Sparkles size={20} />} label="AI" active={tab === "ai"} onClick={() => setTab("ai")} />
            <NavButton icon={<UserRound size={20} />} label="Profile" active={tab === "profile"} onClick={() => setTab("profile")} />
          </div>
        </nav>

        {flow && (
          <FlowSheet
            flow={flow}
            amount={amount}
            setAmount={setAmount}
            person={person}
            setPerson={setPerson}
            note={note}
            setNote={setNote}
            buyAmount={buyAmount}
            setBuyAmount={setBuyAmount}
            creditsFromPurchase={creditsFromPurchase}
            provider={provider}
            setProvider={setProvider}
            selectedProvider={selectedProvider}
            buyStep={buyStep}
            setBuyStep={setBuyStep}
            providerSearch={providerSearch}
            setProviderSearch={setProviderSearch}
            confirming={confirming}
            setConfirming={setConfirming}
            onClose={closeFlow}
          />
        )}
      </div>
    </main>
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
      className={`flex h-[86px] flex-col items-center justify-center gap-2 rounded-[26px] font-black shadow-sm transition active:scale-95 ${
        primary ? "bg-black text-white dark:bg-white dark:text-black" : "bg-white dark:bg-white/10"
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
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
      className={`flex h-14 flex-col items-center justify-center gap-1 rounded-[23px] text-[11px] font-black transition ${
        active ? "bg-black text-white dark:bg-white dark:text-black" : "text-black/45 dark:text-white/45"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ProviderLogo({ provider }: { provider: AiProvider }) {
  return (
    <span className={`grid size-12 shrink-0 place-items-center rounded-2xl text-sm font-black ${provider.accent}`}>
      {provider.logo}
    </span>
  );
}

function AvailabilityPill({ status }: { status: AiProvider["availability"] }) {
  const available = status === "Available";
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-black ${
        available ? "bg-mint/20 text-mint" : "bg-black/5 text-black/45 dark:bg-white/10 dark:text-white/55"
      }`}
    >
      {status}
    </span>
  );
}

function BuyFlow({
  buyStep,
  setBuyStep,
  provider,
  setProvider,
  selectedProvider,
  providerSearch,
  setProviderSearch,
  buyAmount,
  setBuyAmount,
  creditsFromPurchase,
  onClose,
}: {
  buyStep: "choose" | "amount" | "review" | "success";
  setBuyStep: (value: "choose" | "amount" | "review" | "success") => void;
  provider: string;
  setProvider: (value: string) => void;
  selectedProvider: AiProvider;
  providerSearch: string;
  setProviderSearch: (value: string) => void;
  buyAmount: number;
  setBuyAmount: (value: number) => void;
  creditsFromPurchase: number;
  onClose: () => void;
}) {
  const filteredProviders = aiProviders.filter((item) => {
    const haystack = `${item.name} ${item.productSummary} ${item.description}`.toLowerCase();
    return haystack.includes(providerSearch.toLowerCase());
  });
  const primaryProduct = getPrimaryProduct(selectedProvider);

  if (buyStep === "choose") {
    return (
      <div className="grid gap-4">
        <label className="flex h-14 items-center gap-3 rounded-[22px] bg-white px-4 dark:bg-white/10">
          <Search size={18} className="text-black/40 dark:text-white/40" />
          <input
            value={providerSearch}
            onChange={(event) => setProviderSearch(event.target.value)}
            className="min-w-0 flex-1 border-0 bg-transparent font-semibold outline-none placeholder:text-black/35 dark:placeholder:text-white/35"
            placeholder="Search AI providers..."
          />
        </label>
        <div className="max-h-[58vh] overflow-y-auto pr-1">
          <div className="grid gap-3">
            {filteredProviders.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  setProvider(item.key);
                  setBuyStep("amount");
                }}
                className="flex items-center gap-4 rounded-[26px] bg-white p-4 text-left shadow-sm transition active:scale-[0.99] dark:bg-white/10"
              >
                <ProviderLogo provider={item} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-lg font-black">{item.products.length === 1 ? item.productSummary : item.name}</p>
                    <AvailabilityPill status={item.availability} />
                  </div>
                  <p className="truncate text-sm font-bold text-black/55 dark:text-white/60">{item.productSummary}</p>
                  <p className="truncate text-sm text-black/45 dark:text-white/45">{item.description}</p>
                  <p className="mt-1 text-xs font-bold text-black/35 dark:text-white/35">
                    Balance {formatCredits(item.balanceCredits)} AI
                  </p>
                </div>
                <ChevronRight size={20} className="shrink-0 text-black/35 dark:text-white/35" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (buyStep === "amount") {
    return (
      <div className="grid gap-4">
        <button
          className="flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-black dark:bg-white/10"
          onClick={() => setBuyStep("choose")}
        >
          <ArrowLeft size={16} />
          Choose AI
        </button>
        <div className="rounded-[28px] bg-white p-5 dark:bg-white/10">
          <div className="flex items-center gap-4">
            <ProviderLogo provider={selectedProvider} />
            <div>
              <h3 className="text-2xl font-black">{selectedProvider.products.length === 1 ? primaryProduct.name : selectedProvider.name}</h3>
              <p className="font-bold text-black/45 dark:text-white/45">Buy {primaryProduct.name} AI Credits</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {selectedProvider.products.map((product) => (
              <span key={product.key} className="rounded-full bg-black/5 px-3 py-1.5 text-xs font-black dark:bg-white/10">
                {product.name}
              </span>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {buyOptions.map((option) => (
            <button
              key={option}
              onClick={() => setBuyAmount(option)}
              className={`h-16 rounded-[22px] text-xl font-black transition active:scale-95 ${
                buyAmount === option ? "bg-black text-white dark:bg-white dark:text-black" : "bg-white dark:bg-white/10"
              }`}
            >
              ${option}
            </button>
          ))}
          <button
            onClick={() => setBuyAmount(12)}
            className="h-16 rounded-[22px] bg-white text-base font-black dark:bg-white/10"
          >
            Custom
          </button>
        </div>
        <div className="rounded-[26px] bg-white p-5 dark:bg-white/10">
          <p className="text-sm font-bold text-black/45 dark:text-white/45">Estimated AI Credit Value</p>
          <p className="mt-1 text-4xl font-black">{formatCredits(creditsFromPurchase)} send -ai credits</p>
          <p className="mt-2 text-sm text-black/45 dark:text-white/45">
            External provider fulfillment is marked {selectedProvider.availability.toLowerCase()} until official integration support exists.
          </p>
        </div>
        <PrimaryButton label="Continue" onClick={() => setBuyStep("review")} icon={<ChevronRight size={20} />} />
      </div>
    );
  }

  if (buyStep === "review") {
    return (
      <div className="grid gap-4">
        <button
          className="flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-black dark:bg-white/10"
          onClick={() => setBuyStep("amount")}
        >
          <ArrowLeft size={16} />
          Amount
        </button>
        <div className="rounded-[28px] bg-white p-5 dark:bg-white/10">
          <h3 className="text-2xl font-black">Review Purchase</h3>
          <p className="mt-1 font-bold text-black/45 dark:text-white/45">
            {selectedProvider.products.length === 1 ? primaryProduct.name : selectedProvider.name} AI Credits
          </p>
          <ReviewRow label="Purchase amount" value={`$${buyAmount.toFixed(2)}`} />
          <ReviewRow label="Payment method" value="•••• 4242" />
          <ReviewRow label="Fees" value="$0.00" />
          <div className="mt-4 border-t border-black/10 pt-4 dark:border-white/10">
            <ReviewRow label="Total" value={`$${buyAmount.toFixed(2)}`} strong />
          </div>
        </div>
        <p className="rounded-[22px] bg-white p-4 text-sm font-semibold text-black/55 dark:bg-white/10 dark:text-white/55">
          send -ai credits are added only after Stripe confirms payment on the server.
        </p>
        <PrimaryButton label="Buy Now" onClick={() => setBuyStep("success")} icon={<CreditCard size={20} />} />
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="mx-auto grid size-20 place-items-center rounded-full bg-mint text-black">
        <Check size={36} />
      </div>
      <h3 className="mt-5 text-3xl font-black">{primaryProduct.name} AI purchased</h3>
      <p className="mt-2 text-black/50 dark:text-white/50">
        {formatCredits(creditsFromPurchase)} send -ai credits will appear after verified payment confirmation.
      </p>
      <div className="mt-7 grid gap-3">
        <PrimaryButton label="Send AI" onClick={onClose} icon={<Send size={20} />} />
        <button className="h-14 rounded-full bg-white font-black dark:bg-white/10" onClick={onClose}>
          View Wallet
        </button>
        <button className="h-14 rounded-full bg-black/5 font-black dark:bg-white/5" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}

function ReviewRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="mt-4 flex items-center justify-between gap-4">
      <p className={strong ? "font-black" : "font-semibold text-black/50 dark:text-white/50"}>{label}</p>
      <p className={strong ? "text-xl font-black" : "font-black"}>{value}</p>
    </div>
  );
}

function ActivityList({ compact = false }: { compact?: boolean }) {
  const items = compact ? recentActivity.slice(0, 3) : recentActivity;

  return (
    <div className="grid gap-3">
      {items.map((item) => {
        const positive = item.kind === "in" || item.kind === "buy" || item.kind === "gift";
        return (
          <div key={item.id} className="flex items-center gap-4 rounded-[26px] bg-white p-4 shadow-sm dark:bg-white/10">
            <div
              className={`grid size-12 place-items-center rounded-full ${
                positive ? "bg-mint/20 text-mint" : "bg-ember/15 text-ember"
              }`}
            >
              {positive ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-black">{item.title}</p>
              <p className="truncate text-sm text-black/45 dark:text-white/45">{item.detail}</p>
            </div>
            <p className={`text-lg font-black ${positive ? "text-mint" : "text-ember"}`}>
              {positive ? "+" : "-"} {formatCredits(item.amount)} AI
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
  person: string;
  setPerson: (value: string) => void;
  note: string;
  setNote: (value: string) => void;
  buyAmount: number;
  setBuyAmount: (value: number) => void;
  creditsFromPurchase: number;
  provider: string;
  setProvider: (value: string) => void;
  selectedProvider: AiProvider;
  buyStep: "choose" | "amount" | "review" | "success";
  setBuyStep: (value: "choose" | "amount" | "review" | "success") => void;
  providerSearch: string;
  setProviderSearch: (value: string) => void;
  confirming: boolean;
  setConfirming: (value: boolean) => void;
  onClose: () => void;
}) {
  const {
    flow,
    amount,
    setAmount,
    person,
    setPerson,
    note,
    setNote,
    buyAmount,
    setBuyAmount,
    creditsFromPurchase,
    provider,
    setProvider,
    selectedProvider,
    buyStep,
    setBuyStep,
    providerSearch,
    setProviderSearch,
    confirming,
    setConfirming,
    onClose,
  } = props;

  const title = {
    send: "Send AI",
    request: "Request AI",
    buy: "Buy AI Credits",
    redeem: "Redeem AI",
    receive: "Receive AI",
  }[flow];

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/40 px-3 pb-3 backdrop-blur-sm">
      <section className="animate-float-in w-full max-w-[430px] rounded-[34px] bg-fog p-5 text-ink shadow-soft dark:bg-[#181A1D] dark:text-white">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-black">{title}</h2>
          <button className="grid size-10 place-items-center rounded-full bg-white dark:bg-white/10" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>

        {flow === "send" && (
          <div className="grid gap-4">
            <AmountInput value={amount} onChange={setAmount} />
            <PersonPicker person={person} setPerson={setPerson} />
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="h-14 rounded-[22px] border-0 bg-white px-5 font-semibold outline-none dark:bg-white/10"
              placeholder="Optional note"
            />
            {confirming ? (
              <Confirmation
                title={`Send ${formatCredits(Number(amount || 0))} AI to ${person}?`}
                detail={note}
                onCancel={() => setConfirming(false)}
                onConfirm={onClose}
              />
            ) : (
              <PrimaryButton label="Send AI" onClick={() => setConfirming(true)} icon={<Send size={20} />} />
            )}
          </div>
        )}

        {flow === "request" && (
          <div className="grid gap-4">
            <PersonPicker person={person} setPerson={setPerson} />
            <AmountInput value={amount} onChange={setAmount} />
            <div className="rounded-[24px] bg-white p-4 dark:bg-white/10">
              <p className="font-black">Tolu requested {formatCredits(Number(amount || 0))} AI</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button className="rounded-full bg-mint py-3 font-black text-black">Pay</button>
                <button className="rounded-full bg-black/10 py-3 font-black dark:bg-white/10">Decline</button>
              </div>
            </div>
            <PrimaryButton label="Send request" onClick={onClose} icon={<Bell size={20} />} />
          </div>
        )}

        {flow === "buy" && (
          <BuyFlow
            buyStep={buyStep}
            setBuyStep={setBuyStep}
            provider={provider}
            setProvider={setProvider}
            selectedProvider={selectedProvider}
            providerSearch={providerSearch}
            setProviderSearch={setProviderSearch}
            buyAmount={buyAmount}
            setBuyAmount={setBuyAmount}
            creditsFromPurchase={creditsFromPurchase}
            onClose={onClose}
          />
        )}

        {flow === "redeem" && (
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-3">
              {aiProviders.slice(0, 6).map((item) => (
                <button
                  key={item.key}
                  onClick={() => setProvider(item.key)}
                  className={`rounded-[22px] p-4 text-left font-black transition active:scale-95 ${
                    provider === item.key ? "bg-black text-white dark:bg-white dark:text-black" : "bg-white dark:bg-white/10"
                  }`}
                >
                  {item.products.length === 1 ? item.productSummary : item.name}
                </button>
              ))}
            </div>
            <AmountInput value={amount} onChange={setAmount} />
            <p className="rounded-[22px] bg-white p-4 text-sm font-semibold text-black/55 dark:bg-white/10 dark:text-white/55">
              {selectedProvider.name} redemption is routed through a provider integration layer. Credits are only transferred when official APIs or partnerships support it.
            </p>
            <PrimaryButton label="Redeem AI" onClick={onClose} icon={<RefreshCcw size={20} />} />
          </div>
        )}

        {flow === "receive" && (
          <div className="text-center">
            <div className="mx-auto grid size-56 grid-cols-5 gap-2 rounded-[30px] bg-white p-5 dark:bg-white">
              {Array.from({ length: 25 }).map((_, index) => (
                <span
                  key={index}
                  className={`rounded-md ${
                    [0, 1, 2, 5, 7, 10, 12, 14, 17, 19, 20, 22, 23, 24].includes(index)
                      ? "bg-black"
                      : "bg-black/10"
                  }`}
                />
              ))}
            </div>
            <h3 className="mt-5 text-3xl font-black">@tolu</h3>
            <p className="mt-2 text-black/50 dark:text-white/50">Scan to send AI credits</p>
            <PrimaryButton label="Gift AI" onClick={onClose} icon={<Gift size={20} />} />
          </div>
        )}
      </section>
    </div>
  );
}

function AmountInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="block rounded-[28px] bg-white p-5 dark:bg-white/10">
      <span className="text-sm font-bold text-black/45 dark:text-white/45">Amount</span>
      <div className="mt-1 flex items-end gap-2">
        <input
          inputMode="numeric"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
          className="min-w-0 flex-1 border-0 bg-transparent text-5xl font-black leading-none outline-none"
          aria-label="AI credit amount"
        />
        <span className="pb-1 text-2xl font-black">AI</span>
      </div>
    </label>
  );
}

function PersonPicker({ person, setPerson }: { person: string; setPerson: (value: string) => void }) {
  return (
    <div className="rounded-[28px] bg-white p-4 dark:bg-white/10">
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-black/45 dark:text-white/45">
        <Search size={16} />
        To
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {people.map((item) => (
          <button
            key={item}
            onClick={() => setPerson(item)}
            className={`shrink-0 rounded-full px-4 py-3 font-black transition active:scale-95 ${
              person === item ? "bg-black text-white dark:bg-white dark:text-black" : "bg-black/5 dark:bg-white/10"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

function PrimaryButton({ label, icon, onClick }: { label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="mt-1 flex h-16 w-full items-center justify-center gap-2 rounded-full bg-mint text-lg font-black text-black transition active:scale-[0.98]"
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
}: {
  title: string;
  detail: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="rounded-[26px] bg-white p-5 dark:bg-white/10">
      <p className="text-xl font-black">{title}</p>
      <p className="mt-1 text-black/45 dark:text-white/45">{detail}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button className="flex h-14 items-center justify-center gap-2 rounded-full bg-black/10 font-black dark:bg-white/10" onClick={onCancel}>
          <X size={18} />
          Cancel
        </button>
        <button className="flex h-14 items-center justify-center gap-2 rounded-full bg-mint font-black text-black" onClick={onConfirm}>
          <Check size={18} />
          Confirm
        </button>
      </div>
    </div>
  );
}
