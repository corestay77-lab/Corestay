// Laporan Revenue Hotel: seluruh pendapatan (kamar, F&B, other income) dengan akun dan urutan yang sama dengan Hotel Budget.
import { ACCOUNT_LINES } from "@/lib/budget/hotel-budget-final";

const add = (a: string, n: number) => new Date(new Date(a + "T00:00:00Z").getTime() + n * 864e5).toISOString().slice(0, 10);
const N = (v: unknown) => Number(v) || 0;
const CHG: Record<string, string> = { Laundry: "41303", Minibar: "41209", Spa: "41304", Parkir: "41308", Telepon: "41305", "Business Center": "41301", Transportasi: "41302", "Sport & Recreation": "41306", "Sewa Ruang": "41307", Lainnya: "41308" };
const OUTLET: Record<string, string> = { Restoran: "41201", Bar: "41202", "Room Service": "41208", Banquet: "41207" };
export const GROUPS: [string, string, string][] = [["roomRevenue", "ROOMS", "TOTAL ROOM REVENUE"], ["fbRevenue", "FOOD & BEVERAGE", "TOTAL F & B REVENUE"], ["otherRevenue", "MINOR OPERATING DEPARTMENT", "TOTAL MOD"]];

export type Row = { date: string; code: string; amt: number };
export type Sale = { date: string; outlet: string; food: number; bev: number; tx: number };

export function collect(fo: any, fnb: any, today: string) {
  const rows: Row[] = [], sales: Sale[] = [], nights: { date: string; res: string; amt: number }[] = [];
  for (const r of fo?.res || []) {
    if ((r.status !== "In House" && r.status !== "Checked Out") || r.pms) continue;
    const end = r.co > r.ci ? r.co : add(r.ci, 1);
    for (let d = r.ci; d < end && d <= today; d = add(d, 1)) { nights.push({ date: d, res: r.id, amt: N(r.rate) }); rows.push({ date: d, code: "41101", amt: N(r.rate) }); }
    for (const c of r.charges || []) {
      if (c.cat === "F&B" && fnb) continue; // sudah tercatat di penjualan outlet
      rows.push({ date: c.d, code: c.cat === "F&B" ? "41209" : CHG[c.cat] || "41308", amt: N(c.amt) });
    }
  }
  const menu = new Map<string, any>((fnb?.menus || []).map((m: any) => [m.id, m]));
  const sale = (date: string, outlet: string, food: number, bev: number) => { if (date > today || food + bev <= 0) return; sales.push({ date, outlet, food, bev, tx: 1 }); rows.push({ date, code: OUTLET[outlet] || "41209", amt: food + bev }); };
  for (const s of fnb?.sales || []) {
    let food = 0, bev = 0;
    for (const l of s.lines || []) { const m = menu.get(l.menu), v = N(l.qty) * N(m?.price); if (m?.cat === "Minuman") bev += v; else food += v; }
    sale(s.date, s.outlet, food, bev);
  }
  for (const e of fnb?.events || []) if (e.status === "Selesai") sale(e.date, "Banquet", N(e.pax) * N(e.pricePax), 0);
  return { rows, sales, nights };
}

// Data PMS: baris folio sudah termasuk 21%, laporan memakai nilai bersih.
export const net = (g: unknown) => Math.round(N(g) / 1.21);
const DEPT: Record<string, string> = { BFAST: "Restoran", RESTORAN: "Restoran", "R.SERV": "Room Service", BANQUET: "Banquet", CAFEGEBY: "Cafe", MINIBAR: "Minibar" };
export function fromPms(pms: any, today: string) {
  const rows: Row[] = [], sales: Sale[] = [], nights: { date: string; res: string; amt: number }[] = [], pay: any[] = [];
  for (const b of pms?.bill || []) {
    if (b.tg > today) continue;
    if ((b.t === "K" || b.t === "E") && b.k > 0 && b.paym !== 3) pay.push({ d: b.tg, amt: b.k, method: ({ 1: "Tunai", 2: "Kartu", 4: "Transfer", 5: "Kartu", 6: "QRIS", 7: "E-Wallet" } as any)[b.paym] || "Lainnya" });
    if (!(b.d > 0) || !["RM", "BF", "D"].includes(b.t)) continue;
    const a = net(b.d);
    if (b.t === "RM") { nights.push({ date: b.tg, res: b.reg, amt: a }); rows.push({ date: b.tg, code: "41101", amt: a }); }
    else if (DEPT[b.dept]) { const o = DEPT[b.dept]; sales.push({ date: b.tg, outlet: o, food: a, bev: 0, tx: 1 }); rows.push({ date: b.tg, code: OUTLET[o] || "41209", amt: a }); }
    else rows.push({ date: b.tg, code: b.dept === "LAUNDRY" ? "41303" : b.dept === "SPA" ? "41304" : "41308", amt: a });
  }
  const res = [...(pms?.gh || []).map((g: any) => ({ id: g.reg, ci: g.in, status: "PMS", payments: [] })), { status: "-", payments: pay }];
  return { rows, sales, nights, res: res.map((x: any) => (x.status === "PMS" ? { ...x, status: "Checked Out", co: x.ci, pms: 1 } : x)), audits: (pms?.log || []).map((l: any) => ({ date: l.tg })) };
}

// Anggaran bulanan per akun dari laporan final Hotel Budget (form_data). null = belum diisi.
export function budgetOf(form: any, month: string): Record<string, number> | null {
  if (!form || String(form.yearStart) !== month.slice(0, 4)) return null;
  const m = form.forecast?.monthly?.[Number(month.slice(5, 7)) - 1]; if (!m) return null;
  const out: Record<string, number> = {}, put = (c: string, v: unknown) => { if (v !== "" && v != null && Number.isFinite(Number(v))) out[c] = (out[c] || 0) + Number(v); };
  put("41101", m.roomDivisionDetails?.roomRevenue);
  // Hotel Budget menganggarkan F&B per Food/Beverage, bukan per outlet: hanya total grup yang dibandingkan.
  put("fbRevenue", m.fbRevenue);
  const mod: [string, string][] = [["businessCenterRevenue", "41301"], ["rentCarRevenue", "41302"], ["laundryRevenue", "41303"], ["spaRevenue", "41304"], ["telephoneRevenue", "41305"], ["sportRecreationRevenue", "41306"], ["rentedSpaceRevenue", "41307"], ["miscellaneousRevenue", "41308"], ["otherIncomeRevenue", "41308"], ["otherRevenueDiscounts", "41309"]];
  for (const [k, c] of mod) put(c, m.modDetails?.[k]);
  put("otherRevenue", m.otherRevenue);
  return out;
}

export function report(fo: any, fnb: any, form: any, date: string, today: string, pms: any = null) {
  const { rows, sales, nights } = collect(fo, fnb, today);
  const P = fromPms(pms, today); rows.push(...P.rows); sales.push(...P.sales); nights.push(...P.nights);
  if (pms) fo = { rooms: pms.rooms, res: [...(fo?.res || []), ...P.res], audits: [...(fo?.audits || []), ...P.audits] };
  const mk = date.slice(0, 7), y = date.slice(0, 4);
  const inDay = (d: string) => d === date, inM = (d: string) => d.slice(0, 7) === mk && d <= date, inY = (d: string) => d.slice(0, 4) === y && d <= date;
  const ly = (Number(y) - 1) + date.slice(4), inLy = (d: string) => d.slice(0, 7) === ly.slice(0, 7) && d <= ly;
  const budM = budgetOf(form, mk), months = Array.from({ length: Number(mk.slice(5)) }, (_, i) => budgetOf(form, y + "-" + String(i + 1).padStart(2, "0")));
  const sum = (f: (d: string) => boolean, codes: string[]) => rows.reduce((a, r) => a + (f(r.date) && codes.includes(r.code) ? r.amt : 0), 0);
  const line = (label: string, codes: string[], bk: string | null, kind = "line") => {
    const pick = (b: Record<string, number> | null) => (b && bk && b[bk] != null ? b[bk] : null);
    const ys = months.map(pick).filter((v): v is number => v !== null);
    return { label, kind, v: [sum(inDay, codes), sum(inM, codes), pick(budM), sum(inLy, codes) || null, sum(inY, codes), ys.length ? ys.reduce((a, b) => a + b, 0) : null] };
  };
  const pnl: ReturnType<typeof line>[] = [], all: string[] = [];
  for (const [g, title, total] of GROUPS) {
    const acc = ACCOUNT_LINES.filter((a) => a.group === g), codes = acc.map((a) => a.code); all.push(...codes);
    pnl.push({ label: title, kind: "head", v: [] });
    if (g !== "roomRevenue") for (const a of acc) pnl.push(line(a.label, [a.code], g === "otherRevenue" ? a.code : null));
    const t = line(total, codes, g === "roomRevenue" ? "41101" : g, "total");
    // total grup memakai anggaran total; bila kosong, jumlahkan rincian akun
    if (g === "otherRevenue") for (const i of [2, 5]) if (t.v[i] === null) { const d = pnl.slice(-acc.length).map((l) => l.v[i]).filter((v): v is number => v !== null); if (d.length) t.v[i] = d.reduce((a, b) => a + b, 0); }
    pnl.push(t);
  }
  const subs = pnl.filter((l) => l.kind === "total"), grand = line("TOTAL REVENUES", all, null, "grand");
  for (const i of [2, 5]) { const d = subs.map((l) => l.v[i]).filter((v): v is number => v !== null); grand.v[i] = d.length ? d.reduce((a, b) => a + b, 0) : null; }
  pnl.push(grand);
  // Harga di aplikasi belum termasuk 21%.
  const plus = (label: string, f: (n: number) => number, kind = "line") => ({ label, kind, v: grand.v.map((n) => (n === null ? null : f(n))) });
  pnl.push(plus("SERVICE CHARGE 10%", (n) => Math.round(n * 0.1)), plus("GOVERNMENT TAX 10%", (n) => Math.round(n * 0.11)), plus("TOTAL REVENUES (INCL. 21%)", (n) => Math.round(n * 0.1) + Math.round(n * 0.11) + Math.round(n), "total"));

  const rooms = (fo?.rooms || []).length;
  const stat = (f: (d: string) => boolean, from: string) => {
    const days = Math.round((Date.parse(date) - Date.parse(from)) / 864e5) + 1, ns = nights.filter((n) => f(n.date)), rev = ns.reduce((a, n) => a + n.amt, 0), avail = rooms * days, occ = ns.length;
    const arr = (fo?.res || []).filter((r: any) => (r.status === "In House" || r.status === "Checked Out") && f(r.ci)).length;
    return [rooms, days, avail, occ, avail ? (occ / avail) * 100 : 0, occ ? rev / occ : 0, avail ? rev / avail : 0, arr];
  };
  const a = stat(inDay, date), b = stat(inM, mk + "-01"), c = stat(inY, y + "-01-01");
  const stats = ["# OF ROOMS", "DAYS", "ROOMS AVAILABLE", "OCCUPIED ROOMS", "OCCUPANCY (%)", "AVERAGE ROOM RATE (ARR)", "REVPAR", "# OF ARRIVALS"].map((label, i) => ({ label, v: [a[i], b[i], c[i]] }));

  const names = [...new Set(["Restoran", "Room Service", "Bar", "Banquet", ...sales.map((s) => s.outlet)])];
  const agg = (o: string | null, f: (d: string) => boolean) => sales.reduce((t, s) => (f(s.date) && (!o || s.outlet === o) ? { food: t.food + s.food, bev: t.bev + s.bev, tx: t.tx + 1 } : t), { food: 0, bev: 0, tx: 0 });
  const outlets = [...names, null].map((o) => { const d = agg(o, inDay), m = agg(o, inM), yr = agg(o, inY); return { label: o || "TOTAL OUTLET", v: [d.tx, d.food, d.bev, d.food + d.bev, d.tx ? (d.food + d.bev) / d.tx : 0, m.food + m.bev, yr.food + yr.bev] }; });

  const pay: Record<string, [number, number]> = {};
  for (const r of fo?.res || []) for (const p of r.payments || []) { const x = (pay[p.method || "Lainnya"] ||= [0, 0]); if (inDay(p.d)) x[0] += N(p.amt); if (inM(p.d)) x[1] += N(p.amt); }
  return { pnl, stats, outlets, pay: Object.entries(pay).map(([label, v]) => ({ label, v })), hasBudget: !!budM, closed: (fo?.audits || []).some((x: any) => x.date === date) };
}
