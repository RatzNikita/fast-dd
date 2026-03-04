import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Offline Nutrition Tracker",
  description: "Голосовой офлайн трекер питания с историей"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <header className="site-header">
          <a href="/" className="brand">
            NutriVoice
          </a>
          <nav>
            <a href="/history">История</a>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}

