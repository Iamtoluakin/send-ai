import { MailCheck } from "lucide-react";
import Link from "next/link";

export default function CheckEmailPage() {
  return (
    <main className="min-h-screen bg-fog px-5 py-6 text-ink dark:bg-[#101113] dark:text-white">
      <section className="mx-auto flex min-h-[calc(100vh-48px)] w-full max-w-[430px] flex-col justify-center text-center">
        <div className="mx-auto grid size-20 place-items-center rounded-full bg-mint text-black">
          <MailCheck size={36} />
        </div>
        <h1 className="mt-6 text-4xl font-black">Check your email</h1>
        <p className="mt-3 text-lg font-semibold text-black/50 dark:text-white/50">
          We sent a secure magic link. Open it on this device to finish signing in to send -AI.
        </p>
        <Link href="/login" className="mt-8 flex h-14 items-center justify-center rounded-full bg-white font-black dark:bg-white/10">
          Use another email
        </Link>
      </section>
    </main>
  );
}
