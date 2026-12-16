import Link from "next/link";
import { redirect } from "next/navigation";
import Icon3D from "@/components/Icon3D";
import Shell from "@/components/Shell";
import { currentUser, tenantInfo } from "@/lib/data";
import css from "../home.module.css";

export const metadata = { title: "Profil · CoreStay" };

export default async function Profil() {
  const s = await currentUser(); if (!s) redirect("/login");
  const t = await tenantInfo(s.tid); if (!t) redirect("/login");
  const RL: Record<string, string> = { owner: "Owner", gm: "General Manager", staff: "Staf" };
  return (
    <Shell hotel={t.name} active="Profil">
      <div className={css.avatar}>{(s.name || "?").slice(0, 1).toUpperCase()}</div>
      <div className={css.who}><b>{s.name}</b><small>{RL[s.role]} · {t.name}</small></div>
      <div className={css.list}>
        {s.role !== "staff" && <Link href="/team" className={css.row}><Icon3D name="team" size={40} /><span><b>Kelola Tim</b><small>Buat login dan atur akses staf</small></span></Link>}
        <form method="post" action="/api/logout"><button className={`${css.row} ${css.danger}`}>Keluar</button></form>
      </div>
    </Shell>
  );
}
