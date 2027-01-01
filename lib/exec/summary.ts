import { sql } from "@/lib/db";
import type { Sess } from "@/lib/auth";
import { tenantModules } from "@/lib/data";
import { getDoc as finDoc } from "@/lib/finance/store";
import { getDoc as opsDoc } from "@/lib/ops/store";
import { getDoc as purDoc } from "@/lib/purchasing/store";
import { getDoc as fnbDoc } from "@/lib/fnb/store";
import { getDoc as foDoc } from "@/lib/fo/store";
import { dayStats, jkt, monthStats, todayBoard, type FoDoc } from "@/lib/fo/calc";
import { catchUpFinance } from "@/lib/finance-catchup";
import { fnbKpi, menuCost } from "@/lib/fnb/kpi";
import { getDoc as crmDoc } from "@/lib/crm/store";
import { resolveHotel, type H } from "@/lib/hoteldoc";

export type Tone = "ok" | "warn" | "bad";
export type Period = "h" | "w" | "m";
export type Stat = { k?: string; l: string; v: string; tone?: Tone; d?: number | null };
export type Issue = { sev: 1 | 2 | 3; mod: string; text: string };
export type ModSum = { key: string; status: Tone | "none"; stats: Stat[]; note?: string };
export type Approval = { mod: string; title: string; meta: string };
export type Summary = {
  hotels: H[]; hotel: H | null; lic: string[]; period: Period; plabel: string; kpis: Stat[]; issues: Issue[]; mods: ModSum[]; approvals: Approval[];
  trend: { label: string; v: number }[]; trendTitle: string; occ: number | null; license: { code: string | null; expires: string | null } | null; updated: string;
};

const num = (x: unknown) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const sum = <T,>(a: T[], f: (x: T) => number) => a.reduce((t, x) => t + f(x), 0);
export const rp = (n: number) => { const a = Math.abs(n), s = n < 0 ? "-" : ""; const f = (v: number, d: number) => v.toLocaleString("id-ID", { maximumFractionDigits: d });
  return a >= 1e9 ? `${s}Rp ${f(a / 1e9, 2)} M` : a >= 1e6 ? `${s}Rp ${f(a / 1e6, 1)} jt` : `${s}Rp ${f(Math.round(a), 0)}`; };
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const addDays = (d: string, n: number) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const worst = (is: Issue[], mod: string): Tone => { const m = Math.min(9, ...is.filter((i) => i.mod === mod).map((i) => i.sev)); return m === 1 ? "bad" : m === 2 ? "warn" : "ok"; };
const tot = (i: any) => Math.round(num(i.amount) * (100 + num(i.svc)) * (100 + num(i.tax)) / 100) / 100;
const PL: Record<Period, string> = { h: "Hari ini", w: "7 hari", m: "Bulan ini" };

// Ringkasan dihitung dari data asli tiap modul. Setiap modul dibungkus try/catch: satu modul bermasalah tidak menjatuhkan dashboard.
export async function buildSummary(s: Sess, wanted: string | null, period: Period = "m"): Promise<Summary> {
  const lic = await tenantModules(s.tid);
  const { hotel: first, hotels } = await resolveHotel(s, null);
  const pool = s.role === "owner" ? hotels : first ? [first] : [];
  const sel = wanted && wanted !== "all" ? pool.find((h) => h.id === wanted) || null : s.role === "owner" ? null : first;
  const targets = sel ? [sel] : pool;
  const td = today();
  const issues: Issue[] = [], mods: ModSum[] = [], approvals: Approval[] = [], kpi: Record<string, Stat> = {};
  let trend: { label: string; v: number }[] = [], trendTitle = "Pendapatan", occ: number | null = null;
  const none = (key: string, note: string) => mods.push({ key, status: "none", stats: [], note });

  if (lic.includes("finance")) try {
    await catchUpFinance(s.tid, s.uid); // sama seperti Finance dan Budget: susulkan pendapatan FO/F&B yang tertunda
    const d = await finDoc(s.tid);
    if (!d) none("finance", "Belum ada data. Mulai catat transaksi di Finance."); else {
      const S: any = d.data, hn = sel?.name || null, hf = (r: any) => !hn || r.hotel === hn;
      const tx: any[] = (S.tx || []).filter(hf), inv: any[] = (S.inv || []).filter(hf), bills: any[] = (S.bills || []).filter(hf);
      let from = td, pf = addDays(td, -1), pt = pf;
      if (period === "w") { from = addDays(td, -6); pf = addDays(td, -13); pt = addDays(td, -7); }
      if (period === "m") { from = td.slice(0, 7) + "-01"; const pe = addDays(from, -1); pf = pe.slice(0, 7) + "-01"; pt = pe.slice(0, 7) + "-" + String(Math.min(Number(td.slice(8)), Number(pe.slice(8)))).padStart(2, "0"); }
      const sr = (type: string, pre: string, a: string, b: string) => sum(tx.filter((t) => t.type === type && String(t.cat || "").startsWith(pre) && String(t.date || "") >= a && String(t.date || "") <= b), (t) => num(t.amount));
      const rev = sr("in", "rev-", from, td), revP = sr("in", "rev-", pf, pt), delta = revP > 0 ? Math.round(((rev - revP) / revP) * 100) : null;
      const cost = sr("out", "dx-", from, td) + sr("out", "ux-", from, td), margin = rev > 0 ? Math.round(((rev - cost) / rev) * 100) : 0;
      const cash = sum(S.acc || [], (a: any) => num(a.open)) + sum(S.tx || [], (t: any) => (t.type === "in" ? num(t.amount) : -num(t.amount)));
      const open = inv.filter((i) => i.status === "Terkirim"), over = open.filter((i) => String(i.due) < td), over30 = open.filter((i) => String(i.due) < addDays(td, -30));
      const ap = bills.filter((b) => b.status === "Menunggu" || b.status === "Disetujui"), apOver = ap.filter((b) => String(b.due) < td);
      const apSoon = ap.filter((b) => String(b.due) >= td && String(b.due) <= addDays(td, 7));
      if (cash < 0) issues.push({ sev: 1, mod: "finance", text: `Saldo kas total negatif (${rp(cash)})` });
      if (over30.length) issues.push({ sev: 1, mod: "finance", text: `${over30.length} invoice lewat jatuh tempo lebih dari 30 hari (${rp(sum(over30, tot))})` });
      else if (over.length) issues.push({ sev: 2, mod: "finance", text: `${over.length} invoice melewati jatuh tempo (${rp(sum(over, tot))})` });
      if (apOver.length) issues.push({ sev: 2, mod: "finance", text: `${apOver.length} tagihan vendor lewat jatuh tempo (${rp(sum(apOver, (b) => num(b.amount)))})` });
      if (apSoon.length) issues.push({ sev: 3, mod: "finance", text: `${apSoon.length} tagihan vendor jatuh tempo 7 hari ke depan (${rp(sum(apSoon, (b) => num(b.amount)))})` });
      if (period === "m" && delta !== null && delta < -10 && Number(td.slice(8)) >= 15) issues.push({ sev: 3, mod: "finance", text: `Pendapatan ${Math.abs(delta)}% di bawah periode yang sama bulan lalu` });
      for (const b of bills.filter((x) => x.status === "Menunggu").slice(0, 10)) approvals.push({ mod: "finance", title: `Tagihan ${b.vendor || b.no || "vendor"}`, meta: `${rp(num(b.amount))} · jatuh tempo ${b.due || "-"}` });
      const n = period === "m" ? 30 : 7; trendTitle = `Pendapatan ${n} hari terakhir`;
      trend = [...Array(n)].map((_, i) => { const dt = addDays(td, -(n - 1 - i)); return { label: n === 7 ? HARI[new Date(dt + "T00:00:00Z").getUTCDay()] : (i % 5 === 0 || i === n - 1 ? dt.slice(8) : ""), v: sr("in", "rev-", dt, dt) }; });
      kpi.rev = { k: "rev", l: `Pendapatan ${PL[period].toLowerCase()}`, v: rp(rev), d: delta };
      kpi.cash = { k: "cash", l: "Saldo kas", v: rp(cash), tone: cash < 0 ? "bad" : undefined };
      kpi.ar = { k: "ar", l: "Piutang jatuh tempo", v: rp(sum(over, tot)), tone: over30.length ? "bad" : over.length ? "warn" : "ok" };
      mods.push({ key: "finance", status: "ok", stats: [{ l: `Pendapatan ${PL[period].toLowerCase()}`, v: rp(rev), d: delta }, { l: "GOP", v: rev > 0 ? `${margin}%` : "-", tone: rev > 0 && margin < 30 ? "warn" : undefined }, { l: "Piutang berjalan", v: rp(sum(open, tot)) }, { l: "Utang vendor", v: rp(sum(ap, (b) => num(b.amount))) }], note: hn ? undefined : "Saldo kas mencakup semua hotel." });
    }
  } catch (e) { console.error("exec finance", e); none("finance", "Data belum bisa dibaca."); }

  if (lic.includes("ops")) try {
    const docs = (await Promise.all(targets.map((h) => opsDoc(s.tid, h.id)))).filter(Boolean) as { data: any }[];
    if (!docs.length) none("ops", "Belum ada data. Buka aplikasi Ops untuk memulai."); else {
      const now = Date.now(); let rooms = 0, oc = 0, ooo = 0, ready = 0, dirty = 0, wo = 0, urg = 0, late = 0, oooLong = 0;
      for (const { data: S } of docs) {
        const R: any[] = S.rooms || []; rooms += R.length;
        oc += R.filter((r) => r.s === "OC" || r.s === "OD").length; ooo += R.filter((r) => r.s === "OOO" || r.s === "OOS").length;
        ready += R.filter((r) => r.s === "VC" || r.s === "VI").length; dirty += R.filter((r) => r.s === "VD" || r.s === "OD").length;
        oooLong += R.filter((r) => r.s === "OOO" && r.ooo?.since && now - num(r.ooo.since) > 5 * 864e5).length;
        const open = (S.wo || []).filter((w: any) => !w.done && !["Done", "Completed", "Closed", "Cancelled", "Selesai", "Batal"].includes(w.st));
        wo += open.length; urg += open.filter((w: any) => w.pr === "Urgent").length; late += open.filter((w: any) => num(w.due) && num(w.due) < now).length;
      }
      occ = pct(oc, rooms - ooo);
      if (urg) issues.push({ sev: 1, mod: "ops", text: `${urg} work order Urgent belum selesai` });
      if (late) issues.push({ sev: 2, mod: "ops", text: `${late} work order melewati batas waktu` });
      if (oooLong) issues.push({ sev: 3, mod: "ops", text: `${oooLong} kamar Out of Order lebih dari 5 hari` });
      kpi.occ = { k: "occ", l: "Okupansi", v: `${occ}%` };
      mods.push({ key: "ops", status: "ok", stats: [{ l: "Okupansi", v: `${occ}%` }, { l: "Kamar siap jual", v: `${ready} dari ${rooms}` }, { l: "Kamar kotor", v: String(dirty) }, { l: "Work order terbuka", v: String(wo), tone: urg ? "bad" : late ? "warn" : undefined }] });
    }
  } catch (e) { console.error("exec ops", e); none("ops", "Data belum bisa dibaca."); }

  if (lic.includes("purchasing")) try {
    const docs = (await Promise.all(targets.map((h) => purDoc(s.tid, h.id)))).filter(Boolean) as { data: any }[];
    if (!docs.length) none("purchasing", "Belum ada data. Buka aplikasi Purchasing untuk memulai."); else {
      let val = 0, lowN = 0, prN = 0, poN = 0, poV = 0;
      for (const { data: S } of docs) {
        for (const i of S.items || []) { val += num(i.stock) * num(i.price); if (num(i.min) > 0 && num(i.stock) <= num(i.min)) lowN++; }
        prN += (S.prs || []).filter((p: any) => p.status === "Diajukan").length;
        for (const p of (S.pos || []).filter((p: any) => ["Draft", "Dikirim", "Sebagian"].includes(p.status))) { poN++; poV += (p.lines || []).reduce((a: number, l: any) => a + num(l.qty) * num(l.price), 0); }
      }
      if (lowN) issues.push({ sev: 2, mod: "purchasing", text: `${lowN} barang gudang di bawah stok minimum` });
      if (prN) issues.push({ sev: 3, mod: "purchasing", text: `${prN} permintaan barang menunggu persetujuan` });
      mods.push({ key: "purchasing", status: "ok", stats: [{ l: "Nilai stok", v: rp(val) }, { l: "Barang di bawah minimum", v: String(lowN), tone: lowN ? "warn" : undefined }, { l: "Permintaan menunggu", v: String(prN) }, { l: "PO terbuka", v: `${poN} · ${rp(poV)}` }] });
    }
  } catch (e) { console.error("exec purchasing", e); none("purchasing", "Data belum bisa dibaca."); }

  if (lic.includes("fnb")) try {
    const docs = (await Promise.all(targets.map(async (h) => ({ f: await fnbDoc(s.tid, h.id), p: await purDoc(s.tid, h.id) })))).filter((x) => x.f) as { f: { data: any }; p: { data: any } | null }[];
    if (!docs.length) none("fnb", "Belum ada data. Buka aplikasi F&B untuk memulai."); else {
      let rev = 0, cost = 0, waste = 0, over = 0;
      for (const { f, p } of docs) {
        const price: Record<string, number> = {}; for (const i of p?.data?.items || []) price[i.id] = num(i.price);
        const k = fnbKpi(f.data, price); rev += k.rev; cost += k.cost; waste += k.waste;
        over += (f.data.menus || []).filter((m: any) => m.price > 0 && menuCost(m, price) / m.price * 100 > (num(f.data.set?.fcTarget) || 32)).length;
      }
      const fc = rev > 0 ? (cost / rev) * 100 : null;
      if (fc != null && fc > 35) issues.push({ sev: 2, mod: "fnb", text: `Food cost bulan ini ${fc.toFixed(1)}% (di atas 35%)` });
      if (over) issues.push({ sev: 3, mod: "fnb", text: `${over} menu melewati target food cost` });
      mods.push({ key: "fnb", status: "ok", stats: [{ l: "Penjualan bulan ini", v: rp(rev) }, { l: "Food cost", v: fc == null ? "-" : fc.toFixed(1) + "%", tone: fc != null && fc > 35 ? "warn" : undefined }, { l: "Waste bulan ini", v: rp(waste) }, { l: "Menu di atas target FC", v: String(over) }] });
    }
  } catch (e) { console.error("exec fnb", e); none("fnb", "Data belum bisa dibaca."); }

  if (lic.includes("fo")) try {
    const docs = (await Promise.all(targets.map((h) => foDoc(s.tid, h.id)))).filter((d) => d && !(d.data as FoDoc).set?.sample) as { data: FoDoc }[];
    if (!docs.length) none("fo", "Belum ada data. Buka aplikasi Front Office untuk memulai."); else {
      let sold = 0, avail = 0, rev = 0, mrev = 0, msold = 0, mdays = 0, arr = 0, dep = 0, noRoom = 0;
      const t = jkt(), mk = t.slice(0, 7);
      for (const { data } of docs) {
        const ds = dayStats(data, t), ms = monthStats(data, mk, t), b = todayBoard(data, t);
        sold += ds.sold; avail += ds.avail; rev += ds.rev; mrev += ms.rev; msold += ms.sold; mdays = Math.max(mdays, ms.daysCounted); arr += b.arr.length; dep += b.dep.length; noRoom += b.arr.filter((r) => !r.room).length;
      }
      const o = avail ? Math.round((sold / avail) * 1000) / 10 : 0, adr = msold ? mrev / msold : 0;
      occ = o; kpi.occ = { k: "occ", l: "Okupansi", v: `${o}%` }; // okupansi dari reservasi Front Office (lebih akurat daripada status kamar)
      if (noRoom) issues.push({ sev: 3, mod: "fo", text: `${noRoom} kedatangan hari ini belum punya nomor kamar` });
      mods.push({ key: "fo", status: "ok", stats: [{ l: "Okupansi malam ini", v: `${o}%` }, { l: "Kedatangan / keberangkatan", v: `${arr} / ${dep}` }, { l: "ADR bulan ini", v: rp(adr) }, { l: "Pendapatan kamar hari ini", v: rp(rev) }] });
    }
  } catch (e) { console.error("exec fo", e); none("fo", "Data belum bisa dibaca."); }

  if (lic.includes("crm")) try {
    const docs = (await Promise.all(targets.map((h) => crmDoc(s.tid, h.id)))).filter(Boolean) as { data: any }[];
    if (!docs.length) none("crm", "Belum ada data. Buka aplikasi Sales CRM untuk memulai."); else {
      let pipe = 0, won = 0, leads = 0, tasks = 0, tg = 0, ac = 0, neg = 0; const rate: number[] = [];
      for (const { data: S } of docs) {
        const O: any[] = S.opps || []; pipe += sum(O.filter((o) => !["Won", "Lost"].includes(o.st)), (o) => num(o.v)); won += sum(O.filter((o) => o.st === "Won"), (o) => num(o.v));
        leads += (S.leads || []).length; tasks += (S.tasks || []).filter((t: any) => !t.x).length;
        for (const t of S.team || []) { tg += num(t.tg); ac += num(t.ac); }
        for (const r of S.reviews || []) { rate.push(num(r.s)); if (num(r.s) > 0 && num(r.s) <= 2 && r.st === "To Respond") neg++; }
      }
      const avg = rate.length ? rate.reduce((a, b) => a + b, 0) / rate.length : 0, av = avg.toFixed(1).replace(".", ",");
      if (neg) issues.push({ sev: 2, mod: "crm", text: `${neg} ulasan negatif belum dibalas` });
      if (tg > 0 && pct(ac, tg) < 70) issues.push({ sev: 3, mod: "crm", text: `Pencapaian target sales ${pct(ac, tg)}%` });
      if (rate.length) kpi.rating = { k: "rating", l: "Rating tamu", v: `${av} / 5`, tone: avg < 4 ? "warn" : "ok" };
      mods.push({ key: "crm", status: "ok", stats: [{ l: "Pipeline", v: rp(pipe * 1e6) }, { l: "Penjualan menang", v: rp(won * 1e6) }, { l: "Rating rata-rata", v: rate.length ? `${av} / 5` : "-" }, { l: "Lead dan tugas terbuka", v: `${leads} dan ${tasks}` }] });
    }
  } catch (e) { console.error("exec crm", e); none("crm", "Data belum bisa dibaca."); }

  if (lic.includes("hris")) try {
    const hs = await sql.query(`select id, name, data from hr_hotel where tenant_id=$1 ${sel ? "and id=$2" : ""} order by name`, sel ? [s.tid, sel.id] : [s.tid]);
    if (!hs.length) none("hris", "Belum ada data. Buka HRIS untuk memulai."); else {
      const ids = hs.map((h) => h.id as string);
      const emps = hs.flatMap((h) => ((h.data as any)?.emps || []) as any[]).filter((e) => e.status === "Aktif");
      const att = await sql.query("select status, coalesce(late_min,0) as late from hr_att where hotel_id = any($1::text[]) and work_date = $2", [ids, td]);
      const hadir = att.filter((a) => a.status === "Hadir").length, alpa = att.filter((a) => a.status === "Alpa").length, telat = att.filter((a) => num(a.late) > 0).length, rate = pct(hadir, emps.length);
      if (att.length && emps.length >= 5 && rate < 85) issues.push({ sev: 2, mod: "hris", text: `Kehadiran hari ini ${rate}% (${hadir} dari ${emps.length} karyawan)` });
      if (alpa) issues.push({ sev: 2, mod: "hris", text: `${alpa} karyawan tanpa keterangan hari ini` });
      for (const h of hs) { const d = h.data as any; if (d?.periods?.[d.period] === "submitted") approvals.push({ mod: "hris", title: `Payroll ${d.period} menunggu persetujuan`, meta: String(h.name) }); }
      if (att.length) kpi.att = { k: "att", l: "Kehadiran hari ini", v: `${rate}%`, tone: rate < 85 ? "warn" : "ok" };
      mods.push({ key: "hris", status: "ok", stats: [{ l: "Karyawan aktif", v: String(emps.length) }, { l: "Hadir hari ini", v: att.length ? `${hadir} (${rate}%)` : "belum ada absen" }, { l: "Terlambat", v: String(telat) }, { l: "Gaji pokok per bulan", v: rp(sum(emps, (e) => num(e.basic))) }], note: "Gaji pokok adalah jumlah gaji pokok karyawan aktif, belum termasuk tunjangan dan potongan." });
    }
  } catch (e) { console.error("exec hris", e); none("hris", "Data belum bisa dibaca."); }

  if (lic.includes("budget")) try {
    const [r] = await sql.query("select file_name, report_json from budget_report where tenant_id=$1 order by created_at desc limit 1", [s.tid]);
    if (!r) none("budget", "Belum ada laporan final. Susun di Hotel Budget."); else {
      const c: any = r.report_json?.calculated_data || {}, pick = (v: any) => (typeof v === "number" ? v : v && typeof v === "object" ? (v.budget ?? v.actual ?? null) : null);
      const revenue = pick(c.revenue), g = pick(c.gop), gm = pick(c.gopMargin);
      mods.push({ key: "budget", status: "ok", stats: [{ l: "Laporan terakhir", v: String(r.file_name || "-") }, { l: "Pendapatan anggaran", v: revenue == null ? "-" : rp(revenue) }, { l: "GOP anggaran", v: g == null ? "-" : rp(g) }, { l: "Margin GOP", v: gm == null ? "-" : `${Number(gm).toFixed(1).replace(".", ",")}%` }] });
    }
  } catch (e) { console.error("exec budget", e); none("budget", "Data belum bisa dibaca."); }

  let license: Summary["license"] = null;
  try { const [l] = await sql.query("select code, to_char(expires_at,'YYYY-MM-DD') as expires from licenses where tenant_id=$1 and status='active' order by expires_at desc nulls first limit 1", [s.tid]); if (l) license = { code: l.code, expires: l.expires }; } catch { /* abaikan */ }
  issues.sort((a, b) => a.sev - b.sev);
  for (const m of mods) if (m.status === "ok") m.status = worst(issues, m.key);
  const kpis = ["rev", "occ", "cash", "ar", "att", "rating"].map((k) => kpi[k]).filter(Boolean) as Stat[];
  return { hotels: pool, hotel: sel, lic, period, plabel: PL[period], kpis, issues, mods, approvals, trend, trendTitle, occ, license, updated: new Date().toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }) };
}
