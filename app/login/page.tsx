import { ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { signIn } from "@/auth";
import type { Metadata } from "next";
import { LogoMark } from "@/components/LogoMark";

export const metadata: Metadata = {
  title: "send -ai",
  description: "Send AI credits to friends and family.",
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    title: "send -ai",
    description: "Send AI credits to friends and family.",
    url: "/login",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "send -ai green paper plane logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "send -ai",
    description: "Send AI credits to friends and family.",
    images: ["/twitter-image"],
  },
};

async function requestMagicLink(formData: FormData) {
  "use server";

  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!email) {
    return;
  }

  await signIn("nodemailer", {
    email,
    redirectTo: "/",
  });
}

async function signInWithGoogle() {
  "use server";

  await signIn("google", {
    redirectTo: "/",
  });
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-fog px-5 py-5 text-ink dark:bg-[#101113] dark:text-white">
      <div className="mx-auto flex min-h-[calc(100vh-40px)] w-full max-w-[430px] flex-col">
        <Link href="/" className="grid size-11 place-items-center rounded-full bg-white shadow-sm dark:bg-white/10" aria-label="Back home">
          <ArrowLeft size={20} />
        </Link>

        <section className="flex flex-1 flex-col justify-center py-6 text-center">
          <div className="mx-auto">
            <LogoMark size="lg" />
          </div>
          <p className="mt-6 text-sm font-semibold tracking-[0.18em] text-black/45 dark:text-white/45">SEND -AI</p>
          <h1 className="mt-3 text-4xl font-black leading-none">Send AI credits to friends and family.</h1>
          <p className="mx-auto mt-4 max-w-[300px] text-base font-semibold text-black/50 dark:text-white/50">
            One AI balance. Buy it like cash. Send it instantly.
          </p>

          <div className="mt-8 grid gap-3 text-left">
            <form action={signInWithGoogle}>
              <button className="flex h-16 w-full items-center justify-center gap-3 rounded-full bg-black text-lg font-black text-white transition active:scale-[0.98] dark:bg-white dark:text-black">
                <span className="grid size-8 place-items-center rounded-full bg-white text-base font-black text-black dark:bg-black dark:text-white">G</span>
                Continue with Google
              </button>
            </form>

            <form action={requestMagicLink} className="grid gap-3">
              <label className="rounded-[26px] bg-white px-5 py-4 shadow-sm dark:bg-white/10">
                <span className="text-xs font-black uppercase tracking-[0.14em] text-black/35 dark:text-white/35">Email</span>
                <div className="mt-2 flex items-center gap-3">
                  <Mail size={20} className="text-black/35 dark:text-white/35" />
                  <input
                    required
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    className="min-w-0 flex-1 border-0 bg-transparent text-lg font-black outline-none placeholder:text-black/25 dark:placeholder:text-white/25"
                  />
                </div>
              </label>
              <button className="h-14 rounded-full bg-mint text-base font-black text-black transition active:scale-[0.98]">
                Email login link
              </button>
            </form>
          </div>

          <p className="mx-auto mt-5 max-w-[310px] text-xs font-bold text-black/40 dark:text-white/40">
            New accounts get a wallet automatically. Balances are protected by the server ledger.
          </p>
        </section>
      </div>
    </main>
  );
}
