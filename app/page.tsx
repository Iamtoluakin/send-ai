import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { DashboardClient, type ActivityItem } from "./DashboardClient";
import LoginPage from "./login/page";

type WalletForUser = Awaited<ReturnType<typeof getWalletForUser>>;
type LedgerEntryWithRelations = WalletForUser["ledgerEntries"][number];

function displayName(user?: { username: string | null; name: string | null; email: string | null } | null) {
  if (!user) return "send -AI user";
  if (user.username) return "@" + user.username;
  return user.name ?? user.email ?? "send -AI user";
}

function describeLedgerEntry(entry: LedgerEntryWithRelations): ActivityItem {
  const amount = Math.abs(entry.deltaCredits);
  const fallbackDetail = entry.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  if (entry.type === "PURCHASE") {
    return {
      id: entry.id,
      kind: "buy",
      amount,
      title: "Purchased",
      detail: entry.paymentIntent
        ? `${entry.paymentIntent.provider === "paystack" ? "Paystack verified" : "Stripe verified"} · ${entry.paymentIntent.currency === "NGN" ? "₦" + (entry.paymentIntent.amountMinor / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "$" + entry.paymentIntent.dollars.toFixed(2)}`
        : fallbackDetail,
    };
  }

  if (entry.type === "TRANSFER_IN" || entry.type === "REQUEST_PAYMENT") {
    return {
      id: entry.id,
      kind: "in",
      amount,
      title: "From " + displayName(entry.transfer?.sender),
      detail: entry.transfer?.note || fallbackDetail,
    };
  }

  if (entry.type === "TRANSFER_OUT") {
    return {
      id: entry.id,
      kind: "out",
      amount,
      title: "To " + displayName(entry.transfer?.recipient),
      detail: entry.transfer?.note || fallbackDetail,
    };
  }

  if (entry.type === "GIFT") {
    return {
      id: entry.id,
      kind: entry.deltaCredits >= 0 ? "gift" : "out",
      amount,
      title: entry.deltaCredits >= 0 ? "Gift received" : "Gift sent",
      detail: fallbackDetail,
    };
  }

  return {
    id: entry.id,
    kind: entry.deltaCredits >= 0 ? "in" : "out",
    amount,
    title: entry.deltaCredits >= 0 ? "Credit received" : "Credit used",
    detail: fallbackDetail,
  };
}

async function getWalletForUser(userId: string) {
  return prisma.wallet.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: {
      ledgerEntries: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: {
          paymentIntent: true,
          transfer: {
            include: {
              sender: { select: { username: true, name: true, email: true } },
              recipient: { select: { username: true, name: true, email: true } },
            },
          },
        },
      },
    },
  });
}

async function signOutAction() {
  "use server";

  await signOut({ redirectTo: "/" });
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ purchase?: string }> }) {
  const session = await auth();
  const { purchase } = await searchParams;

  if (!session?.user?.id) {
    return <LoginPage />;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { username: true, email: true, name: true },
  });
  const wallet = await getWalletForUser(session.user.id);
  const username = user?.username ?? user?.email?.split("@")[0] ?? "user";
  const activity = wallet.ledgerEntries.map((entry) => describeLedgerEntry(entry));

  const stripeEnabled = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
  const paystackNgnPerUsd = Number(process.env.PAYSTACK_NGN_PER_USD);
  const paystackEnabled = Boolean(process.env.PAYSTACK_SECRET_KEY?.trim() && Number.isFinite(paystackNgnPerUsd) && paystackNgnPerUsd > 0);

  return <DashboardClient initialBalance={wallet.balanceCredits} activity={activity} username={username} signOutAction={signOutAction} stripeEnabled={stripeEnabled} paystackEnabled={paystackEnabled} paystackNgnPerUsd={paystackEnabled ? paystackNgnPerUsd : null} purchaseStatus={purchase} />;
}
