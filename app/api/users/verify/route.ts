import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { aiProviders } from "@/lib/providers";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function authProviderLabel(provider: string) {
  if (provider === "google") return "Google";
  if (provider === "nodemailer") return "Email link";
  return provider;
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    recipientEmail?: string;
    providerKey?: string;
  } | null;
  const email = normalizeEmail(body?.recipientEmail ?? "");

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      image: true,
      accounts: { select: { provider: true } },
    },
  });
  const provider = body?.providerKey ? aiProviders.find((item) => item.key === body.providerKey) : null;

  if (!user?.email) {
    return NextResponse.json({
      found: false,
      isSelf: false,
      message: "No send -AI account found for this email yet.",
      authProviders: [],
      provider: provider
        ? {
            key: provider.key,
            name: provider.name,
            availability: provider.availability,
            enabled: provider.enabled,
            productSummary: provider.productSummary,
          }
        : undefined,
    });
  }

  const authProviders = Array.from(new Set(user.accounts.map((account) => authProviderLabel(account.provider))));
  const isSelf = user.id === session.user.id;

  return NextResponse.json({
    found: true,
    isSelf,
    message: isSelf
      ? "This is your own send -AI account. Choose another recipient."
      : "Email verified as a send -AI user.",
    recipient: {
      name: user.name,
      username: user.username,
      email: user.email,
      image: user.image,
    },
    authProviders,
    provider: provider
      ? {
          key: provider.key,
          name: provider.name,
          availability: provider.availability,
          enabled: provider.enabled,
          productSummary: provider.productSummary,
        }
      : undefined,
  });
}
