import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { Header, HeaderFallback } from "@/components/header";
import { MotionProvider } from "@/components/motion-provider";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

const description =
  "Converta, comprima, recorte e redimensione seus vídeos em um só lugar. Dê outra forma aos seus vídeos.";

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Proteu — Dê outra forma aos seus vídeos",
    template: "%s · Proteu",
  },
  description,
  applicationName: "Proteu",
  openGraph: {
    type: "website",
    siteName: "Proteu",
    locale: "pt_BR",
    title: "Proteu — Dê outra forma aos seus vídeos",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Proteu — Dê outra forma aos seus vídeos",
    description,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e0d" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={cn(geistSans.variable, geistMono.variable)}
    >
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <MotionProvider>
            <Toaster />
            <Suspense fallback={<HeaderFallback />}>
              <Header />
            </Suspense>
            {children}
            <SiteFooter />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
