import { sql } from "@/lib/db";
import { getDoc as finGet, putDoc as finPut } from "@/lib/finance/store";

// Sambungan otomatis Purchasing -> Finance:
// barang PO yang diterima di gudang langsung menjadi tagihan vendor (hutang) di Finance, per kategori biaya.
// Status bayar di Finance kembali ditampilkan di Purchasing. Tidak ada input ulang.
type Doc = { items: any[]; sups: any[]; pos: any[]; moves: any[]; fin?: { on: string; base: Record<string, number> } };
export type FinDoc = { v: number; acc: any[]; inv: any[]; bills: any[]; tx: any[]; lock: string; log: any[]; seq: { i: number; b: number; t: number } };

// Kategori barang gudang -> kategori biaya di Finance
const FIN_CAT: Record<string, string> = { Amenities: "dx-room", "Linen & Laundry": "dx-room", "Bahan Kebersihan": "dx-room", "Bahan Makanan": "dx-fb", Minuman: "dx-fb", Sparepart: "ux-pom", "ATK & Cetak": "ux-ag" };
export const blankFin = (): FinDoc => ({ v: 2, acc: [{ id: "a1", name: "Rekening operasional", open: 0, c: 1 }], inv: [], bills: [], tx: [], lock: "", log: [], seq: { i: 1, b: 1, t: 1 } });
const pad = (n: number) => String(n).padStart(4, "0");
const addDays = (d: string, n: number) => new Date(new Date(d + "T12:00:00Z").getTime() + n * 864e5).toISOString().slice(0, 10);
const termDays = (t: unknown) => { const m = /(\d+)/.exec(String(t || "")); return m ? Number(m[1]) : 0; };
export const jakartaToday = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);

// Nilai barang yang sudah diterima per (PO, kategori biaya), beserta tanggal terima terakhir.
export function receivedByKey(doc: Doc) {
  const last: Record<string, string> = {};
  for (const m of doc.moves || []) if (m.t === "in" && m.ref) last[m.ref] = !last[m.ref] || m.d > last[m.ref] ? m.d : last[m.ref];
  const out: Record<string, { po: any; cat: string; pcat: string; val: number; date: string }> = {};
  for (const po of doc.pos || []) {
    if (po.status === "Dibatalkan") continue;
    for (const l of po.lines || []) {
      const recv = Number(l.recv) || 0; if (recv <= 0) continue;
      const it = (doc.items || []).find((x) => x.id === l.item), pcat = String(it?.cat || "Lainnya"), cat = FIN_CAT[pcat] || "dx-oth", key = po.no + "|" + pcat;
      (out[key] ||= { po, cat, pcat, val: 0, date: last[po.no] || jakartaToday() }).val += recv * (Number(l.price) || 0);
    }
  }
  return out;
}

// Titik awal: penerimaan yang sudah ada saat sambungan pertama kali aktif dianggap sudah dibukukan (tidak ditagihkan ulang).
export function stampFin(doc: Doc, billAll = false) {
  const base: Record<string, number> = {};
  if (!billAll) for (const [k, v] of Object.entries(receivedByKey(doc))) base[k] = v.val;
  doc.fin = { on: jakartaToday(), base };
}

// Membuat tagihan untuk selisih nilai penerimaan yang belum ditagihkan. Mengembalikan jumlah tagihan baru.
export function applyBills(doc: Doc, fin: FinDoc, hotelName: string): number {
  let created = 0;
  for (const [key, r] of Object.entries(receivedByKey(doc))) {
    const billed = fin.bills.filter((b) => b.src?.key === key && b.hotel === hotelName).reduce((a, b) => a + (Number(b.amount) || 0), 0);
    const delta = Math.round(r.val - (doc.fin?.base?.[key] || 0) - billed);
    if (delta < 1) continue;
    const sup = (doc.sups || []).find((s) => s.id === r.po.sup);
    let date = r.date; if (fin.lock && date <= fin.lock) date = addDays(fin.lock, 1); // buku yang sudah ditutup tidak bisa ditambah
    const n = fin.seq.b++;
    fin.bills.unshift({ id: "b" + n, no: "TG-" + pad(n), vendor: sup?.name || "Supplier", hotel: hotelName, cat: r.cat, amount: delta, tax: 0, date, due: addDays(date, termDays(sup?.term)), status: "Menunggu", paidOn: "", note: "Barang diterima · " + r.po.no, src: { mod: "purchasing", po: r.po.no, pcat: r.pcat, key } });
    (fin.log ||= []).unshift({ t: new Date().toISOString(), m: `Tagihan TG-${pad(n)} otomatis dari Purchasing (${r.po.no})` });
    created++;
  }
  if (fin.log.length > 500) fin.log.length = 500;
  return created;
}

// Status bayar tiap PO, dibaca dari tagihan di Finance.
export function payMap(fin: FinDoc | null, hotelName: string) {
  const map: Record<string, { billed: number; paid: number; nos: string[]; due: string; st: string }> = {};
  let debt = 0;
  for (const b of fin?.bills || []) {
    if (b.src?.mod !== "purchasing" || b.hotel !== hotelName) continue;
    const m = (map[b.src.po] ||= { billed: 0, paid: 0, nos: [], due: "", st: "" }), a = Number(b.amount) || 0;
    m.billed += a; m.nos.push(b.no);
    if (b.status === "Lunas") m.paid += a; else { debt += a; if (!m.due || b.due < m.due) m.due = b.due; }
  }
  for (const m of Object.values(map)) m.st = m.paid >= m.billed ? "Lunas" : m.paid > 0 ? "Sebagian" : "Belum lunas";
  return { map, debt };
}

export async function financeLicensed(tid: string) {
  const r = await sql.query("select 1 from licenses l join license_modules m on m.license_id=l.id join tenants t on t.id=l.tenant_id where l.tenant_id=$1 and m.module='finance' and t.status='active' and l.status='active' and (l.expires_at is null or l.expires_at>=current_date) limit 1", [tid]);
  return r.length > 0;
}

// Sinkronkan ke Finance. Gagal tidak boleh menghalangi gudang: kesalahan dicatat dan dicoba lagi pada penyimpanan berikutnya.
export async function syncFinance(tid: string, uid: string, hotelName: string, doc: Doc): Promise<{ created: number; skipped?: string; pay: ReturnType<typeof payMap> }> {
  try {
    if (!(await financeLicensed(tid))) return { created: 0, skipped: "finance", pay: { map: {}, debt: 0 } };
    for (let i = 0; i < 4; i++) {
      const cur = await finGet(tid), fin: FinDoc = cur ? (JSON.parse(JSON.stringify(cur.data)) as FinDoc) : blankFin();
      fin.bills ||= []; if (!fin.acc?.length) fin.acc = blankFin().acc; // tanpa rekening, pendapatan FO/F&B tidak bisa dibukukan
      fin.seq ||= { i: 1, b: fin.bills.length + 1, t: 1 };
      const created = applyBills(doc, fin, hotelName);
      if (!created) return { created: 0, pay: payMap(fin, hotelName) };
      const r = await finPut(tid, cur?.version ?? 0, fin, uid);
      if (r.ok) return { created, pay: payMap(fin, hotelName) };
    }
    return { created: 0, skipped: "konflik", pay: { map: {}, debt: 0 } };
  } catch (e) { console.error("purchasing->finance", e); return { created: 0, skipped: "error", pay: { map: {}, debt: 0 } }; }
}

export async function readPay(tid: string, hotelName: string) {
  try { const cur = await finGet(tid); return payMap(cur ? (cur.data as FinDoc) : null, hotelName); } catch { return { map: {}, debt: 0 }; }
}
