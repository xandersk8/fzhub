import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FZHub | Forza Telemetry Hub",
  description: "The ultimate competitive platform for Forza Motorsport and Horizon players. Register your lap times, track your progress, and climb the global rankings.",
  manifest: "/manifest.json",
  themeColor: "#f02d34",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "FZHub",
  },
};

import { Toaster } from 'react-hot-toast';
import Navbar from "@/components/Navbar";
import { LanguageProvider } from '@/components/LanguageContext';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <LanguageProvider>
          <Toaster position="bottom-right" toastOptions={{ style: { background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)' } }} />
          <Navbar />
          <main style={{ marginTop: '0px' }}>
            {children}
          </main>
        </LanguageProvider>
      </body>
    </html>
  );
}
