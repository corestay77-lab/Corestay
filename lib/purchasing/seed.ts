// Data contoh Purchasing & Inventory: barang gudang, supplier, permintaan, PO, dan riwayat mutasi 8 minggu terakhir.
// Dipakai tombol "Isi data contoh" dan akun demo. Tanggal selalu dihitung dari hari ini.
type Item = { id: string; code: string; name: string; cat: string; unit: string; min: number; price: number; stock: number };
const ITEMS: [string, string, string, string, number, number, number][] = [
  // kode, nama, kategori, satuan, min, harga, pemakaian per minggu
  ["AM-001", "Sabun mandi 20 gr", "Amenities", "pcs", 600, 1100, 520], ["AM-002", "Shampoo sachet 12 ml", "Amenities", "pcs", 600, 900, 500], ["AM-003", "Sikat gigi + pasta", "Amenities", "set", 300, 2600, 240],
  ["AM-004", "Sandal kamar", "Amenities", "pasang", 200, 6500, 110], ["AM-005", "Tissue box", "Amenities", "box", 250, 7200, 200], ["AM-006", "Cotton bud + sisir", "Amenities", "set", 300, 1500, 220],
  ["LN-001", "Sprei putih king", "Linen & Laundry", "lembar", 40, 185000, 4], ["LN-002", "Handuk mandi", "Linen & Laundry", "lembar", 60, 95000, 6], ["LN-003", "Sarung bantal", "Linen & Laundry", "lembar", 80, 38000, 8],
  ["KB-001", "Cairan pembersih lantai 5 L", "Bahan Kebersihan", "jerigen", 12, 68000, 6], ["KB-002", "Pembersih kaca 500 ml", "Bahan Kebersihan", "botol", 20, 22000, 9], ["KB-003", "Disinfektan 5 L", "Bahan Kebersihan", "jerigen", 10, 125000, 4],
  ["KB-004", "Kantong sampah besar", "Bahan Kebersihan", "pak", 30, 27000, 14], ["KB-005", "Sarung tangan karet", "Bahan Kebersihan", "pasang", 40, 14000, 12],
  ["BM-001", "Beras premium", "Bahan Makanan", "kg", 150, 14500, 130], ["BM-002", "Minyak goreng", "Bahan Makanan", "liter", 80, 17500, 60], ["BM-003", "Gula pasir", "Bahan Makanan", "kg", 60, 16500, 45],
  ["BM-004", "Telur ayam", "Bahan Makanan", "kg", 80, 29000, 85], ["BM-005", "Daging ayam fillet", "Bahan Makanan", "kg", 60, 42000, 55], ["BM-006", "Tepung terigu", "Bahan Makanan", "kg", 50, 12500, 30],
  ["BM-007", "Garam dan bumbu dasar", "Bahan Makanan", "pak", 40, 9500, 20],
  ["MN-001", "Kopi bubuk premium", "Minuman", "kg", 25, 145000, 14], ["MN-002", "Teh celup", "Minuman", "box", 40, 18500, 20], ["MN-003", "Air mineral 330 ml", "Minuman", "dus", 120, 38000, 95], ["MN-004", "Susu UHT 1 L", "Minuman", "karton", 30, 21000, 22],
  ["SP-001", "Lampu LED 9 W", "Sparepart", "pcs", 60, 24000, 22], ["SP-002", "Filter AC", "Sparepart", "pcs", 20, 85000, 5], ["SP-003", "Baterai remote AAA", "Sparepart", "pak", 30, 16000, 11],
  ["SP-004", "Kran dan selang shower", "Sparepart", "set", 10, 95000, 2], ["SP-005", "Kabel listrik 2x1,5", "Sparepart", "roll", 6, 285000, 1],
  ["AT-001", "Kertas A4 80 gr", "ATK & Cetak", "rim", 25, 52000, 10], ["AT-002", "Tinta printer", "ATK & Cetak", "botol", 8, 78000, 2], ["AT-003", "Kartu kunci kamar", "ATK & Cetak", "pcs", 150, 4500, 40],
];
const SUPS: [string, string, string, string, string][] = [
  ["PT Bersih Sejahtera", "Amenities, Bahan Kebersihan", "Ibu Maya", "0812-3456-7001", "14 hari"], ["CV Linen Prima", "Linen & Laundry", "Pak Hendra", "0813-3456-7002", "30 hari"],
  ["UD Pangan Segar", "Bahan Makanan", "Pak Joko", "0821-3456-7003", "7 hari"], ["PT Kopi Nusantara", "Minuman", "Ibu Rani", "0822-3456-7004", "14 hari"],
  ["Toko Teknik Jaya", "Sparepart", "Pak Dedi", "0856-3456-7005", "COD"], ["Sinar ATK", "ATK & Cetak", "Ibu Lia", "0857-3456-7006", "14 hari"],
];
const SUP_OF: Record<string, number> = { Amenities: 0, "Bahan Kebersihan": 0, "Linen & Laundry": 1, "Bahan Makanan": 2, Minuman: 3, Sparepart: 4, "ATK & Cetak": 5 };
const DEPT_OF: Record<string, string> = { Amenities: "Housekeeping", "Linen & Laundry": "Housekeeping", "Bahan Kebersihan": "Housekeeping", "Bahan Makanan": "F&B", Minuman: "F&B", Sparepart: "Engineering", "ATK & Cetak": "HRD & Admin" };
const LOW = new Set(["AM-002", "BM-004", "KB-003", "SP-002", "MN-003", "AT-003"]); // sengaja di bawah minimum agar peringatan terlihat

export function makePurchasingSeed(hotel: string, city = "Jakarta", now = Date.now()) {
  let r = 7; const rnd = () => ((r = (r * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const day = (back: number) => new Date(now + 7 * 36e5 - back * 864e5).toISOString().slice(0, 10);
  const items: Item[] = ITEMS.map(([code, name, cat, unit, min, price], i) => ({ id: "i" + (i + 1), code, name, cat, unit, min, price, stock: 0 }));
  const sups = SUPS.map(([name, cat, pic, phone, term], i) => ({ id: "s" + (i + 1), name, cat, pic, phone, term }));
  const moves: any[] = []; let mv = 0, poSeq = 0; const pos: any[] = [], prs: any[] = [];
  const mkMove = (m: object) => moves.push({ id: "m" + ++mv, by: "gudang", ...m });
  const week = ITEMS.map((x) => x[6]);
  // saldo awal 56 hari lalu
  items.forEach((it, i) => { const open = Math.round(week[i] * 3.2 + it.min); it.stock = open; mkMove({ d: day(56), item: it.id, t: "in", q: open, ref: "Saldo awal", cost: it.price }); });
  // 8 minggu: pemakaian harian ke departemen, penerimaan PO tiap ~2 minggu per supplier
  const poLines = (si: number, back: number, mult: number) => items.filter((it) => SUP_OF[it.cat] === si).map((it) => ({ item: it.id, qty: Math.max(1, Math.round(week[+it.id.slice(1) - 1] * mult)), price: it.price, recv: 0 }));
  for (let back = 55; back >= 1; back--) {
    items.forEach((it, i) => {
      if (back % 2 !== i % 2) return;
      const f = LOW.has(it.code) ? 0.5 : 0.3; // pemakaian tiap 2 hari
      const q = Math.min(it.stock, Math.max(1, Math.round((week[i] / 3.5) * (0.7 + rnd() * 0.6) * (LOW.has(it.code) ? 1.15 : f / 0.3 * 0.82))));
      if (q > 0) { it.stock -= q; mkMove({ d: day(back), item: it.id, t: "out", q, dept: DEPT_OF[it.cat], ref: "Pemakaian harian", cost: it.price }); }
    });
    if (back % 14 === 6) for (let si = 0; si < SUPS.length; si++) {
      if ((si + back) % 3 === 0 && back > 20) continue;
      const lines = poLines(si, back, 1.6).filter((l) => !LOW.has(ITEMS[+l.item.slice(1) - 1][0]));
      if (!lines.length) continue;
      const no = "PO-" + String(++poSeq).padStart(4, "0");
      lines.forEach((l) => { const it = items[+l.item.slice(1) - 1]; it.stock += l.qty; l.recv = l.qty; mkMove({ d: day(back - 2), item: it.id, t: "in", q: l.qty, ref: no, cost: l.price }); });
      pos.push({ id: "p" + poSeq, no, date: day(back), sup: "s" + (si + 1), status: "Selesai", doneAt: day(back - 2), note: "", prId: "", by: "gm", lines });
    }
  }
  // satu penyesuaian opname
  const op = items[10]; op.stock -= 1; mkMove({ d: day(9), item: op.id, t: "adj", q: -1, ref: "Opname", note: "Botol pecah di gudang", cost: op.price });
  // pastikan item rendah memang di bawah minimum, lainnya di atas minimum
  items.forEach((it) => { if (LOW.has(it.code)) it.stock = Math.max(0, Math.round(it.min * 0.55)); else if (it.stock <= it.min) it.stock = Math.round(it.min * 1.4); });
  // koreksi mutasi terakhir agar kartu stok sejalan dengan stok akhir
  items.forEach((it) => { const sum = moves.filter((m) => m.item === it.id).reduce((a, m) => a + (m.t === "out" ? -m.q : m.q), 0); if (sum !== it.stock) mkMove({ d: day(0), item: it.id, t: "adj", q: it.stock - sum, ref: "Opname", note: "Penyesuaian hasil hitung fisik", cost: it.price }); });
  // PO berjalan: sebagian diterima, dikirim, dan draft
  const part = poLines(2, 0, 1.4), partNo = "PO-" + String(++poSeq).padStart(4, "0");
  part.forEach((l, i) => { if (i < 3) { const it = items[+l.item.slice(1) - 1]; l.recv = Math.round(l.qty / 2); it.stock += l.recv; mkMove({ d: day(1), item: it.id, t: "in", q: l.recv, ref: partNo, cost: l.price }); } });
  pos.push({ id: "p" + poSeq, no: partNo, date: day(4), sup: "s3", status: "Sebagian", note: "Sisa dikirim besok pagi", prId: "", by: "gm", lines: part });
  const sent = poLines(0, 0, 1.5), sentNo = "PO-" + String(++poSeq).padStart(4, "0");
  pos.push({ id: "p" + poSeq, no: sentNo, date: day(2), sup: "s1", status: "Dikirim", note: "Kirim ke gudang utama", prId: "", by: "gm", lines: sent });
  const draftNo = "PO-" + String(++poSeq).padStart(4, "0");
  const dl = ["SP-001", "SP-002", "SP-003"].map((c) => { const it = items.find((x) => x.code === c)!; return { item: it.id, qty: Math.round(it.min * 1.5), price: it.price, recv: 0 }; });
  pos.push({ id: "p" + poSeq, no: draftNo, date: day(0), sup: "s5", status: "Draft", note: "Dari permintaan Engineering", prId: "r4", by: "gm", lines: dl });
  const L = (c: string, q: number) => ({ item: items.find((x) => x.code === c)!.id, qty: q });
  prs.push(
    { id: "r1", no: "PR-0001", date: day(21), dept: "Housekeeping", by: "sari.hk", status: "Dipesan", note: "Stok amenities menipis", po: "PO-0001", lines: [L("AM-001", 1000), L("AM-005", 300)] },
    { id: "r2", no: "PR-0002", date: day(12), dept: "F&B", by: "lina", status: "Disetujui", note: "Acara gala dinner akhir pekan", lines: [L("BM-004", 120), L("BM-005", 80), L("BM-003", 40)] },
    { id: "r3", no: "PR-0003", date: day(3), dept: "Housekeeping", by: "sari.hk", status: "Diajukan", note: "Cairan pembersih dan disinfektan", lines: [L("KB-003", 20), L("AM-002", 900)] },
    { id: "r4", no: "PR-0004", date: day(2), dept: "Engineering", by: "budi.eng", status: "Dipesan", note: "Perawatan AC lantai 2", po: draftNo, lines: [L("SP-001", 90), L("SP-002", 30), L("SP-003", 45)] },
    { id: "r5", no: "PR-0005", date: day(1), dept: "HRD & Admin", by: "rina", status: "Diajukan", note: "Cadangan kartu kunci", lines: [L("AT-003", 300)] },
    { id: "r6", no: "PR-0006", date: day(30), dept: "Front Office", by: "andi", status: "Ditolak", note: "Pesanan souvenir", decNote: "Belum masuk anggaran bulan ini", lines: [L("AM-004", 200)] },
  );
  moves.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.id < b.id ? -1 : 1)).forEach((m, i) => (m.id = "m" + (i + 1)));
  return { v: 1, set: { hotel: { n: hotel, c: city } }, items, sups, prs, pos, moves, seq: { pr: prs.length, po: poSeq, mv: moves.length } };
}
