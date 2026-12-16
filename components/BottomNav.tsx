"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_CSS, TABS, activeTab, iconSvg } from "@/lib/bottomnav";

// Menu bawah untuk seluruh halaman aplikasi setelah login (sama di HP dan desktop).
export default function BottomNav() {
  const active = activeTab(usePathname() || "");
  if (!active) return null;
  return (
    <>
      <style>{NAV_CSS + "body{padding-bottom:96px}"}</style>
      <nav id="csbn" aria-label="Menu utama">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} aria-current={t.label === active ? "page" : undefined}>
            <span dangerouslySetInnerHTML={{ __html: iconSvg(t.icon) }} />
            {t.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
