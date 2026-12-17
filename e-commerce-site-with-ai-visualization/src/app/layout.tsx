import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-cormorant" });
const sans = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-jost" });

export const metadata: Metadata = {
  title: "Cuan Home | Luxury Lighting, Furniture & Décor with Professional Installation – Ireland",
  description:
    "Premium lighting, furniture, wall décor and accessories with professional home installation across Ireland. Visualise products in your own room with our AI room visualiser.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IE" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <CartProvider>
          <Header />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
