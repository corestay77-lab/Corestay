// Data contoh F&B & Kitchen: menu beserta resep (terhubung ke bahan baku di Purchasing), penjualan 30 hari, waste, dan acara banquet.
// Bahan baku dicari lewat kode barang gudang contoh; bahan yang tidak ditemukan dilewati.
type PItem = { id: string; code: string };
// [kode, nama, kategori, outlet, harga, bahan lain di luar gudang (Rp/porsi), [[kode barang gudang, jumlah/porsi], ...]]
const MENUS: [string, string, string, string, number, number, [string, number][]][] = [
  ["RS-01", "Nasi Goreng Spesial", "Makanan", "Restoran", 55000, 7000, [["BM-001", 0.18], ["BM-002", 0.03], ["BM-004", 0.06], ["BM-005", 0.08], ["BM-007", 0.02]]],
  ["RS-02", "Ayam Goreng Kremes", "Makanan", "Restoran", 62000, 6500, [["BM-005", 0.2], ["BM-006", 0.04], ["BM-002", 0.06], ["BM-007", 0.02]]],
  ["RS-03", "Mie Goreng Ayam", "Makanan", "Restoran", 52000, 6500, [["BM-006", 0.1], ["BM-004", 0.06], ["BM-005", 0.07], ["BM-002", 0.03]]],
  ["RS-04", "Soto Ayam", "Makanan", "Restoran", 48000, 5500, [["BM-005", 0.12], ["BM-001", 0.1], ["BM-007", 0.03]]],
  ["RS-05", "Omelette Keju", "Makanan", "Restoran", 38000, 9000, [["BM-004", 0.12], ["BM-002", 0.02], ["BM-007", 0.01]]],
  ["RS-06", "Pancake Madu", "Makanan", "Restoran", 42000, 6000, [["BM-006", 0.12], ["BM-004", 0.05], ["BM-003", 0.03], ["MN-004", 0.008]]],
  ["RS-07", "Nasi Putih", "Makanan", "Restoran", 12000, 1500, [["BM-001", 0.15]]],
  ["BR-01", "Kopi Hitam", "Minuman", "Bar", 28000, 1500, [["MN-001", 0.015], ["BM-003", 0.01]]],
  ["BR-02", "Cappuccino", "Minuman", "Bar", 38000, 2500, [["MN-001", 0.018], ["MN-004", 0.012], ["BM-003", 0.01]]],
  ["BR-03", "Teh Manis", "Minuman", "Bar", 22000, 1000, [["MN-002", 0.01], ["BM-003", 0.015]]],
  ["BR-04", "Air Mineral 330 ml", "Minuman", "Bar", 15000, 0, [["MN-003", 0.0417]]],
  ["RM-01", "Nasi Goreng Spesial (Room Service)", "Makanan", "Room Service", 65000, 8500, [["BM-001", 0.18], ["BM-002", 0.03], ["BM-004", 0.06], ["BM-005", 0.08], ["BM-007", 0.02]]],
  ["RM-02", "Ayam Goreng Kremes (Room Service)", "Makanan", "Room Service", 72000, 8000, [["BM-005", 0.2], ["BM-006", 0.04], ["BM-002", 0.06], ["BM-007", 0.02]]],
  ["RM-03", "Soto Ayam (Room Service)", "Makanan", "Room Service", 58000, 7000, [["BM-005", 0.12], ["BM-001", 0.1], ["BM-007", 0.03]]],
  ["BQ-01", "Paket Buffet Lunch (per orang)", "Makanan", "Banquet", 185000, 38000, [["BM-001", 0.15], ["BM-005", 0.12], ["BM-004", 0.04], ["BM-002", 0.04], ["BM-003", 0.02]]],
  ["BQ-02", "Paket Coffee Break (per orang)", "Minuman", "Banquet", 75000, 12000, [["MN-001", 0.01], ["MN-004", 0.02], ["BM-006", 0.05], ["BM-003", 0.02]]],
];

export function makeFnbSeed(hotel: string, city: string, pur: { items: PItem[] }, now = Date.now(), sample = false) {
  const pid = new Map(pur.items.map((i) => [i.code, i.id]));
  if (!MENUS.some((m) => m[6].some(([c]) => pid.has(c)))) return null; // gudang belum punya bahan contoh
  let r = 11; const rnd = () => ((r = (r * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const day = (back: number) => new Date(now + 7 * 36e5 - back * 864e5).toISOString().slice(0, 10);
  const menus = MENUS.map(([code, name, cat, outlet, price, extra, ing], i) => ({ id: "m" + (i + 1), code, name, cat, outlet, price, extra, ing: ing.filter(([c]) => pid.has(c)).map(([c, q]) => ({ pid: pid.get(c)!, qty: q })) }));
  const by = (o: string) => menus.filter((m) => m.outlet === o);
  const base: Record<string, number> = { Restoran: 22, "Room Service": 6, Bar: 30 };
  const sales: any[] = []; let n = 0;
  for (let back = 29; back >= 0; back--) {
    const dow = new Date(day(back) + "T12:00:00Z").getUTCDay(), f = dow === 5 || dow === 6 || dow === 0 ? 1.35 : 0.9;
    for (const outlet of ["Restoran", "Room Service", "Bar"]) {
      const lines = by(outlet).map((m) => ({ menu: m.id, qty: Math.max(0, Math.round(base[outlet] * f * (0.4 + rnd() * 1.1) * (m.price > 60000 ? 0.7 : 1))) })).filter((l) => l.qty > 0);
      sales.push({ id: "s" + ++n, date: day(back), outlet, lines, by: "kasir", note: "", ap: 1 });
    }
  }
  const W = (back: number, code: string, qty: number, reason: string) => ({ id: "w" + back + code, date: day(back), pid: pid.get(code), qty, reason, by: "chef", ap: 1 });
  const waste = [W(2, "BM-005", 1.2, "Basi"), W(5, "BM-004", 2, "Rusak"), W(9, "MN-004", 0.2, "Basi"), W(12, "BM-002", 1, "Kesalahan produksi"), W(16, "BM-005", 0.8, "Sisa produksi"), W(21, "BM-001", 3, "Rusak")].filter((w) => w.pid);
  const buf = menus.find((m) => m.code === "BQ-01")!, cb = menus.find((m) => m.code === "BQ-02")!;
  const E = (id: string, name: string, back: number, pax: number, pricePax: number, status: string) => ({ id, name, date: day(back), outlet: "Banquet", pax, pricePax, lines: [{ menu: buf.id, qty: 1 }, { menu: cb.id, qty: 1 }], status, ap: status === "Selesai" ? 1 : 0 });
  const events = [E("e1", "Gala Dinner PT Maju Jaya", 18, 80, 260000, "Selesai"), E("e2", "Rapat Tahunan Bank Daerah", 9, 60, 245000, "Selesai"), E("e3", "Seminar Kesehatan RS Harapan", -3, 120, 235000, "Rencana"), E("e4", "Pernikahan Dewi & Andi", -10, 200, 285000, "Rencana")];
  return { v: 1, set: { hotel: { n: hotel, c: city }, fcTarget: 32, sample }, outlets: ["Restoran", "Room Service", "Bar", "Banquet"], menus, sales, waste, events, sq: [], seq: { m: menus.length, s: n, e: 4, w: 0 } };
}
