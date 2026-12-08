import type { Metadata, Viewport } from "next";
import { Lilita_One, Rubik } from "next/font/google";
import "./globals.css";

const rubik = Rubik({ subsets: ["latin"], variable: "--font-rubik" });
const lilita = Lilita_One({ subsets: ["latin"], weight: "400", variable: "--font-lilita" });

export const metadata: Metadata = {
  title: "3D Platformer",
  description: "Run, jump and reach the flag in a 3D platformer that plays in your browser.",
};

// Tints the mobile browser's toolbar to match the page.
export const viewport: Viewport = {
  themeColor: "#fcefe0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${rubik.variable} ${lilita.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-cream font-sans text-ink">{children}</body>
    </html>
  );
}
