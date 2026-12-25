import { ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { signIn, signInMethods } from "@/auth";
import type { Metadata } from "next";
import { LogoMark } from "@/components/LogoMark";

const shareTitle = "send -AI | Send AI credits like money";
const shareDescription = "Create your send -AI wallet, buy universal AI credits, and send them to friends and family in seconds.";

export const metadata: Metadata = {
  title: "Login · send -AI",
  description: shareDescription,
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    url: "/login",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "send -AI login preview with green paper plane logo and AI credits message",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: ["/twitter-image"],
  },
};

async function requestMagicLink(formData: FormData) {
  "use server";

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const callbackUrl = String(formData.get("callbackUrl") ?? "/");

  if (!email) {
    return;
  }

  await signIn("nodemailer", {
    email,
    redirectTo: callbackUrl.startsWith("/") ? callbackUrl : "/",
  });
}

async function signInWithGoogle(formData: FormData) {
  "use server";

  const callbackUrl = String(formData.get("callbackUrl") ?? "/");

  await signIn("google", {
    redirectTo: callbackUrl.startsWith("/") ? callbackUrl : "/",
  });
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  const callbackUrl = params?.callbackUrl?.startsWith("/") ? params.callbackUrl : "/";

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
          <p className="mt-6 text-sm font-semibold tracking-[0.18em] text-black/45 dark:text-white/45">send -AI</p>
          <h1 className="mt-3 text-4xl font-black leading-none">Send AI credits like money.</h1>
          <p className="mx-auto mt-4 max-w-[330px] text-base font-semibold text-black/55 dark:text-white/55">
            Buy one universal AI credit balance, send it to friends and family, and use it across supported AI tools.
          </p>

          <div className="mx-auto mt-5 flex w-full max-w-[330px] items-center justify-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-black/40 dark:text-white/40">
            <span>Buy</span>
            <span className="size-1.5 rounded-full bg-mint" />
            <span>Send</span>
            <span className="size-1.5 rounded-full bg-mint" />
            <span>Use</span>
          </div>

          <div className="mt-8 grid gap-3 text-left">
            {signInMethods.google && (
              <form action={signInWithGoogle}>
                <input type="hidden" name="callbackUrl" value={callbackUrl} />
                <button className="flex h-16 w-full items-center justify-center gap-3 rounded-full bg-black text-lg font-black text-white transition active:scale-[0.98] dark:bg-white dark:text-black">
                  <span className="grid size-8 place-items-center rounded-full bg-white text-base font-black text-black dark:bg-black dark:text-white">G</span>
                  Continue with Google
                </button>
              </form>
            )}

            {signInMethods.email && (
              <form action={requestMagicLink} className="grid gap-3">
                <input type="hidden" name="callbackUrl" value={callbackUrl} />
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
            )}

            {!signInMethods.google && !signInMethods.email && (
              <div role="status" className="rounded-[26px] bg-white px-5 py-4 text-sm font-semibold leading-relaxed text-black/60 shadow-sm dark:bg-white/10 dark:text-white/60">
                Sign-in is not configured yet. Add Google OAuth credentials or email SMTP settings to the server environment, then restart the app.
              </div>
            )}
          </div>

          <p className="mx-auto mt-5 max-w-[330px] text-xs font-bold text-black/40 dark:text-white/40">
            New accounts get a username and wallet automatically. Balances come from the secure server-side ledger.
          </p>
        </section>
      </div>
    </main>
  );
}
