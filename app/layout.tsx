import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL ?? "https://seia-of-the-day.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: {
    default: "Seia of the day",
    template: "%s | Seia of the day",
  },
  description: "Today's Seia",
  applicationName: "Seia of the day",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
