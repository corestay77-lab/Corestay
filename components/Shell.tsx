import Link from "next/link";
import Icon3D from "@/components/Icon3D";
import css from "@/app/home.module.css";

export const jakartaDate = () =>
  new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

const TABS = [
  { label: "Beranda", href: "/", icon: "home" },
  { label: "Layanan", href: "/layanan", icon: "layanan" },
  { label: "Aktivitas", href: "/aktivitas", icon: "aktivitas" },
  { label: "Profil", href: "/profil", icon: "profil" },
] as const;

// Kerangka bersama: header, isi, dan menu bawah (sama di HP dan desktop).
export default function Shell({ hotel, active, children }: { hotel: string; active: string; children: React.ReactNode }) {
  return (
    <div className={css.page}>
      <header className={css.head}>
        <div className={css.headIn}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-icon.png" alt="CoreStay" width={44} height={44} />
          <div><h1>{hotel}</h1><small>{jakartaDate()}</small></div>
          <form method="post" action="/api/logout"><button className={css.out} aria-label="Keluar">⎋</button></form>
        </div>
      </header>
      <main className={css.main}>{children}</main>
      <nav className={css.nav} aria-label="Menu utama">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} aria-current={t.label === active ? "page" : undefined}>
            <span style={{ display: "flex", opacity: t.label === active ? 1 : 0.55 }}><Icon3D name={t.icon} size={34} /></span>
            {t.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
