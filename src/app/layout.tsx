import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Launch Video Studio — Antigravity-Native Open-Source Product Video Engine",
  description:
    "Give Antigravity any GitHub repository or website URL + orientation/language direction to deterministically produce broadcast-grade Remotion launch films.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
