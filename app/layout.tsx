import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { EB_Garamond, Mona_Sans } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollToTop from "@/components/ScrollToTop";
import { CartProvider } from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";

const monaSans = Mona_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-mona-sans",
});

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-eb-garamond",
});

// Fonts are set in app/globals.css (@theme: --font-heading, --font-sans).

export const metadata: Metadata = {
  title: "Monarch Flavor™ | The Regal Taste of Bharat — Premium Indian Spices",
  description:
    "Monarch Flavor™ premium Indian spices in jars, refill pouches and boxes, delivered to your kitchen. Regal Heritage and Organic collections. FSSAI Licence No. 13326009000402.",
  keywords: [
    "Monarch Flavor",
    "Indian spices",
    "organic spices",
    "turmeric powder",
    "red chilli powder",
    "garam masala",
    "whole spices",
    "buy spices online India",
    "spices in jars",
    "spice refill pouches",
  ],
  applicationName: "Monarch Flavor",
  icons: {
    icon: [
      { url: "/favicon.png?v=5", type: "image/png" },
      { url: "/favicon.ico?v=5" },
    ],
    shortcut: "/favicon.ico?v=5",
    apple: "/favicon.png?v=5",
  },
};

export const viewport: Viewport = {
  themeColor: "#902d50",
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
      className={`${monaSans.variable} ${ebGaramond.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/favicon.png?v=5" type="image/png" sizes="64x64" />
        <link rel="icon" href="/favicon.ico?v=5" sizes="any" />
        <link rel="shortcut icon" href="/favicon.ico?v=5" />
        <link rel="apple-touch-icon" href="/favicon.png?v=5" />
      </head>
      <body
        className="min-h-screen bg-[#f8f5f0] text-[#192a20] antialiased selection:bg-[#902d50] selection:text-white font-sans"
        suppressHydrationWarning
      >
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
