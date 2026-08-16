import nodemailer from "nodemailer";
import { CREDIT_SYMBOL, formatCredits } from "@/lib/credits";

function hasSmtpConfig() {
  return Boolean(
    process.env.EMAIL_SERVER_HOST &&
      process.env.EMAIL_SERVER_USER &&
      process.env.EMAIL_SERVER_PASSWORD &&
      process.env.EMAIL_FROM,
  );
}

export async function sendClaimEmail(input: {
  to: string;
  claimUrl: string;
  amountCredits: number;
  providerName: string;
  senderName: string;
}) {
  if (!hasSmtpConfig()) {
    return { sent: false, reason: "SMTP is not configured." };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST,
    port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
    auth: {
      user: process.env.EMAIL_SERVER_USER,
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: input.to,
    subject: `${input.senderName} sent you ${formatCredits(input.amountCredits)} ${CREDIT_SYMBOL}`,
    text: [
      `${input.senderName} sent you ${formatCredits(input.amountCredits)} ${CREDIT_SYMBOL} for ${input.providerName}.`,
      "",
      "Claim it here:",
      input.claimUrl,
      "",
      "By claiming, you authorize send -AI to attempt provider-compliant fulfillment on your behalf.",
    ].join("\n"),
  });

  return { sent: true };
}

export async function sendPaymentRequestEmail(input: {
  to: string;
  requestUrl: string;
  amountCredits: number;
  requesterName: string;
  note?: string | null;
}) {
  if (!hasSmtpConfig()) {
    return { sent: false, reason: "SMTP is not configured." };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST,
    port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
    auth: {
      user: process.env.EMAIL_SERVER_USER,
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: input.to,
    subject: `${input.requesterName} requested ${formatCredits(input.amountCredits)} ${CREDIT_SYMBOL}`,
    text: [
      `${input.requesterName} requested ${formatCredits(input.amountCredits)} ${CREDIT_SYMBOL}.`,
      input.note ? `Note: ${input.note}` : "",
      "",
      "Review the request here:",
      input.requestUrl,
    ].filter(Boolean).join("\n"),
  });

  return { sent: true };
}
