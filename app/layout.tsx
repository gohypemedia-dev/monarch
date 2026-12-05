import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Manrope, Cormorant_Garamond, Antonio, Bebas_Neue } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollToTop from "@/components/ScrollToTop";
import { CartProvider } from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";
import Preloader from "@/components/Preloader";

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const antonio = Antonio({
  variable: "--font-antonio",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Monarch Flavor™ | The Regal Taste of Bharat — Premium Indian Spices",
  description:
    "Monarch Flavor™ premium Indian spices in glass jars, refill pouches and boxes, for customers, retailers, wholesalers and exporters. Regal Heritage and Organic collections. FSSAI Registered.",
  keywords: [
    "Monarch Flavor",
    "Indian spices",
    "organic spices",
    "turmeric powder",
    "red chilli powder",
    "garam masala",
    "whole spices",
    "spice wholesaler India",
    "spice exporter India",
    "private label spices",
  ],
  applicationName: "Monarch Flavor",
  icons: {
    icon: [
      { url: "/favicon.png?v=3", type: "image/png" },
      { url: "/favicon.ico?v=3" },
    ],
    shortcut: "/favicon.ico?v=3",
    apple: "/favicon.png?v=3",
  },
};

export const viewport: Viewport = {
  themeColor: "#3d0a17",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${cormorant.variable} ${antonio.variable} ${bebasNeue.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/favicon.png?v=3" type="image/png" sizes="64x64" />
        <link rel="icon" href="/favicon.ico?v=3" sizes="any" />
        <link rel="shortcut icon" href="/favicon.ico?v=3" />
        <link rel="apple-touch-icon" href="/favicon.png?v=3" />
      </head>
      <body
        className="min-h-screen bg-[#f8f5f0] text-[#192a20] antialiased selection:bg-[#740707] selection:text-white font-sans"
        suppressHydrationWarning
      >
        <Preloader />
        <Suspense fallback={null}>
          <ScrollToTop />
          <SmoothScroll />
        </Suspense>
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
