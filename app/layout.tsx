import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Roboto } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollToTop from "@/components/ScrollToTop";
import { CartProvider } from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";
import Preloader from "@/components/Preloader";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  style: ["normal", "italic"],
  variable: "--font-roboto",
});

// Fonts are set in app/globals.css (@theme: --font-heading, --font-sans).

export const metadata: Metadata = {
  title: "Monarch Flavor™ | The Regal Taste of Bharat — Premium Indian Spices",
  description:
    "Monarch Flavor™ premium Indian spices in glass jars, refill pouches and boxes, delivered to your kitchen. Regal Heritage and Organic collections. FSSAI Registered.",
  keywords: [
    "Monarch Flavor",
    "Indian spices",
    "organic spices",
    "turmeric powder",
    "red chilli powder",
    "garam masala",
    "whole spices",
    "buy spices online India",
    "spices in glass jars",
    "spice refill pouches",
  ],
  applicationName: "Monarch Flavor",
  icons: {
    icon: [
      { url: "/favicon.png?v=4", type: "image/png" },
      { url: "/favicon.ico?v=4" },
    ],
    shortcut: "/favicon.ico?v=4",
    apple: "/favicon.png?v=4",
  },
};

export const viewport: Viewport = {
  themeColor: "#812b44",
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
      className={roboto.variable}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/favicon.png?v=4" type="image/png" sizes="64x64" />
        <link rel="icon" href="/favicon.ico?v=4" sizes="any" />
        <link rel="shortcut icon" href="/favicon.ico?v=4" />
        <link rel="apple-touch-icon" href="/favicon.png?v=4" />
      </head>
      <body
        className="min-h-screen bg-[#f8f5f0] text-[#192a20] antialiased selection:bg-[#812b44] selection:text-white font-sans"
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
