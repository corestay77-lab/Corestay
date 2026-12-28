import { getDoc as finGet, putDoc as finPut } from "@/lib/finance/store";
import { financeLicensed, blankFin, type FinDoc } from "@/lib/purchasing/finance";

// F&B -> Finance: penjualan harian per outlet dan acara banquet yang selesai otomatis menjadi pemasukan kas (kategori Pendapatan F&B).
// Dihitung ulang dari data F&B setiap simpan, jadi koreksi dan hapus penjualan ikut memperbarui Finance. Tidak ada input ulang.
type Doc = { menus: any[]; sales: any[]; events: any[] };
type Gate = { today: string; closed: Set<string> } | null;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

export function revenueByKey(doc: Doc, gate: Gate = null) {
  const price = new Map((doc.menus || []).map((m) => [m.id, Number(m.price) || 0])), out: Record<string, { date: string; outlet: string; amount: number }> = {};
  const add = (date: string, outlet: string, amt: number) => { if (!(amt > 0)) return; if (gate && !(date < gate.today || (date === gate.today && gate.closed.has(date)))) return; const k = date + "|" + outlet; (out[k] ||= { date, outlet, amount: 0 }).amount += amt; };
  for (const s of doc.sales || []) add(String(s.date), String(s.outlet), (s.lines || []).reduce((a: number, l: any) => a + (Number(l.qty) || 0) * (price.get(l.menu) || 0), 0));
  for (const e of doc.events || []) if (e.status === "Selesai") add(String(e.date), "Banquet", (Number(e.pax) || 0) * (Number(e.pricePax) || 0));
  return out;
}

// Mengembalikan jumlah transaksi yang dibuat atau diubah; -1 bila Finance belum punya rekening kas.
export function applyRevenue(doc: Doc, fin: FinDoc, hotelName: string, gate: Gate = null): number {
  const acc = fin.acc?.[0]?.id; if (!acc) return -1;
  const want = revenueByKey(doc, gate); let n = 0;
  for (const [k, r] of Object.entries(want)) {
    if (fin.lock && r.date <= fin.lock) continue; // buku yang sudah ditutup tidak diubah
    const id = "fx" + r.date.replace(/-/g, "") + "-" + slug(r.outlet), cur = fin.tx.find((t: any) => t.src?.mod === "fnb" && t.src.key === k && t.hotel === hotelName);
    const amount = Math.round(r.amount);
    if (cur) { if (cur.amount !== amount) { cur.amount = amount; n++; } }
    else { fin.tx.unshift({ id, date: r.date, acc, type: "in", amount, hotel: hotelName, cat: "rev-fb", note: "Penjualan F&B \u2014 " + r.outlet, rec: false, src: { mod: "fnb", key: k } }); n++; }
  }
  // penjualan yang dihapus: pemasukan otomatisnya dihapus juga
  const before = fin.tx.length;
  fin.tx = fin.tx.filter((t: any) => !(t.src?.mod === "fnb" && t.hotel === hotelName && !want[t.src.key] && !(fin.lock && t.date <= fin.lock)));
  n += before - fin.tx.length;
  if (n > 0) (fin.log ||= []).unshift({ t: new Date().toISOString(), m: `Pendapatan F&B otomatis diperbarui dari aplikasi F&B (${n} transaksi)` });
  return n;
}

export async function syncFnbFinance(tid: string, uid: string, hotelName: string, doc: Doc, gate: Gate = null): Promise<{ changed: number; skipped?: string }> {
  try {
    if ((doc as { set?: { sample?: boolean } }).set?.sample) return { changed: 0, skipped: "contoh" }; // data contoh tidak masuk Finance asli
    if (!(await financeLicensed(tid))) return { changed: 0, skipped: "finance" };
    for (let i = 0; i < 4; i++) {
      const cur = await finGet(tid); if (!cur) return { changed: 0, skipped: "rekening" };
      const fin: FinDoc = JSON.parse(JSON.stringify(cur.data)); fin.tx ||= [];
      const n = applyRevenue(doc, fin, hotelName, gate);
      if (n < 0) return { changed: 0, skipped: "rekening" };
      if (n === 0) return { changed: 0 };
      if ((await finPut(tid, cur.version, fin, uid)).ok) return { changed: n };
    }
    return { changed: 0, skipped: "konflik" };
  } catch (e) { console.error("fnb->finance", e); return { changed: 0, skipped: "error" }; }
}
void blankFin;
