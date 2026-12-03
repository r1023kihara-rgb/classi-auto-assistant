import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Classi Auto Assistant | 課題確認・AI解答・提出自動化",
  description:
    "Classi の未提出課題スキャンから Gemini AI による解答作成、確認・提出までを一貫してサポートする学習支援 Web アプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-screen flex flex-col antialiased">{children}</body>
    </html>
  );
}
