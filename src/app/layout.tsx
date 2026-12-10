import type { Metadata, Viewport } from "next";
import { Doto, Geist } from "next/font/google";
import "./globals.css";

// Dwa kroje: Doto (display, kropkowa matryca) + Geist (cała reszta interfejsu).
const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin", "latin-ext"],
  axes: ["ROND"],
  display: "swap",
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Velora — pieniądze płyną inaczej",
  description:
    "Koncepcyjny landing karty Velora: płatności w czasie rzeczywistym, pełna kontrola i nagrody w standardzie.",
};

export const viewport: Viewport = {
  themeColor: "#06071a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${doto.variable} ${geist.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
