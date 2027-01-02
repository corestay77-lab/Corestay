import Link from "next/link";
import { redirect } from "next/navigation";
import Icon3D, { type IconName } from "@/components/Icon3D";
import Shell from "@/components/Shell";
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
  const keys = Object.keys(MODULES).filter((k) => (mg || on.includes(k)) && !(k === "fnb" && on.includes("fo"))) /* F&B menyatu di kartu Front Office */;
  // Ringkasan asli hanya untuk Owner/GM. Jika gagal dibaca, beranda tetap tampil.
  const sum = mg ? await buildSummary(s, null, "m").catch((e) => { console.error("home summary", e); return null; }) : null;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Jakarta" }).format(new Date()));
  const greet = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";

  return (
    <Shell hotel={t.name} active="Beranda">
      {s.demo && <div className={css.empty} style={{ padding: 14, fontSize: 13 }}>Mode demo: semua data di sini hanya contoh dan dihapus otomatis dalam 24 jam. Akun pengguna tidak bisa dikelola.</div>}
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
    </Shell>
  );
}
