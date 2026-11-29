import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PlanToPost",
  description: "Stop guessing. Start posting with a plan. Your growth plan and every post in it, written for you.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#faf7f2" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${nunito.variable} font-sans antialiased min-h-screen`}>
        <Header />
        <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-4 md:px-8">{children}</main>
      </body>
    </html>
  );
}
