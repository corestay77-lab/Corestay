import { redirect } from "next/navigation";
import Icon3D from "@/components/Icon3D";
import Shell from "@/components/Shell";
import { listActivity, type Activity } from "@/lib/activity";
import { currentUser, tenantInfo } from "@/lib/data";
import css from "../home.module.css";

export const metadata = { title: "Aktivitas · CoreStay" };
export const dynamic = "force-dynamic";

const TZ = "Asia/Jakarta";
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { timeZone: TZ, ...o });
const bulan = fmt({ month: "long", year: "numeric" });
const tanggal = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const jam = fmt({ hour: "2-digit", minute: "2-digit" });

// Data sudah urut dari yang terbaru, jadi urutan kelompok ikut terjaga.
function group(items: Activity[]) {
  const months = new Map<string, Map<string, Activity[]>>();
  for (const a of items) {
    const d = new Date(a.at), m = bulan.format(d), day = tanggal.format(d);
    const days = months.get(m) ?? new Map<string, Activity[]>();
    days.set(day, [...(days.get(day) ?? []), a]);
    months.set(m, days);
  }
  return [...months].map(([month, days]) => ({ month, days: [...days], total: [...days.values()].reduce((n, x) => n + x.length, 0) }));
}

export default async function Aktivitas() {
  const s = await currentUser(); if (!s) redirect("/login");
  const t = await tenantInfo(s.tid); if (!t) redirect("/login");
  const items = await listActivity(s.tid, s.uid, s.role !== "staff").catch((e) => { console.error("aktivitas", e); return null; });
  const today = tanggal.format(new Date()), yesterday = tanggal.format(new Date(Date.now() - 86400000));
  return (
    <Shell hotel={t.name}>
      <h2 style={{ margin: 0 }}>Aktivitas</h2>
      {items === null && <div className={css.empty}>Aktivitas belum bisa dimuat. Coba lagi sebentar.</div>}
      {items?.length === 0 && <div className={css.empty}>Belum ada aktivitas.</div>}
      {!!items?.length && group(items).map((g, i) => (
        <details key={g.month} open={i === 0}>
          <summary style={{ cursor: "pointer", fontWeight: 700, padding: "12px 2px", borderBottom: "1px solid var(--cs-line)" }}>
            {g.month} <span style={{ color: "var(--cs-mu)", fontWeight: 400 }}>· {g.total} aktivitas</span>
          </summary>
          {g.days.map(([day, list]) => (
            <section key={day}>
              <h3 style={{ margin: "14px 0 8px", fontSize: 13, color: "var(--cs-gd)" }}>
                {day === today ? "Hari ini · " : day === yesterday ? "Kemarin · " : ""}{day}
              </h3>
              <div className={css.list}>
                {list.map((a, j) => (
                  <div key={j} className={css.row}>
                    <Icon3D name={a.icon} size={42} />
                    <span><b>{a.title}</b><small>{a.sub} · {jam.format(new Date(a.at))} WIB</small></span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </details>
      ))}
    </Shell>
  );
}
