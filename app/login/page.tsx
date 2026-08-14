import { ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { signIn } from "@/auth";
import type { Metadata } from "next";
import { LogoMark } from "@/components/LogoMark";

export const metadata: Metadata = {
  title: "send -ai",
  description: "Send AI credit like cash. Create an account to buy, send, request, and use AI credits.",
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    title: "send -ai",
    description: "Send AI credit like cash. One AI balance. Buy it. Send it. Use it.",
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
    description: "Send AI credit like cash.",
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
    <main className="min-h-screen bg-fog px-5 py-6 text-ink dark:bg-[#101113] dark:text-white">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] w-full max-w-[430px] flex-col">
        <Link href="/" className="grid size-11 place-items-center rounded-full bg-white shadow-sm dark:bg-white/10" aria-label="Back home">
          <ArrowLeft size={20} />
        </Link>

        <section className="flex flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <LogoMark size="lg" />
          </div>
          <p className="text-sm font-semibold tracking-[0.18em] text-black/45 dark:text-white/45">SEND -AI</p>
          <h1 className="mt-3 text-5xl font-black leading-none">Send AI like money.</h1>
          <p className="mt-4 text-lg font-semibold text-black/50 dark:text-white/50">
            Create an account or sign in to buy, send, request, and use AI credits.
          </p>

          <form action={signInWithGoogle} className="mt-10">
            <button className="flex h-16 w-full items-center justify-center gap-3 rounded-full bg-black text-lg font-black text-white transition active:scale-[0.98] dark:bg-white dark:text-black">
              <span className="grid size-8 place-items-center rounded-full bg-white text-base font-black text-black dark:bg-black dark:text-white">G</span>
              Continue with Google
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs font-black uppercase tracking-[0.16em] text-black/35 dark:text-white/35">
            <span className="h-px flex-1 bg-black/10 dark:bg-white/10" />
            or email
            <span className="h-px flex-1 bg-black/10 dark:bg-white/10" />
          </div>

          <form action={requestMagicLink} className="grid gap-4">
            <label className="rounded-[28px] bg-white p-5 shadow-sm dark:bg-white/10">
              <span className="text-sm font-bold text-black/45 dark:text-white/45">Email</span>
              <div className="mt-2 flex items-center gap-3">
                <Mail size={21} className="text-black/35 dark:text-white/35" />
                <input
                  required
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 border-0 bg-transparent text-xl font-black outline-none placeholder:text-black/25 dark:placeholder:text-white/25"
                />
              </div>
            </label>
            <button className="h-16 rounded-full bg-mint text-lg font-black text-black transition active:scale-[0.98]">
              Email me a login link
            </button>
          </form>

          <p className="mt-5 text-sm font-semibold text-black/45 dark:text-white/45">
            New accounts get a username and wallet automatically. Wallet balances still come from the server-side ledger, never the frontend.
          </p>
        </section>
      </div>
    </main>
  );
}
