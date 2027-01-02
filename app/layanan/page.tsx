import Link from "next/link";
import { redirect } from "next/navigation";
import Icon3D, { type IconName } from "@/components/Icon3D";
import Shell from "@/components/Shell";
import { currentUser, tenantInfo, userModules } from "@/lib/data";
import { MODULES } from "@/lib/modules";
import css from "../home.module.css";

export const metadata = { title: "Layanan · CoreStay" };

export default async function Layanan() {
  const s = await currentUser(); if (!s) redirect("/login");
  const [t, on] = await Promise.all([tenantInfo(s.tid), userModules(s.tid, s.uid, s.role)]);
  if (!t) redirect("/login");
  const mg = s.role !== "staff", keys = Object.keys(MODULES).filter((k) => (mg || on.includes(k)) && !(k === "fnb" && on.includes("fo"))) /* F&B menyatu di kartu Front Office */;
  return (
    <Shell hotel={t.name} active="Layanan">
      <h2 style={{ margin: 0 }}>Layanan</h2>
      <div className={css.list}>
        {keys.map((k) => {
          const m = MODULES[k], active = on.includes(k);
          const body = <><Icon3D name={active ? (k as IconName) : "lock"} size={46} /><span><b>{m.name}</b><small>{active ? m.desc : "Belum aktif untuk hotel ini"}</small></span></>;
          return active ? <Link key={k} href={m.href} className={css.row}>{body}</Link> : <div key={k} className={`${css.row} ${css.off}`}>{body}</div>;
        })}
        {mg && <Link href="/team" className={css.row}><Icon3D name="team" size={46} /><span><b>Kelola Tim</b><small>Buat login dan atur akses staf</small></span></Link>}
      </div>
    </Shell>
  );
}
