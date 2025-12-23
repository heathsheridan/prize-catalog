import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Prize Catalogue PoC - People's Postcode Lottery",
  description: "Interactive proof-of-concept for centralized Prize Catalogue",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}


