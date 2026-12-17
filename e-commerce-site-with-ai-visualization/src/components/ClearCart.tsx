"use client";

import { useEffect } from "react";
import { useCart } from "./CartProvider";

export function ClearCart() {
  const { clear, ready, lines } = useCart();
  useEffect(() => {
    if (ready && lines.length > 0) clear();
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
