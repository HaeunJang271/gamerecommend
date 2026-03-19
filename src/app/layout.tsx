import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR } from "next/font/google";
import { ServiceWorkerCleanup } from "@/components/ServiceWorkerCleanup";
import "./globals.css";

const noto = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Swipe to Find",
  description:
    "당신의 취향, 스와이프로 찾다.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "Swipe to Find" },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={noto.variable}>
      <body className={`${noto.className} antialiased min-h-dvh`}>
        <ServiceWorkerCleanup />
        {children}
      </body>
    </html>
  );
}
