import { sql } from "@/lib/db";
import { getDoc as finGet, putDoc as finPut } from "@/lib/finance/store";
import { getDoc as foGet } from "@/lib/fo/store";
import { getDoc as fnbGet } from "@/lib/fnb/store";
import { applyRevenue as foRevenue } from "@/lib/fo/finance";
import { applyRevenue as fnbRevenue } from "@/lib/fnb/finance";
import { financeLicensed, type FinDoc } from "@/lib/purchasing/finance";
import { getDoc as pmsGet } from "@/lib/pms/store";
import { syncPmsFinance } from "@/lib/pms/revenue";
import { gateFrom } from "@/lib/fo/gate";

// Menyusulkan pendapatan Front Office dan F&B ke Finance (mis. setelah pergantian hari, saat tidak ada yang menyimpan data).
// Aman dijalankan berulang kali: hanya membuat atau memperbarui transaksi yang selisih. Gagal tidak boleh menghalangi halaman.
export async function catchUpFinance(tid: string, uid: string) {
  try {
    if (!(await financeLicensed(tid))) return 0;
    const hotels = await sql.query("select id::text as id, name from hotels where tenant_id=$1", [tid]);
    for (const h of hotels) { const p = await pmsGet(tid, String(h.id)).catch(() => null); if (p) await syncPmsFinance(tid, uid, String(h.name), p.data); }
    for (let i = 0; i < 3; i++) {
      const cur = await finGet(tid); if (!cur) return 0;
      const fin: FinDoc = JSON.parse(JSON.stringify(cur.data)); fin.tx ||= []; let n = 0;
      for (const h of hotels) {
        const fo = await foGet(tid, String(h.id)).catch(() => null), fb = await fnbGet(tid, String(h.id)).catch(() => null);
        if (fo && !(fo.data as { set?: { sample?: boolean } }).set?.sample) n += Math.max(0, foRevenue(fo.data as never, fin, String(h.name)));
        if (fb && !(fb.data as { set?: { sample?: boolean } }).set?.sample) n += Math.max(0, fnbRevenue(fb.data as never, fin, String(h.name), gateFrom(fo?.data as never)));
      }
      if (!n) return 0;
      if ((await finPut(tid, cur.version, fin, uid)).ok) return n;
    }
  } catch (e) { console.error("catchUpFinance", e); }
  return 0;
}
