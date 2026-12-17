import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const heading = Outfit({ subsets: ["latin"], variable: "--font-heading" });

export const metadata: Metadata = {
  title: { default: "EcoCycle — Smart Waste Collection & Recycling", template: "%s | EcoCycle" },
  description:
    "Request doorstep waste pickup, track collection, pay securely online and see exactly how your waste was recycled.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="ecocycle" className={`${body.variable} ${heading.variable}`}>
      <body className="min-h-screen bg-base-100 font-sans text-base-content antialiased">
        {children}
        <Toaster position="top-right" toastOptions={{ duration: 3500, style: { borderRadius: "12px" } }} />
      </body>
    </html>
  );
}
