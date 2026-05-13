import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pampero-jet.vercel.app"),
  title: "Pampero — Wordle de futbolistas argentinos",
  description:
    "Adiviná el futbolista argentino del día en 6 intentos. Un nuevo desafío cada 24 horas.",
  openGraph: {
    title: "Pampero — Wordle de futbolistas argentinos",
    description: "Adiviná el futbolista argentino del día en 6 intentos.",
    type: "website",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Pampero",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pampero",
    description: "Adiviná el futbolista argentino del día en 6 intentos.",
    images: ["/og-image.svg"],
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
