import type { Metadata } from "next";
import "./globals.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.sendaicredits.com";

const shareTitle = "Send AI credits like cash";
const shareDescription = "Buy one universal AI balance, send credits to friends and family, and use them across supported AI tools.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "send -ai",
    template: "%s · send -ai",
  },
  description: shareDescription,
  applicationName: "send -ai",
  icons: {
    icon: "/icon",
    shortcut: "/icon",
    apple: "/icon",
  },
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    url: "/login",
    siteName: "send -ai",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "send -ai preview showing a green paper plane and AI credits sent like cash",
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
