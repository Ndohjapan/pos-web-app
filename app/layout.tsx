import type { Metadata } from "next";
import { Inter } from "next/font/google";
import NavWrapper from "@/components/NavWrapper";
import { ToastProvider } from '@/app/providers/ToastProviders';
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "POS Web App",
  description: "Point of Sale Web Application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <NavWrapper />
        <main className="pt-16">
          {" "}
          {/* Add padding-top to account for fixed navbar */}
          {children}
        </main>
        <ToastProvider />
      </body>
    </html>
  );
}
