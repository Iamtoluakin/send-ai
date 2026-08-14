import { ArrowLeft, Mail, Sparkles } from "lucide-react";
import Link from "next/link";
import { signIn } from "@/auth";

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

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-fog px-5 py-6 text-ink dark:bg-[#101113] dark:text-white">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] w-full max-w-[430px] flex-col">
        <Link href="/" className="grid size-11 place-items-center rounded-full bg-white shadow-sm dark:bg-white/10" aria-label="Back home">
          <ArrowLeft size={20} />
        </Link>

        <section className="flex flex-1 flex-col justify-center py-10">
          <div className="mb-8 grid size-20 place-items-center rounded-[28px] bg-black text-white dark:bg-white dark:text-black">
            <Sparkles size={34} />
          </div>
          <p className="text-sm font-semibold tracking-[0.18em] text-black/45 dark:text-white/45">SEND -AI</p>
          <h1 className="mt-3 text-5xl font-black leading-none">Send AI like money.</h1>
          <p className="mt-4 text-lg font-semibold text-black/50 dark:text-white/50">
            Sign in with email to buy, send, request, and redeem AI credits.
          </p>

          <form action={requestMagicLink} className="mt-10 grid gap-4">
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
            Accounts use Auth.js magic links. Wallet balances still come from the server-side ledger, never the frontend.
          </p>
        </section>
      </div>
    </main>
  );
}
