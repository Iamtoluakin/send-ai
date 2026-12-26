import Link from "next/link";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { LogoMark } from "@/components/LogoMark";

const errorMessages: Record<string, string> = {
  Configuration:
    "The sign-in service could not complete your request. Please try again shortly. If this keeps happening, the app administrator should check the account database connection and sign-in provider settings.",
  AccessDenied:
    "This sign-in was not allowed. Check that you used an account permitted by the identity provider.",
  Verification:
    "This sign-in link is invalid or has expired. Request a fresh link and open it on the same device.",
  OAuthSignin:
    "Google could not start sign-in. Check the OAuth client credentials and the authorized callback URL.",
  OAuthCallback:
    "Google could not finish sign-in. Check that the callback URL and OAuth client settings match this app.",
};

export default async function LoginErrorPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const message = errorMessages[params?.error ?? ""] ??
    "Sign-in could not be completed. Return to login and try again.";

  return (
    <main className="min-h-screen bg-fog px-5 py-5 text-ink dark:bg-[#101113] dark:text-white">
      <div className="mx-auto flex min-h-[calc(100vh-40px)] w-full max-w-[430px] flex-col">
        <Link href="/login" className="grid size-11 place-items-center rounded-full bg-white shadow-sm dark:bg-white/10" aria-label="Back to login">
          <ArrowLeft size={20} />
        </Link>
        <section className="flex flex-1 flex-col items-center justify-center text-center">
          <LogoMark size="lg" />
          <div className="mt-8 grid size-16 place-items-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">
            <CircleAlert size={30} />
          </div>
          <h1 className="mt-5 text-3xl font-black">Couldn’t sign you in</h1>
          <p className="mt-3 max-w-[350px] text-base font-semibold leading-relaxed text-black/55 dark:text-white/55">
            {message}
          </p>
          <Link href="/login" className="mt-8 flex h-14 w-full items-center justify-center rounded-full bg-mint text-base font-black text-black">
            Back to login
          </Link>
        </section>
      </div>
    </main>
  );
}
