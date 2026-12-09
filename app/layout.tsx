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
import { siteDescription as description, siteName, siteTitle, siteUrl } from "@/lib/site";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: `%s · ${siteName}`,
  },
  description,
  applicationName: siteName,
  keywords: [
    "comprimir vídeo",
    "compressor de vídeo",
    "reduzir tamanho de vídeo",
    "diminuir vídeo",
    "comprimir mp4",
    "converter vídeo",
  ],
  robots: { index: true, follow: true },
  // Search Console "HTML tag" verification. Unneeded if the property was
  // verified via DNS; set GOOGLE_SITE_VERIFICATION to the content="" value.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  openGraph: {
    type: "website",
    siteName,
    locale: "pt_BR",
    title: siteTitle,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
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
