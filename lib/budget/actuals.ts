import { ACCOUNT_LINES } from "@/lib/budget/hotel-budget-final";

// Realisasi Hotel Budget dihitung otomatis dari aplikasi lain (tanpa input ulang):
// Finance (tagihan, invoice, kas, termasuk tagihan dari Purchasing) dan HRIS (gaji karyawan aktif).
type Acc = Record<string, { actual: number; ytdActual: number }>;
const CODE = new Map(ACCOUNT_LINES.map((l) => [l.label, l.code]));
const code = (label: string) => CODE.get(label) || null;

// Kategori Finance -> akun Budget
const FIN: Record<string, string | null> = {
  "rev-room": "Room Revenue", "rev-fb": "Restaurant & Bar", "rev-oth": "Miscellaneous Other Revenue",
  "dx-room": "Room Department \u2014 Other Room Expenses", "dx-fb": "F&B Cost of Sales", "dx-oth": "Other Department Cost of Sales",
  "ux-ag": "Administrative & General \u2014 Other A&G Expenses", "ux-sm": "Sales & Marketing \u2014 Other S&M Expenses", "ux-it": "Administrative & General \u2014 IT & Software",
  "ux-pom": "Engineering \u2014 Repairs & Maintenance", "ux-en": "Energy Cost \u2014 Other Utilities", mgmt: "Management Fee", fixed: "Property Insurance",
  "misc-in": "Interest Income", "misc-out": "Administrative & General \u2014 Bank & Credit Card Charges", capex: "Capital Expenditure (cash movement; outside P&L)", tax: null, xfer: null,
};
// Kategori barang gudang (tagihan dari Purchasing) -> akun Budget yang lebih rinci
const PUR: Record<string, string> = {
  Amenities: "Room Department \u2014 Guest Supplies", "Linen & Laundry": "Room Department \u2014 Laundry & Linen", "Bahan Kebersihan": "Room Department \u2014 Cleaning Supplies",
  "Bahan Makanan": "F&B Cost of Sales", Minuman: "F&B Cost of Sales", Sparepart: "Engineering \u2014 Repairs & Maintenance", "ATK & Cetak": "Administrative & General \u2014 Office Supplies", Lainnya: "Other Departments \u2014 Other Department Expenses",
};
const HR_DEPT = (d: string) => { const s = String(d || "").toLowerCase(); return /front|fo\b|resepsionis/.test(s) ? "Front Office" : /house|hk/.test(s) ? "Housekeeping" : /f&b|food|beverage|kitchen|dapur/.test(s) ? "Food & Beverage" : /engineer|teknik/.test(s) ? "Engineering" : /sales|market/.test(s) ? "Sales & Marketing" : /hrd|human|hr\b/.test(s) ? "Human Resources" : "Administrative & General"; };
const norm = (s: unknown) => String(s || "").trim().toLowerCase();

export function computeActuals(fin: any | null, emps: any[] | null, hotel: string, year: number, month: number) {
  const acc: Acc = {}, info = { bills: 0, invoices: 0, tx: 0, emps: 0 }, ym = (d: unknown) => String(d || "").slice(0, 7);
  const target = `${year}-${String(month).padStart(2, "0")}`, from = `${year}-01`;
  const add = (label: string | null | undefined, amount: number, date: unknown) => {
    const c = label ? code(label) : null; if (!c || !amount) return false;
    const m = ym(date); if (m < from || m > target) return false;
    const a = (acc[c] ||= { actual: 0, ytdActual: 0 }); a.ytdActual += amount; if (m === target) a.actual += amount; return true;
  };
  const mine = (h: unknown) => !hotel || norm(h) === norm(hotel);
  // tagihan payroll dilewati: gaji sudah diambil langsung dari HRIS (mencegah hitung ganda)
  for (const b of fin?.bills || []) if (b.src?.mod !== "hris" && mine(b.hotel) && add((b.src?.pcat && PUR[b.src.pcat]) || FIN[b.cat], Number(b.amount) || 0, b.date)) info.bills++;
  for (const i of fin?.inv || []) if (mine(i.hotel) && i.status !== "Draf" && add(FIN[i.cat], (Number(i.amount) || 0) * (1 + (Number(i.svc) || 0) / 100), i.date)) info.invoices++;
  // kas langsung (tanpa tagihan/invoice terkait) agar pembayaran tagihan tidak dihitung dua kali
  for (const t of fin?.tx || []) if (!t.ref && mine(t.hotel) && add(FIN[t.cat], Number(t.amount) || 0, t.date)) info.tx++;
  // gaji karyawan aktif (bulan berjalan; YTD = perkiraan bulan x gaji sekarang)
  for (const e of emps || []) {
    if (e.status !== "Aktif" || !mine(e.hotel)) continue;
    const d = HR_DEPT(e.dept), c1 = code(d + " \u2014 Salary & Wages"), c2 = code(d + " \u2014 Employee Benefits"); info.emps++;
    for (const [c, v] of [[c1, Number(e.basic) || 0], [c2, (Number(e.allowance) || 0) + (Number(e.medical) || 0) + (Number(e.meal) || 0)]] as [string | null, number][]) if (c && v) { const a = (acc[c] ||= { actual: 0, ytdActual: 0 }); a.actual += v; a.ytdActual += v * month; }
  }
  const out: Acc = {}; for (const [c, v] of Object.entries(acc)) out[c] = { actual: Math.round(v.actual), ytdActual: Math.round(v.ytdActual) };
  return { accounts: out, info };
}
