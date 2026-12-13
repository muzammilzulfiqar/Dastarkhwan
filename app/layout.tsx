import type { Metadata, Viewport } from "next";
import { Playfair_Display, Nunito, Great_Vibes, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: "400", variable: "--font-urdu", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Dastarkhwan — Recipe Diary", template: "%s · Dastarkhwan" },
  description: "Your personal recipe diary. Save recipes, ingredients, steps and notes — and adjust quantities for any number of people.",
  applicationName: "Dastarkhwan",
  appleWebApp: { capable: true, title: "Dastarkhwan", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#fbb0c6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${nunito.variable} ${script.variable} ${urdu.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
