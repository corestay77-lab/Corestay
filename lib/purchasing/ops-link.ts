import { randomBytes } from "node:crypto";
import { sql } from "@/lib/db";
import { getDoc, putDoc, type H } from "@/lib/purchasing/store";

// Sambungan Operasional <-> Purchasing: SATU sumber stok. Stok barang Housekeeping dan Engineering adalah stok gudang.
// Pemakaian di Operasional (work order, barang keluar/masuk) tercatat sebagai mutasi di Purchasing, dan sebaliknya.
type P = { id: string; code: string; name: string; cat: string; unit: string; min: number; price: number; stock: number; opsId?: string };
type Doc = { items: P[]; sups: any[]; prs: any[]; pos: any[]; moves: any[]; seq: { pr: number; po: number; mv: number }; seen?: string[]; set?: any; [k: string]: any };
export type OpsEvent = { id: string; k: "mv" | "new" | "edit"; pid?: string; oid?: string; type?: "in" | "out"; q?: number; ref?: string; dept?: string; d?: "HK" | "ENG"; c?: string; n?: string; u?: string; stock?: number; min?: number; cost?: number; soft?: boolean };

// Kategori gudang yang dipakai Operasional -> departemen dan kategori di Operasional
export const OPS_OF: Record<string, { d: "HK" | "ENG"; c: string }> = { Amenities: { d: "HK", c: "Amenities" }, "Linen & Laundry": { d: "HK", c: "Linen" }, "Bahan Kebersihan": { d: "HK", c: "Chemicals" }, Sparepart: { d: "ENG", c: "Spare Part" } };
const PUR_OF = (d: string, c: string) => (d === "ENG" ? "Sparepart" : c === "Linen" ? "Linen & Laundry" : c === "Chemicals" ? "Bahan Kebersihan" : "Amenities");
const norm = (s: unknown) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
const rid = () => randomBytes(5).toString("hex");
const today = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
const num = (x: unknown) => Number(x) || 0;

// Bahan baku untuk F&B: barang gudang kategori makanan dan minuman.
export const FNB_CATS = ["Bahan Makanan", "Minuman"];
export const fnbView = (doc: Doc) => (doc.items || []).filter((i) => FNB_CATS.includes(i.cat)).map((i) => ({ pid: i.id, n: i.name, u: i.unit, stock: i.stock, min: i.min, cost: i.price, c: i.cat }));
export const blankPur = (h: H): Doc => ({ v: 1, set: { hotel: { n: h.name, c: h.city || "" } }, items: [], sups: [], prs: [], pos: [], moves: [], seq: { pr: 0, po: 0, mv: 0 } });
export const opsView = (doc: Doc) => (doc.items || []).filter((i) => OPS_OF[i.cat]).map((i) => ({ pid: i.id, n: i.name, u: i.unit, stock: i.stock, min: i.min, cost: i.price, d: OPS_OF[i.cat].d, c: OPS_OF[i.cat].c }));

function addMove(doc: Doc, o: { item: string; t: "in" | "out" | "adj"; q: number; ref: string; dept?: string; cost: number; by?: string }) {
  doc.moves.push({ id: "m" + rid(), d: today(), by: o.by || "operasional", ...o });
}

export async function licensedModule(tid: string, mod: string) {
  const r = await sql.query("select 1 from licenses l join license_modules m on m.license_id=l.id join tenants t on t.id=l.tenant_id where l.tenant_id=$1 and m.module=$2 and t.status='active' and l.status='active' and (l.expires_at is null or l.expires_at>=current_date) limit 1", [tid, mod]);
  return r.length > 0;
}

// Barang Operasional yang belum ada di gudang dibuat di gudang (stok awal = stok Operasional); yang sudah ada dicocokkan lewat nama.
// Hasilnya: peta id-Operasional -> id-gudang. Idempotent (pakai opsId), jadi tidak membuat barang ganda.
export function migrate(pur: Doc, opsInv: any[]): { map: Record<string, string>; changed: boolean } {
  const map: Record<string, string> = {}; let changed = false;
  for (const o of opsInv || []) {
    if (!o?.id || !o?.n) continue;
    let m = pur.items.find((i) => i.opsId === o.id) || pur.items.find((i) => norm(i.name) === norm(o.n) && OPS_OF[i.cat]?.d === o.d);
    if (!m) {
      m = { id: "i" + rid(), code: "OP-" + String(pur.items.length + 1).padStart(3, "0"), name: String(o.n), cat: PUR_OF(o.d, o.c), unit: String(o.u || "pcs"), min: num(o.min), price: num(o.cost), stock: Math.max(0, num(o.stock)), opsId: o.id };
      pur.items.push(m); changed = true;
      if (m.stock > 0) addMove(pur, { item: m.id, t: "in", q: m.stock, ref: "Saldo awal (dari Operasional)", cost: m.price });
    } else if (m.opsId !== o.id) { m.opsId = o.id; changed = true; }
    map[o.id] = m.id;
  }
  return { map, changed };
}

// Terapkan kejadian dari Operasional ke gudang. Tiap kejadian punya id unik, jadi aman dikirim ulang (tidak dihitung dua kali).
export function applyEvents(pur: Doc, events: OpsEvent[], by: string) {
  const done: string[] = [], rejected: { id: string; msg: string }[] = [], map: Record<string, string> = {}; let changed = false;
  const seen = (pur.seen ||= []);
  for (const e of events) {
    if (seen.includes(e.id)) { done.push(e.id); continue; }
    const find = () => pur.items.find((i) => i.id === e.pid) || pur.items.find((i) => e.oid && i.opsId === e.oid);
    if (e.k === "new") {
      const ex = pur.items.find((i) => i.opsId === e.oid);
      const it = ex || { id: "i" + rid(), code: "OP-" + String(pur.items.length + 1).padStart(3, "0"), name: String(e.n || "Barang"), cat: PUR_OF(String(e.d), String(e.c)), unit: String(e.u || "pcs"), min: num(e.min), price: num(e.cost), stock: 0, opsId: e.oid };
      if (!ex) { pur.items.push(it); const s0 = Math.max(0, num(e.stock)); if (s0 > 0) { it.stock = s0; addMove(pur, { item: it.id, t: "in", q: s0, ref: "Saldo awal (dari Operasional)", cost: it.price, by }); } }
      if (e.oid) map[e.oid] = it.id;
    } else if (e.k === "edit") {
      const it = find(); if (!it) { rejected.push({ id: e.id, msg: "Barang tidak ditemukan di gudang." }); } else { if (e.n) it.name = String(e.n); it.min = num(e.min); it.price = num(e.cost); if (e.u) it.unit = String(e.u); }
    } else if (e.k === "mv") {
      const it = find(), q = num(e.q);
      if (!it) rejected.push({ id: e.id, msg: "Barang tidak ditemukan di gudang." });
      else if (!(q > 0) || (e.type !== "in" && e.type !== "out")) rejected.push({ id: e.id, msg: "Jumlah tidak valid." });
      else if (e.type === "out" && it.stock < q && !e.soft) rejected.push({ id: e.id, msg: `Stok gudang ${it.name} tidak cukup (sisa ${it.stock}). Stok disesuaikan.` });
      else {
        // pemakaian "lunak" (mis. penjualan F&B): tidak membuat stok negatif; selisihnya dicatat di keterangan
        const take = e.type === "out" && e.soft ? Math.min(q, it.stock) : q;
        if (take > 0) { it.stock += e.type === "in" ? take : -take; addMove(pur, { item: it.id, t: e.type, q: take, ref: (e.ref || "Operasional") + (take < q ? ` (kurang ${Math.round((q - take) * 100) / 100})` : ""), dept: e.dept, cost: it.price, by }); }
      }
    }
    seen.push(e.id); done.push(e.id); changed = true;
  }
  if (seen.length > 2000) seen.splice(0, seen.length - 2000);
  return { done, rejected, map, changed };
}

// Baca-ubah-simpan dokumen gudang dengan percobaan ulang jika ada penulis lain pada saat bersamaan.
export async function withPurchasing<T>(tid: string, uid: string, hotel: H, fn: (doc: Doc) => { changed: boolean; value: T }): Promise<{ value: T; doc: Doc } | null> {
  for (let i = 0; i < 4; i++) {
    const cur = await getDoc(tid, hotel.id), doc: Doc = cur ? (JSON.parse(JSON.stringify(cur.data)) as Doc) : blankPur(hotel);
    const r = fn(doc);
    if (!r.changed) return { value: r.value, doc };
    if ((await putDoc(tid, hotel.id, cur?.version ?? 0, doc, uid)).ok) return { value: r.value, doc };
  }
  return null;
}
