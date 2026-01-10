import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SaaS Generator",
  description: "Generate single-file SaaS tools with AI",
  icons: {
    icon: "/icon.png?v=final",
    shortcut: "/icon.png?v=final",
    apple: "/icon.png?v=final",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
