import { getDoc as finGet, putDoc as finPut } from "@/lib/finance/store";
import { financeLicensed, type FinDoc } from "@/lib/purchasing/finance";
import { addDays, closedDates, jkt, recognizedNights, type FoDoc } from "@/lib/fo/calc";

// Front Office -> Finance: pendapatan kamar per malam (night audit otomatis) dan biaya tambahan tamu (laundry, minibar, dll.)
// otomatis menjadi pemasukan di Finance. Dihitung ulang dari data reservasi tiap simpan; koreksi ikut memperbarui Finance.
// Biaya "F&B" di folio tidak dihitung lagi (pendapatannya sudah masuk dari aplikasi F&B).
export function revenueByKey(doc: FoDoc, today = jkt()) {
  const out: Record<string, { date: string; kind: "room" | "oth"; amount: number }> = {}, closed = closedDates(doc);
  const add = (date: string, kind: "room" | "oth", amt: number) => { if (!(amt > 0)) return; const k = kind + "|" + date; (out[k] ||= { date, kind, amount: 0 }).amount += amt; };
  for (const r of doc.res || []) {
    for (const d of recognizedNights(r, today, closed)) add(d, "room", Number(r.rate) || 0);
    if (r.status === "In House" || r.status === "Checked Out") for (const c of r.charges || []) if (c.cat !== "F&B" && (c.d < today || (c.d === today && closed.has(today)))) add(c.d, "oth", Number(c.amt) || 0);
  }
  return out;
}

export function applyRevenue(doc: FoDoc, fin: FinDoc, hotelName: string, today = jkt()): number {
  const acc = fin.acc?.[0]?.id; if (!acc) return -1;
  const want = revenueByKey(doc, today); let n = 0;
  for (const [k, r] of Object.entries(want)) {
    if (fin.lock && r.date <= fin.lock) continue;
    const cur = fin.tx.find((t: any) => t.src?.mod === "fo" && t.src.key === k && t.hotel === hotelName), amount = Math.round(r.amount);
    if (cur) { if (cur.amount !== amount) { cur.amount = amount; n++; } }
    else { fin.tx.unshift({ id: (r.kind === "room" ? "fr" : "fo") + r.date.replace(/-/g, ""), date: r.date, acc, type: "in", amount, hotel: hotelName, cat: r.kind === "room" ? "rev-room" : "rev-oth", note: r.kind === "room" ? "Pendapatan kamar " + r.date : "Pendapatan lain Front Office " + r.date, rec: false, src: { mod: "fo", key: k } }); n++; }
  }
  const before = fin.tx.length;
  fin.tx = fin.tx.filter((t: any) => !(t.src?.mod === "fo" && t.hotel === hotelName && !want[t.src.key] && !(fin.lock && t.date <= fin.lock)));
  n += before - fin.tx.length;
  if (n > 0) (fin.log ||= []).unshift({ t: new Date().toISOString(), m: `Pendapatan kamar otomatis diperbarui dari Front Office (${n} transaksi)` });
  return n;
}

export async function syncFoFinance(tid: string, uid: string, hotelName: string, doc: FoDoc): Promise<{ changed: number; skipped?: string }> {
  try {
    if (doc.set?.sample) return { changed: 0, skipped: "contoh" }; // data contoh tidak boleh masuk Finance asli
    if (!(await financeLicensed(tid))) return { changed: 0, skipped: "finance" };
    for (let i = 0; i < 4; i++) {
      const cur = await finGet(tid); if (!cur) return { changed: 0, skipped: "rekening" };
      const fin: FinDoc = JSON.parse(JSON.stringify(cur.data)); fin.tx ||= [];
      const n = applyRevenue(doc, fin, hotelName);
      if (n < 0) return { changed: 0, skipped: "rekening" };
      if (n === 0) return { changed: 0 };
      if ((await finPut(tid, cur.version, fin, uid)).ok) return { changed: n };
    }
    return { changed: 0, skipped: "konflik" };
  } catch (e) { console.error("fo->finance", e); return { changed: 0, skipped: "error" }; }
}
void addDays;
