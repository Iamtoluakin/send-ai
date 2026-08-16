import type { Metadata } from "next";
import "./globals.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.sendaicredits.com";
const previewImageUrl = new URL("/opengraph-image", appUrl).toString();
const twitterImageUrl = new URL("/twitter-image", appUrl).toString();

const shareTitle = "send -AI | Send AI credits like money";
const shareDescription = "Buy one universal AI credit balance, send it in seconds, and turn it into access for supported AI tools.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "send -AI",
    template: "%s · send -AI",
  },
  description: shareDescription,
  applicationName: "send -AI",
  icons: {
    icon: "/icon",
    shortcut: "/icon",
    apple: "/icon",
  },
  appleWebApp: {
    title: "send -AI",
    capable: true,
    statusBarStyle: "black-translucent",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    url: "/",
    siteName: "send -AI",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: previewImageUrl,
        secureUrl: previewImageUrl,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "send -AI preview showing AI credits sent like money",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [twitterImageUrl],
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
