import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "send -ai",
  description: "Send AI like money.",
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
