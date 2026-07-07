import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import Navbar from "../components/navbar";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import Footer from "../components/footer";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: "Rust History",
  description: "Search players, view their stats, and track history.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className={`${geist.variable} antialiased flex min-h-screen flex-col`}>
        <Navbar />
        <div className="flex flex-1 flex-col">{children}</div>
        <Toaster />
        <Footer />
      </body>
    </html>
  );
}