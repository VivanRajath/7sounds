import { Cormorant_Garamond, Manrope } from "next/font/google";
export const brandSerif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--serif", display: "swap" });
export const brandSans = Manrope({ subsets: ["latin"], variable: "--sans", display: "swap" });
