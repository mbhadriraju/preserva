import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Preserva — Eat it before it goes",
  description: "A small sensor for the fridge you already own. Know what to use first and waste less of what you buy.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
