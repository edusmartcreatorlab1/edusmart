import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://edusmart-digital.vercel.app"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Edusmart Creator",
  description:
    "Belajar mengenal produk digital, worksheet, media edukasi, dan tools AI bersama Edusmart Creator.",
  openGraph: {
    title: "Edusmart Creator",
    description:
      "Belajar mengenal produk digital, worksheet, media edukasi, dan tools AI bersama Edusmart Creator.",
    url: SITE_URL,
    siteName: "Edusmart Creator",
    images: ["/icon.png"],
    type: "website",
  },
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${poppins.variable} antialiased`}>{children}</body>
    </html>
  );
}
