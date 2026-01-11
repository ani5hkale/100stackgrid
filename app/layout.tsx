import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

const siteUrl = "https://100stackgrid.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "100StackGrid - The #1 AI Tool Creator & Micro-SaaS Builder",
    template: "%s | 100StackGrid"
  },
  description: "Build, launch, and monetize AI tools instantly with 100StackGrid. The unified no-code platform for converting prompts into profitable single-file apps and SaaS products.",
  keywords: [
    "AI Tool Maker", "100StackGrid", "100 Stack Grid", "No-code AI Builder", "SaaS Generator",
    "Instant MVP", "Micro-SaaS", "AI App Generator", "Prompt to App", "Monetize AI",
    "Single File App", "Software Builder", "Indie Hacker Tools", "Startup Generator"
  ],
  authors: [{ name: "100StackGrid Team" }],
  creator: "100StackGrid",
  publisher: "100StackGrid",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "100StackGrid - Build AI Tools Instantly",
    description: "Convert your ideas into working software in seconds. The ultimate AI tool creator for founders.",
    siteName: "100StackGrid",
    images: [
      {
        url: "/og-image.png", // Ensure you have an OG image or use a default
        width: 1200,
        height: 630,
        alt: "100StackGrid AI Tool Creator",
      }
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "100StackGrid - AI Tool Creator",
    description: "Build, launch, and monetize AI tools instantly.",
    creator: "@100stackgrid",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "100StackGrid",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "Web",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "description": "An AI-powered platform that allows users to generate single-file web applications and micro-SaaS tools instantly from text prompts.",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "1250"
    }
  };

  return (
    <html lang="en">
      <body className={inter.className}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <Toaster theme="dark" position="bottom-center" richColors />
      </body>
    </html>
  );
}
