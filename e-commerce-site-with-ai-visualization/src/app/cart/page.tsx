import type { Metadata } from "next";
import { CartClient } from "@/components/CartClient";

export const metadata: Metadata = { title: "Basket | Cuan Home" };

export default function CartPage() {
  return <CartClient />;
}
