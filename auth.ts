import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Nodemailer from "next-auth/providers/nodemailer";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

function emailBase(email?: string | null) {
  return (email?.split("@")[0] ?? "user")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 18) || "user";
}

async function createUniqueUsername(email?: string | null) {
  const base = emailBase(email);

  for (let index = 0; index < 25; index += 1) {
    const username = index === 0 ? base : `${base}${index + 1}`;
    const existing = await prisma.user.findUnique({ where: { username } });

    if (!existing) {
      return username;
    }
  }

  return `${base}${Date.now().toString(36).slice(-5)}`;
}

async function ensureUserWallet(userId: string, email?: string | null) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { username: true },
  });

  if (user && !user.username) {
    await prisma.user.update({
      where: { id: userId },
      data: { username: await createUniqueUsername(email) },
    });
  }

  await prisma.wallet.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "database" },
  pages: {
    signIn: "/login",
    verifyRequest: "/login/check-email",
  },
  providers: [
    Google,
    Nodemailer({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM,
    }),
  ],
  events: {
    async createUser({ user }) {
      if (user.id) {
        await ensureUserWallet(user.id, user.email);
      }
    },
    async signIn({ user }) {
      if (user.id) {
        await ensureUserWallet(user.id, user.email);
      }
    },
  },
});
