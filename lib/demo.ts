import { randomBytes } from "node:crypto";
import { sql } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { SCHEMA } from "@/lib/schema";
import { q, ensureSchema } from "@/lib/hris/db";
import { newHotelDoc } from "@/lib/hris/tenant";
import { putDoc as opsPut } from "@/lib/ops/store";
import { putDoc as crmPut } from "@/lib/crm/store";
import { putDoc as finPut } from "@/lib/finance/store";
import { putDoc as purPut } from "@/lib/purchasing/store";
import { makePurchasingSeed } from "@/lib/purchasing/seed";
import { jakartaToday, syncFinance } from "@/lib/purchasing/finance";
import { opsView } from "@/lib/purchasing/ops-link";
import { putDoc as fnbPut } from "@/lib/fnb/store";
import { makeFnbSeed } from "@/lib/fnb/seed";
import { syncFnbFinance } from "@/lib/fnb/finance";
import { putDoc as foPut } from "@/lib/fo/store";
import { makeFoSeed } from "@/lib/fo/seed";
import { roomsView } from "@/lib/fo/calc";
import { syncFoFinance } from "@/lib/fo/finance";
import { gateFrom } from "@/lib/fo/gate";
import { getDoc as finGet } from "@/lib/finance/store";
import { ensureBudgetTable } from "@/lib/budget/guard";
import { ACCOUNT_LINES, calculateBudget, emptyAccounts } from "@/lib/budget/hotel-budget-final";
import opsSeed from "@/lib/demo-data/ops.json";
import crmSeed from "@/lib/demo-data/crm.json";
import finSeed from "@/lib/demo-data/finance.json";

// Mode "Masuk tanpa akun": setiap pengunjung mendapat klien demo sendiri (terpisah dari data asli),
// berisi hotel, Owner tamu, lisensi semua aplikasi, dan data contoh. Dihapus otomatis setelah 24 jam.
const MODS = ["hris", "finance", "crm", "ops", "budget", "purchasing", "fnb", "fo"];
const EMP: [string, string, string, number, number][] = [
  ["Andi Pratama", "Front Office", "Front Office Manager", 9000000, 1500000], ["Sari Wulandari", "Front Office", "Receptionist", 5500000, 750000],
  ["Budi Santoso", "Housekeeping", "Housekeeping Supervisor", 6500000, 800000], ["Dewi Lestari", "Housekeeping", "Room Attendant", 4800000, 500000],
  ["Rudi Hartono", "Engineering", "Chief Engineer", 8000000, 1200000], ["Yusuf Maulana", "F&B", "Waiter", 4900000, 600000],
  ["Lina Marlina", "F&B", "Cook", 5600000, 700000], ["Rina Kusuma", "Sales & Marketing", "Sales Executive", 6800000, 1000000],
];

// Data contoh Ops/CRM/Finance berasal dari data contoh bawaan masing-masing aplikasi. Tanggalnya digeser agar selalu terlihat baru.
const shiftDates = (v: any, days: number): any => {
  if (typeof v === "string") { const m = v.match(/^(\d{4})-(\d{2})-(\d{2})([\s\S]*)$/); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + days)).toISOString().slice(0, 10) + m[4] : v; }
  if (typeof v === "number") return v > 1.5e12 && v < 2.5e12 ? v + days * 864e5 : v;
  if (Array.isArray(v)) return v.map((x) => shiftDates(x, days));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shiftDates(x, days)]));
  return v;
};
const fresh = (j: { ref: number; data: unknown }): any => shiftDates(JSON.parse(JSON.stringify(j.data)), Math.round((Date.now() - j.ref) / 864e5));

// Contoh laporan Hotel Budget: seluruh akun terisi (budget, tahun lalu, aktual, YTD) plus proyeksi bulanan dan 10 tahun.
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const GROUP_PCT: Record<string, number> = { roomRevenue: 1, fbRevenue: 0.3, otherRevenue: 0.04, costOfSales: 0.10, payroll: 0.30, operatingExpenses: 0.24, overhead: 0.17, otherIncome: 0.005, otherExpenses: 0.01, operatorFees: 0.03, provisions: 0.01, depreciation: 0.04, amortization: 0.005, interest: 0.03, tax: 0.02 };
export function budgetForm(hotel: string, year: number, month: number, scale: number) {
  const R = 2125000000 * scale, accounts = emptyAccounts(), by: Record<string, typeof ACCOUNT_LINES> = {};
  for (const l of ACCOUNT_LINES) (by[l.group] ||= []).push(l);
  const money = (n: number) => String(Math.round(n / 1000) * 1000);
  for (const [g, lines] of Object.entries(by)) {
    const w = lines.map((_, i) => 1 + (i % 3) * 0.4), tot = w.reduce((a, b) => a + b, 0), revenue = ["roomRevenue", "fbRevenue", "otherRevenue", "otherIncome"].includes(g);
    lines.forEach((l, i) => {
      const a = R * (GROUP_PCT[g] ?? 0.01) * (w[i] / tot), b = a * (revenue ? 0.96 : 1.03);
      accounts[l.code] = { actual: money(a), budget: money(b), lastYear: money(a * 0.9), ytdActual: money(a * month), ytdBudget: money(b * month), lastYearYtd: money(a * 0.9 * month) };
    });
  }
  const fy = year + 1, monthly = MONTHS.map((_, i) => { const occ = 66 + ((i * 5) % 14), adr = 850000 * (1 + i * 0.004); return { occupancy: String(occ), adr: String(Math.round(adr)), fbRevenue: String(Math.round(120 * 30 * (occ / 100) * adr * 0.3)), otherRevenue: String(Math.round(120 * 30 * (occ / 100) * adr * 0.04)), operatingCosts: String(Math.round(120 * 30 * (occ / 100) * adr * 0.55)) }; });
  const annual = Array.from({ length: 10 }, (_, i) => { const occ = 70 + Math.min(i, 5), adr = 850000 * 1.04 ** (i + 1), room = 120 * 365 * (occ / 100) * adr; return { rooms: "120", occupancy: String(occ), adr: String(Math.round(adr)), fbRevenue: String(Math.round(room * 0.3)), otherRevenue: String(Math.round(room * 0.04)), operatingCosts: String(Math.round(room * 0.52)) }; });
  return {
    hotelName: hotel, period: `${MONTHS[month - 1]} ${year}`, yearStart: String(fy), confirmAccountReview: true,
    statistics: {
      days: "30", rooms: "120", outInventory: "0", houseUse: "20", outOfOrder: "40", complimentary: "30", roomPaid: String(Math.round(2500 * scale)), occupancy: "71.5", exchangeRate: "16000", averageSellingRate: "850000",
      modBusinessCenterRevenue: "5000000", modMassageRevenue: "30000000", modLaundryRevenue: "45000000", modOtherIncomeRevenue: "10000000",
      fbBanquetEventsPerYear: "120", fbBanquetGuestsPerEvent: "150", fbBanquetRevenuePerGuest: "250000", fbRoomServiceOrdersPerDay: "25", fbRoomServiceAverageOrderValue: "180000",
      fbOtherRevenueMethod: "direct", fbOtherAnnualRevenue: "300000000", fbAverageGuestsPerRoom: "1.8", fbLengthOfStay: "1.9", fbRestaurantCoverPercent: "45", fbAverageBreakfastCheck: "95000",
      fbMeetingRoomAUnits: "2", fbMeetingRoomAEventsPerYear: "90", fbMeetingRoomAPax: "40", fbMeetingRoomACoverPercent: "60",
      fbMeetingRoomBUnits: "1", fbMeetingRoomBEventsPerYear: "60", fbMeetingRoomBPax: "80", fbMeetingRoomBCoverPercent: "55", fbMeetingRoomOperatingDays: "250",
      fbBallroomCapacity: "400", fbBallroomCoverPercent: "50", fbBallroomEventsPerYear: "40", fbAverageMeetingCheck: "220000",
      fbMonthlyInputs: MONTHS.map((_, i) => ({ restaurantRevenue: String(110000000 + i * 3000000), meetingRoomARevenue: "45000000", meetingRoomBRevenue: "30000000", ballroomRevenue: String(70000000 + (i % 4) * 10000000), additionalMeetingRevenue: "10000000", historicalRestaurantRevenue: String(101000000 + i * 3000000), historicalMeetingRoomARevenue: "41000000", historicalMeetingRoomBRevenue: "27000000", historicalBallroomRevenue: String(64000000 + (i % 4) * 9000000), historicalAdditionalMeetingRevenue: "9000000", note: "" })),
    },
    payrollEmployees: ([["Front Office", "Front Office Manager", 1, 9000000], ["Front Office", "Receptionist", 6, 5500000], ["Housekeeping", "Housekeeping Supervisor", 3, 6500000], ["Housekeeping", "Room Attendant", 18, 4800000], ["F&B", "Waiter", 12, 4900000], ["F&B", "Cook", 8, 5600000], ["Engineering", "Technician", 5, 6000000], ["Sales & Marketing", "Sales Executive", 3, 6800000]] as [string, string, number, number][])
      .map(([department, position, n, basic], i) => ({ id: "pe" + i, department, position, headcount: String(n), basicSalary: String(basic), medical: "350000", meal: "600000", ptkpAnnual: "54000000", insuranceMonthly: "220000", otherMonthly: "150000" })),
    accounts, accountLines: ACCOUNT_LINES, customAccounts: [], forecast: { monthly, annual },
    notes: "Contoh laporan untuk demo CoreStay.", actionRecommendation: "Tingkatkan okupansi hari kerja lewat paket korporat dan meeting.", actionOwner: "Sales & Marketing", actionTarget: "Okupansi 75%", actionStatus: "Berjalan", actionProgress: "40",
  };
}

// Batas: 5 demo per alamat IP per jam, 100 per jam untuk seluruh platform.
export async function demoAllowed(ip: string) {
  const [a] = await sql.query("select count(*)::int as n from audit_log where action='demo.start' and at > now() - interval '1 hour'").catch(() => [{ n: 0 }]);
  if ((a?.n ?? 0) >= 100) return false;
  const [b] = await sql.query("select count(*)::int as n from audit_log where action='demo.start' and detail->>'ip'=$1 and at > now() - interval '1 hour'", [ip]).catch(() => [{ n: 0 }]);
  return (b?.n ?? 0) < 5;
}

async function cleanup() {
  const old = (await sql.query("select id::text as id from tenants where name='Demo CoreStay' and slug ~ '^demo-[0-9a-f]{8}$' and created_at < now() - interval '1 day'")).map((r) => String(r.id));
  if (!old.length) return;
  for (const t of [
    "delete from hr_att where hotel_id in (select id::text from hotels where tenant_id = any($1::uuid[]))",
    "delete from hr_pin where hotel_id in (select id::text from hotels where tenant_id = any($1::uuid[]))",
    "delete from hr_hotel where tenant_id = any($1::uuid[])",
  ]) await q(t, [old]).catch(() => {});
  await sql.query("delete from tenants where id = any($1::uuid[])", [old]); // dokumen Ops/CRM/Finance ikut terhapus (cascade)
}

export async function createDemo(ip: string): Promise<{ tid: string; uid: string }> {
  for (const st of SCHEMA) await sql.query(st);
  await ensureSchema();
  await sql.query("create unique index if not exists hotels_name_uq on hotels(lower(name))").catch(() => {});
  await cleanup().catch((e) => console.error("demo cleanup", e));
  const id = randomBytes(4).toString("hex"), hname = "Hotel Demo " + id.slice(0, 4).toUpperCase();
  let tid = "";
  try {
    const [t] = await sql.query("insert into tenants(slug,name) values($1,'Demo CoreStay') returning id", ["demo-" + id]); tid = t.id;
    const [h] = await sql.query("insert into hotels(tenant_id,name,city) values($1,$2,'Jakarta') returning id", [tid, hname]);
    // Password acak yang tidak pernah ditampilkan: akun tamu hanya bisa dimasuki lewat tombol demo.
    const [u] = await sql.query("insert into users(tenant_id,username,pass_hash,role,hotel_ids) values($1,'tamu',$2,'owner',$3) returning id", [tid, hashPassword(randomBytes(24).toString("hex")), [h.id]]);
    const [l] = await sql.query("insert into licenses(tenant_id,code,expires_at) values($1,$2,current_date + 2) returning id", [tid, "DEMO-" + id.toUpperCase()]);
    for (const m of MODS) await sql.query("insert into license_modules(license_id,module) values($1,$2)", [l.id, m]);

    // Data contoh HRIS: 8 karyawan dan absensi bulan berjalan. Ops, CRM, dan Finance mengisi data contohnya sendiri saat pertama dibuka.
    const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" }), period = today.slice(0, 7);
    const doc: any = newHotelDoc(hname); doc.period = period;
    doc.emps = EMP.map(([name, dept, position, basic, allowance], i) => ({ id: "e" + id + i, code: "K" + String(i + 1).padStart(3, "0"), name, hotel: hname, dept, position, joinDate: "2025-01-01", status: "Aktif", basic, allowance, deduction: 0, thrFactor: 0 }));
    const rows: object[] = [];
    for (let d = 1; d <= Number(today.slice(8, 10)); d++) {
      const date = `${period}-${String(d).padStart(2, "0")}`, dow = new Date(date + "T12:00:00Z").getUTCDay();
      if (dow === 0 || dow === 6) continue;
      doc.emps.forEach((e: any, i: number) => {
        const r = (d * 7 + i * 13) % 20, status = r === 0 ? "Sakit" : r === 1 && i % 3 === 0 ? "Izin" : "Hadir", late = status === "Hadir" && r % 5 === 2 ? 8 + r : 0;
        rows.push({ id: `${e.id}-${date}`, emp: e.id, date, status, cin: status === "Hadir" ? `07:${String(late).padStart(2, "0")}` : null, cout: status === "Hadir" ? "15:05" : null, ot: status === "Hadir" && r % 7 === 3 ? 2 : 0, late });
      });
    }
    await q("insert into hr_hotel(id,name,data,version,qr,tenant_id) values($1,$2,$3::jsonb,1,$4,$5)", [h.id, hname, JSON.stringify(doc), doc.geo[hname]?.qr || null, tid]);
    if (rows.length) await q("insert into hr_att(id,emp_id,work_date,status,clock_in,clock_out,ot_hours,late_min,src,hotel_id) select x->>'id',x->>'emp',x->>'date',x->>'status',x->>'cin',x->>'cout',(x->>'ot')::float,(x->>'late')::int,'manual',$2 from jsonb_array_elements($1::jsonb) x", [JSON.stringify(rows), String(h.id)]);

    // Data contoh Ops, CRM, Finance, dan Hotel Budget: semua aplikasi langsung berisi, Dashboard Executive ikut terisi.
    const pur: any = makePurchasingSeed(hname); pur.fin = { on: jakartaToday(), base: {} };
    const ops = fresh(opsSeed); ops.set = { ...ops.set, hotel: { n: hname, c: "Jakarta" } };
    ops.inv = opsView(pur).map((x) => ({ id: "P" + x.pid, pid: x.pid, d: x.d, c: x.c, n: x.n, u: x.u, stock: x.stock, min: x.min, cost: x.cost })); // stok Operasional = stok gudang
    const crm = fresh(crmSeed); crm.hotel = { n: hname, c: "Jakarta" };
    // Front Office: reservasi dan hunian kamar; status kamar di Operasional disamakan dengan hunian (satu sumber).
    const fo: any = makeFoSeed(hname, "Jakarta", (ops.rooms || []).map((r: any) => ({ n: r.n, f: r.f, t: r.t })));
    for (const v of roomsView(fo)) { const r = (ops.rooms || []).find((q: any) => q.n === v.n); if (!r) continue; if (v.occ && !["OC", "OD", "OOO", "OOS"].includes(r.s)) r.s = "OC"; else if (!v.occ && ["OC", "OD"].includes(r.s)) r.s = "VD"; r.arr = v.arr ? 1 : 0; r.due = v.occ && v.due ? 1 : 0; if (v.occ) r.vip = v.vip ? 1 : 0; }
    const fin = fresh(finSeed); for (const k of ["tx", "inv", "bills"]) for (const r of fin[k] || []) r.hotel = hname;
    await opsPut(tid, String(h.id), 0, ops, u.id); await crmPut(tid, String(h.id), 0, crm, u.id); await finPut(tid, 0, fin, u.id);
    // Gudang + tagihan supplier otomatis di Finance (riwayat penerimaan ikut ditagihkan; yang lama sudah dibayar).
    await purPut(tid, String(h.id), 0, pur, u.id);
    await syncFinance(tid, u.id, hname, pur);
    // F&B: menu, resep, penjualan 30 hari, dan acara banquet; pendapatannya otomatis masuk Finance.
    const fnb: any = makeFnbSeed(hname, "Jakarta", pur);
    if (fnb) {
      // beberapa tagihan Room Service dibebankan ke kamar tamu yang sedang menginap (muncul di folio Front Office)
      const rsm = fnb.menus.find((m: any) => m.outlet === "Room Service"), td = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
      if (rsm) fo.res.filter((r: any) => r.status === "In House" && r.room).slice(0, 4).forEach((g: any, i: number) => fnb.sales.push({ id: "sg" + i, date: td, outlet: "Room Service", lines: [{ menu: rsm.id, qty: 1 + (i % 2) }], by: "kasir", note: "", ap: 1, resId: g.id, room: g.room }));
      await fnbPut(tid, String(h.id), 0, fnb, u.id); await syncFnbFinance(tid, u.id, hname, fnb, gateFrom(fo)); // hari ini dibukukan setelah Front Office menutup hari
    }
    await foPut(tid, String(h.id), 0, fo, u.id); await syncFoFinance(tid, u.id, hname, fo);
    const fcur = await finGet(tid);
    if (fcur) {
      const f: any = JSON.parse(JSON.stringify(fcur.data)), td = jakartaToday(), ago = (d: string) => Math.round((new Date(td).getTime() - new Date(d).getTime()) / 864e5);
      for (const b of f.bills) {
        if (b.src?.mod !== "purchasing") continue;
        const age = ago(b.date);
        if (age >= 20) { b.status = "Lunas"; b.paidOn = new Date(new Date(b.date).getTime() + 12 * 864e5).toISOString().slice(0, 10); if (b.paidOn > td) b.paidOn = td; f.tx.push({ id: "x-pb" + b.id, date: b.paidOn, acc: "a1", type: "out", amount: b.amount, hotel: hname, note: "Pembayaran " + b.no + " " + b.vendor, rec: true, ref: b.id, cat: b.cat }); }
        else if (age >= 8) b.status = "Disetujui";
      }
      await finPut(tid, fcur.version + 0, f, u.id).catch(() => {});
    }
    await ensureBudgetTable();
    const [yy, mm] = today.split("-").map(Number);
    for (const [scale, back] of [[0.94, 1], [1, 0]] as [number, number][]) {
      const d = new Date(Date.UTC(yy, mm - 1 - back, 1)), form = budgetForm(hname, d.getUTCFullYear(), d.getUTCMonth() + 1, scale);
      const report = { form_data: form, calculated_data: calculateBudget(form), validation_data: { passed: true, summary: "Contoh laporan untuk demo.", warnings: [], orchestrator: "CORESTAY HOTEL BUDGET ORCHESTRATOR", deterministicChecks: true, aiReview: false, validatedAt: new Date().toISOString() } };
      await sql.query("insert into budget_report(tenant_id,user_id,file_name,report_json,created_at) values($1,$2,$3,$4::jsonb, now() - ($5 || ' days')::interval)", [tid, u.id, `${hname} - ${form.period}`.slice(0, 240), JSON.stringify(report), String(back * 30)]);
    }
    // Tim contoh (hanya bisa dilihat) dan riwayat aktivitas beberapa hari terakhir.
    const staff: [string, string][] = [["sari.hk", "ops"], ["budi.eng", "ops"], ["dewi.sales", "crm"], ["rina.fin", "finance"], ["gudang", "purchasing"], ["chef.wira", "fnb"], ["resepsionis", "fo"]], ids: string[] = [];
    for (const [un, mod] of staff) { const [x] = await sql.query("insert into users(tenant_id,username,pass_hash,role,hotel_ids,modules) values($1,$2,$3,'staff',$4,$5) returning id", [tid, un, hashPassword(randomBytes(24).toString("hex")), [h.id], [mod]]); ids.push(x.id); }
    const ev: { u: string; a: string; d?: object; h: number }[] = [
      { u: u.id, a: "login", h: 1 }, { u: ids[0], a: "login", h: 3 }, { u: ids[2], a: "login", h: 6 }, { u: u.id, a: "user.modules", d: { id: ids[3] }, h: 20 }, { u: ids[1], a: "login", h: 27 },
      { u: u.id, a: "user.create", d: { username: "rina.fin", role: "staff" }, h: 30 }, { u: u.id, a: "finance.init", h: 31 }, { u: u.id, a: "user.create", d: { username: "dewi.sales", role: "staff" }, h: 52 },
      { u: u.id, a: "crm.init", h: 53 }, { u: ids[2], a: "login", h: 75 }, { u: u.id, a: "user.create", d: { username: "budi.eng", role: "staff" }, h: 98 }, { u: u.id, a: "user.create", d: { username: "sari.hk", role: "staff" }, h: 99 },
      { u: u.id, a: "ops.init", h: 100 }, { u: u.id, a: "purchasing.init", h: 40 }, { u: u.id, a: "fnb.init", h: 36 }, { u: u.id, a: "fo.init", h: 34 }, { u: u.id, a: "login", h: 101 },
    ];
    await sql.query("insert into audit_log(tenant_id,user_id,action,detail,at) select $1, (x->>'u')::uuid, x->>'a', x->'d', now() - ((x->>'h') || ' hours')::interval from jsonb_array_elements($2::jsonb) x", [tid, JSON.stringify(ev)]);
    await sql.query("insert into audit_log(tenant_id,user_id,action,detail) values($1,$2,'demo.start',$3::jsonb)", [tid, u.id, JSON.stringify({ ip })]);
    return { tid, uid: u.id };
  } catch (e) {
    if (tid) { await q("delete from hr_hotel where tenant_id=$1", [tid]).catch(() => {}); await sql.query("delete from tenants where id=$1", [tid]).catch(() => {}); }
    throw e;
  }
}
