import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { QueryClientProvider } from "@/components/providers/QueryClientProvider";
import { CartProvider } from "@/components/providers/CartProvider";
import { WishlistProvider } from "@/components/providers/WishlistProvider";
import { PageViewTracker } from "@/components/providers/PageViewTracker";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/Toaster";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Luxe Tress | Premium Wigs & Hair Extensions",
    template: "%s | Luxe Tress",
  },
  description:
    "Discover premium quality wigs and hair extensions at Luxe Tress. Elevate your style with our curated collection of lace front wigs, full lace wigs, and more.",
  keywords: [
    "wigs",
    "hair extensions",
    "lace front wig",
    "human hair wig",
    "premium wigs",
    "Luxe Tress",
  ],
  authors: [{ name: "Luxe Tress" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://luxetress.com",
    siteName: "Luxe Tress",
    title: "Luxe Tress | Premium Wigs & Hair Extensions",
    description:
      "Discover premium quality wigs and hair extensions at Luxe Tress.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Luxe Tress | Premium Wigs & Hair Extensions",
    description:
      "Discover premium quality wigs and hair extensions at Luxe Tress.",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-[hsl(var(--background))] antialiased">
        <QueryClientProvider>
          <CartProvider>
            <WishlistProvider>
              <PageViewTracker />
              <Header />
              <main>{children}</main>
              <Footer />
              <Toaster />
            </WishlistProvider>
          </CartProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
