import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stamply — Cafe Loyalty & Automated WhatsApp Retention",
  description:
    "Every scan turns guests into regulars. Branded QR check-ins, single-use rewards, and automated birthday & 30-day win-back offers on WhatsApp.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Oswald:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans text-[#0B0F17] antialiased selection:bg-[#2F6BFF] selection:text-white">
        {children}
      </body>
    </html>
  );
}
