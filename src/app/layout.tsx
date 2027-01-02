import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { BusinessDeskProvider } from "@/context/BusinessDeskStore";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://businessconsult.refinery.sbs"),
  title: "Business Desk | By The Refinery Transformation",
  description:
    "Track your business work, daily check-ins, escalation flags, sales health, orders, expenses, and team responsibilities — built for any industry.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F8FA] text-[#141726]">
        <BusinessDeskProvider>{children}</BusinessDeskProvider>
      </body>
    </html>
  );
}
