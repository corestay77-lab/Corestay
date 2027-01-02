import { sql } from "@/lib/db";
import { currentUser, userModules } from "@/lib/data";
import { getDoc, resolveHotel } from "@/lib/fo/store";
import { getDoc as fnbGet } from "@/lib/fnb/store";
import { licensedModule } from "@/lib/purchasing/ops-link";
import { getDoc as pmsGet } from "@/lib/pms/store";
import { report } from "@/lib/fo/revenue";

export const dynamic = "force-dynamic";
const go = (to: string) => new Response(null, { status: 302, headers: { Location: to } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
type V = number | null;
const num = (v: V) => (v === null ? "-" : Math.round(v).toLocaleString("id-ID"));
const pc = (v: V, t: V) => (v === null || !t ? "-" : ((v / t) * 100).toFixed(1) + "%");

export async function GET(req: Request) {
  const s = await currentUser(); if (!s) return go("/login");
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fo")) return go("/m/fo");
  const u = new URL(req.url), { hotel, hotels } = await resolveHotel(s, u.searchParams.get("h"));
  if (!hotel) return go("/fo");
  const today = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), q = u.searchParams.get("d") || "";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(q) && !Number.isNaN(Date.parse(q)) && q <= today ? q : today;
  const fo = (await getDoc(s.tid, hotel.id))?.data as any;
  const fnb = (await licensedModule(s.tid, "fnb")) ? ((await fnbGet(s.tid, hotel.id))?.data as any) : null;
  let form: any = null;
  try {
    const rs = await sql.query("select report_json from budget_report where tenant_id=$1 order by created_at desc limit 20", [s.tid]);
    form = rs.map((r) => (r.report_json as any)?.form_data).find((f) => f && String(f.hotelName || "").trim().toLowerCase() === hotel.name.trim().toLowerCase() && String(f.yearStart) === date.slice(0, 4)) || null;
  } catch { /* belum ada tabel anggaran */ }
  const pms = (await pmsGet(s.tid, hotel.id))?.data;
  const R = report(fo, fnb, form, date, today, pms);

  const pnlHead = ["Hari Ini", "Bulan Ini (Actual)", "%", "Budget Bulan Ini", "%", "Variance", "%", "Last Year", "YTD Actual", "YTD Budget", "YTD Variance"];
  const grand = R.pnl.find((l) => l.kind === "grand")!.v;
  const pnl = R.pnl.map((l) => {
    if (l.kind === "head") return { label: l.label, kind: "head", c: [] as string[] };
    const [d, m, b, ly, y, yb] = l.v as V[];
    return { label: l.label, kind: l.kind, c: [num(d), num(m), pc(m, grand[1]), num(b), pc(b, grand[2]), b === null ? "-" : num(m! - b), b === null ? "-" : pc(m! - b, b), num(ly), num(y), num(yb), yb === null ? "-" : num(y! - yb)] };
  });
  const stats = R.stats.map((l, i) => ({ label: l.label, kind: "line", c: l.v.map((v) => (i === 4 ? v.toFixed(1) + "%" : num(v))) }));
  const outlets = R.outlets.map((l, i) => ({ label: l.label, kind: i === R.outlets.length - 1 ? "grand" : "line", c: l.v.map(num) }));
  const pays = R.pay.map((l) => ({ label: l.label, kind: "line", c: l.v.map(num) }));
  const tables = [
    { title: "REVENUES", head: pnlHead, rows: pnl },
    { title: "HOTEL STATISTICS", head: ["Hari Ini", "Bulan Ini", "YTD"], rows: stats },
    { title: "SUMMARY OF SALES — SEMUA OUTLET", head: ["Transaksi", "Food", "Beverage", "Total Hari Ini", "Average Check", "Bulan Ini", "YTD"], rows: outlets },
    { title: "PENERIMAAN PEMBAYARAN FRONT OFFICE", head: ["Hari Ini", "Bulan Ini"], rows: pays },
  ];

  if (u.searchParams.get("format") === "csv") {
    const cell = (x: string) => `"${(/^[=+\-@]/.test(x) && !/^-[\d.]*%?$/.test(x) ? "'" + x : x).replace(/"/g, '""')}"`;
    const csv = [[hotel.name, date], ...tables.flatMap((t) => [[], [t.title, ...t.head], ...t.rows.map((r) => [r.label, ...r.c])])].map((r) => r.map(cell).join(";")).join("\r\n");
    return new Response("\uFEFF" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="revenue-${date}.csv"`, "Cache-Control": "no-store" } });
  }
  const table = (t: (typeof tables)[number]) => `<h2>${esc(t.title)}</h2><div class="w"><table><tr><th>Uraian</th>${t.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${t.rows.map((r) => r.kind === "head" ? `<tr class="head"><td>${esc(r.label)}</td><td colspan="${t.head.length}"></td></tr>` : `<tr class="${r.kind}"><td>${esc(r.label)}</td>${r.c.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${t.head.length + 1}">Belum ada data</td></tr>`}</table></div>`;
  const qs = `h=${encodeURIComponent(hotel.id)}&d=${date}`;
  return new Response(`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Laporan Revenue ${esc(date)}</title><style>
body{font:13px system-ui,sans-serif;margin:0;padding:16px;background:#f8fafc;color:#0f172a}h1{font-size:18px;margin:8px 0}h2{font-size:13px;margin:20px 0 6px;color:#0c4a6e}
.w{overflow-x:auto;background:#fff;border:1px solid #cbd5e1;border-radius:8px}table{border-collapse:collapse;width:100%}th,td{padding:6px 10px;border-bottom:1px solid #e2e8f0;text-align:right;white-space:nowrap}
th{background:#0b1740;color:#fff;font-size:11px}td:first-child,th:first-child{text-align:left;position:sticky;left:0;background:inherit}td:first-child{background:#fff}
.head td{background:#e0f2fe;font-weight:800}.total td{background:#f1f5f9;font-weight:700}.grand td{background:#fef3c7;font-weight:800}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.bar a,.bar button,.bar input,.bar select{font:inherit;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:inherit;text-decoration:none}
@media print{.bar{display:none}body{background:#fff;padding:0;font-size:9px}th,td{padding:3px 4px}@page{size:A4 landscape;margin:8mm}td:first-child{position:static}}</style>
<form class="bar" method="get"><a href="/pms?h=${encodeURIComponent(hotel.id)}">← PMS</a>${hotels.length > 1 ? `<select name="h">${hotels.map((h) => `<option value="${esc(h.id)}"${h.id === hotel.id ? " selected" : ""}>${esc(h.name)}</option>`).join("")}</select>` : `<input type="hidden" name="h" value="${esc(hotel.id)}">`}<input type="date" name="d" value="${date}" max="${today}"><button>Tampilkan</button><button type="button" onclick="print()">Cetak / PDF</button><a href="?${esc(qs)}&format=csv">Unduh Excel (CSV)</a></form>
<h1>${esc(hotel.name)} — Daily Revenue Report</h1><div>${esc(date)} · ${R.closed ? "Sudah Night Audit" : "BELUM Night Audit (angka sementara)"}${R.hasBudget ? "" : " · Anggaran belum ada: simpan laporan final di Hotel Budget"}</div>
${tables.map(table).join("")}
<p>Harga di aplikasi belum termasuk 21%: service dan pajak dihitung dari total revenue (bisa berbeda pembulatan dengan folio). Penerimaan pembayaran sudah termasuk 21%. Budget F&amp;B dibandingkan pada total F&amp;B karena Hotel Budget menganggarkan per Food/Beverage, bukan per akun outlet. Last Year hanya muncul bila ada datanya di aplikasi.</p></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
