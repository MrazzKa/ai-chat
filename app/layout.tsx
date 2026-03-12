import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Чат — Голосовой ассистент",
  description: "Веб-приложение для общения с ИИ с поддержкой голосового ввода",
  keywords: ["AI", "чат", "голосовой ввод", "ассистент", "ИИ"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased bg-gradient-main min-h-screen">
        {children}
      </body>
    </html>
  );
}
