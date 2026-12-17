import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout | Cuan Home" };

export default function CheckoutPage() {
  return <CheckoutClient stripeEnabled={!!process.env.STRIPE_SECRET_KEY} />;
}
