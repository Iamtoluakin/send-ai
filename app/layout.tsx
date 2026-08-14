import type { Metadata } from "next";
import "./globals.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.sendaicredits.com";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "send -ai",
    template: "%s · send -ai",
  },
  description: "Send sAI like money. Buy one universal sAI balance, send it to people, and use it across supported AI ecosystems.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "send -ai",
    description: "Send sAI like money. One sAI balance. Buy it. Send it. Use it.",
    url: "/",
    siteName: "send -ai",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "send -ai green paper plane logo with Send sAI like money tagline",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "send -ai",
    description: "Send sAI like money. One sAI balance. Buy it. Send it. Use it.",
    images: ["/twitter-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
