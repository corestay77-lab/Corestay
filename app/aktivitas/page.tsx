import { redirect } from "next/navigation";
import Icon3D from "@/components/Icon3D";
import Shell from "@/components/Shell";
import { listActivity } from "@/lib/activity";
import { currentUser, tenantInfo } from "@/lib/data";
import css from "../home.module.css";

export const metadata = { title: "Aktivitas · CoreStay" };
export const dynamic = "force-dynamic";

const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "Baru saja";
  if (m < 60) return `${m} menit lalu`;
  if (m < 1440) return `${Math.floor(m / 60)} jam lalu`;
  return new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
};

export default async function Aktivitas() {
  const s = await currentUser(); if (!s) redirect("/login");
  const t = await tenantInfo(s.tid); if (!t) redirect("/login");
  const items = await listActivity(s.tid, s.uid, s.role !== "staff").catch((e) => { console.error("aktivitas", e); return null; });
  return (
    <Shell hotel={t.name}>
      <h2 style={{ margin: 0 }}>Aktivitas</h2>
      {items === null && <div className={css.empty}>Aktivitas belum bisa dimuat. Coba lagi sebentar.</div>}
      {items?.length === 0 && <div className={css.empty}>Belum ada aktivitas.</div>}
      {!!items?.length && (
        <div className={css.list}>
          {items.map((a, i) => (
            <div key={i} className={css.row}>
              <Icon3D name={a.icon === "team" ? "team" : a.icon === "lock" ? "lock" : a.icon === "profil" ? "profil" : (a.icon as "ops" | "crm" | "finance")} size={42} />
              <span><b>{a.title}</b><small>{a.sub} · {ago(a.at)}</small></span>
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
}
