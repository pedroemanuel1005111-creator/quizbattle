import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuizBattle — Cultura Digital & Saúde Digital",
  description: "Quiz multiplayer interativo sobre Cultura Digital e Saúde Digital. Jogue com amigos em tempo real!",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#06010f] text-white antialiased">{children}</body>
    </html>
  );
}