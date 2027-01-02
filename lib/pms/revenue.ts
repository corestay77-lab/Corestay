// PMS -> Finance: pendapatan bersih (tanpa service & pajak) per tanggal, hanya baris yang sudah Night Audit.
import { getDoc as finGet, putDoc as finPut } from "@/lib/finance/store";
import { blankFin, financeLicensed, type FinDoc } from "@/lib/purchasing/finance";
import { fromPms } from "@/lib/fo/revenue";

const CAT = (code: string) => (code === "41101" ? "rev-room" : code.startsWith("412") ? "rev-fb" : "rev-oth");
export async function syncPmsFinance(tid: string, uid: string, hotel: string, doc: any) {
  try {
    if (!(await financeLicensed(tid))) return;
    const want: Record<string, number> = {};
    for (const r of fromPms({ ...doc, bill: (doc.bill || []).filter((b: any) => b.jr) }, "9999-12-31").rows) { const k = r.date + "|" + CAT(r.code); want[k] = (want[k] || 0) + r.amt; }
    for (let i = 0; i < 4; i++) {
      const cur = await finGet(tid), fin: FinDoc = cur ? JSON.parse(JSON.stringify(cur.data)) : blankFin();
      fin.tx ||= []; if (!fin.acc?.length) fin.acc = blankFin().acc;
      let n = 0;
      for (const [key, amount] of Object.entries(want)) {
        const [date, cat] = key.split("|"); if (fin.lock && date <= fin.lock) continue;
        const t = fin.tx.find((x: any) => x.src?.mod === "pms" && x.src.key === key && x.hotel === hotel);
        if (t) { if (t.amount !== amount) { t.amount = amount; n++; } }
        else { fin.tx.unshift({ id: "pm" + date.replace(/-/g, "") + cat, date, acc: fin.acc[0].id, type: "in", amount, hotel, cat, note: "Pendapatan PMS " + date, rec: false, src: { mod: "pms", key } }); n++; }
      }
      if (!n) return;
      if ((await finPut(tid, cur?.version ?? 0, fin, uid)).ok) return;
    }
  } catch (e) { console.error("pms->finance", e); }
}
