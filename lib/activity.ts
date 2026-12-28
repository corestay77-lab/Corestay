import { sql } from "./db";

export type Activity = { at: string; icon: "profil" | "team" | "ops" | "crm" | "finance" | "purchasing" | "fnb" | "fo" | "lock"; title: string; sub: string };

const ROLE: Record<string, string> = { owner: "Owner", gm: "GM", staff: "Staf" };
const APP: Record<string, string> = { ops: "Operasional", crm: "Sales CRM", finance: "Finance", purchasing: "Purchasing & Inventory", fnb: "F&B & Kitchen", fo: "Front Office & Reservasi" };

function describe(action: string, d: Record<string, unknown>, actor: string | null, target: string | null): Omit<Activity, "at"> {
  const who = actor || "Seseorang";
  if (action === "login") return { icon: "profil", title: `${who} masuk`, sub: "Login berhasil" };
  if (action === "user.create") return { icon: "team", title: `Akun ${String(d.username ?? "baru")} dibuat`, sub: `${ROLE[String(d.role)] ?? "Staf"} · oleh ${who}` };
  if (action.startsWith("user.")) {
    const t = target ? ` untuk ${target}` : "";
    const m: Record<string, string> = { toggle: "Status akun diubah", reset: "Password direset", modules: "Akses aplikasi diubah", hotel: "Hotel staf diubah" };
    return { icon: "team", title: (m[action.slice(5)] ?? "Akun diubah") + t, sub: `Oleh ${who}` };
  }
  if (action === "purchasing.bill") return { icon: "finance", title: `${Number(d.n) || 1} tagihan supplier dibuat otomatis`, sub: "Dari penerimaan barang di Purchasing" };
  if (action === "fnb.revenue") return { icon: "finance", title: "Pendapatan F&B tercatat otomatis di Finance", sub: "Dari penjualan dan acara banquet" };
  if (action === "fo.revenue") return { icon: "finance", title: "Pendapatan kamar tercatat otomatis di Finance", sub: "Dari reservasi dan folio tamu" };
  const init = action.match(/^(ops|crm|finance|purchasing|fnb|fo)\.init$/);
  if (init) return { icon: init[1] as "ops" | "crm" | "finance" | "purchasing" | "fnb" | "fo", title: `${APP[init[1]]} mulai dipakai`, sub: `Oleh ${who}` };
  if (action === "admin.license") return { icon: "lock", title: "Lisensi diperbarui", sub: "Oleh admin CoreStay" };
  if (action === "admin.status") return { icon: "lock", title: `Status akun hotel: ${String(d.status ?? "")}`, sub: "Oleh admin CoreStay" };
  if (action === "admin.hotel") return { icon: "lock", title: `Hotel ditambahkan: ${String(d.name ?? "")}`, sub: "Oleh admin CoreStay" };
  if (action === "admin.reset") return { icon: "lock", title: "Password direset oleh admin", sub: "Oleh admin CoreStay" };
  if (action === "admin.owner") return { icon: "lock", title: `Akun Owner ${String(d.username ?? "")} diatur`, sub: "Oleh admin CoreStay" };
  return { icon: "profil", title: action, sub: `Oleh ${who}` };
}

// Owner/GM melihat semua aktivitas hotelnya; staf hanya aktivitasnya sendiri.
export async function listActivity(tid: string, uid: string, all: boolean): Promise<Activity[]> {
  const rows = await sql.query(
    `select a.at, a.action, a.detail, u.username as actor, t.username as target
       from audit_log a
       left join users u on u.id = a.user_id
       left join users t on t.id::text = a.detail->>'id'
      where a.tenant_id = $1 and a.action <> 'superadmin.login' ${all ? "" : "and a.user_id = $2"}
      order by a.at desc limit 50`,
    all ? [tid] : [tid, uid],
  );
  return rows.map((r) => ({ at: new Date(r.at as string).toISOString(), ...describe(String(r.action), (r.detail ?? {}) as Record<string, unknown>, r.actor as string | null, r.target as string | null) }));
}
