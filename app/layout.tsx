import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { Header } from "@/components/header";
import { MotionProvider } from "@/components/motion-provider";
import { Entrance } from "@/components/motion/entrance";
import { Suspense } from "react";
import { HeaderSkeleton } from "@/components/headerSkeleton";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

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
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased font-sans",
        bricolage.variable,
        jakarta.variable,
        jetbrains.variable
      )}
    >
      <body className="flex min-h-dvh flex-col md:h-dvh">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <MotionProvider>
            <Toaster />
            <div className="relative z-0 flex flex-1 flex-col bg-app-radial md:min-h-0">
              <Entrance>
                <Suspense fallback={<HeaderSkeleton />}>
                  <Header />
                </Suspense>
              </Entrance>
              {children}
            </div>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
