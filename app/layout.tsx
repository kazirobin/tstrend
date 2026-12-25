import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const sansFont = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://tstrendcollection.com"),
  applicationName: "TS Trend Collection",
  title: {
    default: "TS Trend Collection — Modern Womenswear in Warm Neutrals",
    template: "%s | TS Trend Collection",
  },
  description:
    "TS Trend Collection makes modern womenswear in warm neutrals: satin dresses, soft knits, tailored layers, and easy pieces for every day.",
  openGraph: {
    type: "website",
    siteName: "TS Trend Collection",
    url: "https://tstrendcollection.com",
    title: "TS Trend Collection — Modern Womenswear in Warm Neutrals",
    description:
      "TS Trend Collection makes modern womenswear in warm neutrals: satin dresses, soft knits, tailored layers, and easy pieces for every day.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${displayFont.variable} ${sansFont.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
