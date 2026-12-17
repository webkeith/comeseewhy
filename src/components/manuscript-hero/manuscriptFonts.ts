import localFont from "next/font/local";

export const cormorant = localFont({
  src: [
    { path: "../../fonts/cormorant-garamond-latin-wght-normal.woff2", style: "normal", weight: "300 700" },
    { path: "../../fonts/cormorant-garamond-latin-wght-italic.woff2", style: "italic", weight: "300 700" },
  ],
  variable: "--font-manuscript-serif",
  display: "swap",
  fallback: ["Georgia", "serif"],
});
