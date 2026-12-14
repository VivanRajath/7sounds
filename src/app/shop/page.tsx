import type { Metadata } from "next";
import ShopWorld from "@/components/shop/ShopWorld";

export const metadata: Metadata = {
  title: "Shop",
  description: "Guitars, keys, drums, studio gear and accessories at the 7 Sounds music shop, plus repairs, setups and rentals.",
};

export default function ShopPage() {
  return <ShopWorld />;
}
