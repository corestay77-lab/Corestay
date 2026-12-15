import Link from "next/link";
import { redirect } from "next/navigation";
import Icon3D, { type IconName } from "@/components/Icon3D";
import { currentUser, tenantInfo, userModules } from "@/lib/data";
import { buildSummary } from "@/lib/exec/summary";
import { MODULES } from "@/lib/modules";
import css from "./home.module.css";

export default async function Home() {
  const s = await currentUser(); if (!s) redirect("/login");
  const [t, on] = await Promise.all([tenantInfo(s.tid), userModules(s.tid, s.uid, s.role)]);
  if (!t) redirect("/login");
  const mg = s.role !== "staff", RL: Record<string, string> = { owner: "Owner", gm: "General Manager", staff: "Staf" };
  // Staf hanya melihat aplikasi yang diberikan; Owner/GM juga melihat modul yang belum berlisensi (terkunci).
  const keys = Object.keys(MODULES).filter((k) => mg || on.includes(k));
  // Ringkasan asli hanya untuk Owner/GM. Jika gagal dibaca, beranda tetap tampil.
  const sum = mg ? await buildSummary(s, null, "m").catch((e) => { console.error("home summary", e); return null; }) : null;

  const now = new Date(), tz = "Asia/Jakarta";
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: tz }).format(now));
  const greet = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";
  const date = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: tz });

  return (
    <div className={css.page}>
      <div className={css.wrap}>
        <header className={css.head}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-icon.png" alt="CoreStay" width={44} height={44} />
          <div><h1>{t.name}</h1><small>{date}</small></div>
          <form method="post" action="/api/logout"><button className={css.out} aria-label="Keluar">⎋</button></form>
        </header>
        <main className={css.main}>
          <div className={css.greet}>
            <Icon3D name="home" size={52} />
            <div><b>{greet}</b><small>{s.name} ({RL[s.role]})</small></div>
          </div>
          {mg && (
            <Link href="/executive" className={css.hero}>
              <span>Dashboard Executive · tingkat hunian</span>
              <span className={css.big}>{sum?.occ != null ? `${sum.occ}%` : "—"}</span>
              <span className={css.chips}>
                {sum?.kpis.filter((k) => k.k !== "occ").slice(0, 3).map((k) => <span key={k.l}>{k.l}: {k.v}</span>)}
                <span>Lihat ringkasan</span>
              </span>
            </Link>
          )}
          <div className={css.grid}>
            {keys.map((k) => {
              const m = MODULES[k], active = on.includes(k);
              const body = <><Icon3D name={active ? (k as IconName) : "lock"} /><span><b>{m.short}</b><small>{!active ? "Belum aktif" : m.ready ? "Buka" : "Segera hadir"}</small></span></>;
              return active
                ? <Link key={k} href={m.href} className={css.card} title={m.desc}>{body}</Link>
                : <div key={k} className={`${css.card} ${css.off}`}>{body}</div>;
            })}
            {mg && <Link href="/team" className={css.card}><Icon3D name="team" /><span><b>Kelola Tim</b><small>Akses staf</small></span></Link>}
          </div>
          {!keys.length && <p>Belum ada aplikasi yang diberikan ke akun Anda. Hubungi admin hotel.</p>}
        </main>
      </div>
      <nav className={css.nav} aria-label="Menu utama">
        <Link href="/" aria-current="page"><Icon3D name="home" size={32} />Beranda</Link>
        {keys.filter((k) => on.includes(k)).slice(0, 4).map((k) => <Link key={k} href={MODULES[k].href}><Icon3D name={k as IconName} size={32} />{MODULES[k].short}</Link>)}
      </nav>
    </div>
  );
}
