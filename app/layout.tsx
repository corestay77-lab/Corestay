import type { Metadata, Viewport } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = { title: "CoreStay", icons: { icon: "/logo-icon.png", apple: "/logo-icon.png" }, description: "Platform operasional dan manajemen hotel." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b1740" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>{children}<BottomNav /></body></html>;
}
