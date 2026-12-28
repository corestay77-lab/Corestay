import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { budgetSession } from "@/lib/budget/guard";
import { computeActuals } from "@/lib/budget/actuals";
import { getDoc as finGet } from "@/lib/finance/store";
import { q } from "@/lib/hris/db";
import { catchUpFinance } from "@/lib/finance-catchup";
import { getDoc as foGet } from "@/lib/fo/store";
import { monthStats, type FoDoc } from "@/lib/fo/calc";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

// Realisasi otomatis untuk satu bulan: dari Finance dan HRIS milik klien yang sedang login.
export async function GET(req: Request) {
  const s = await budgetSession(); if (!s) return json({ error: "Belum login atau tidak punya akses Hotel Budget." }, 401);
  const u = new URL(req.url), m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(u.searchParams.get("period") || "");
  if (!m) return json({ error: "Periode tidak valid." }, 400);
  let hotel = (u.searchParams.get("hotel") || "").trim();
  const hotels = (await sql.query("select name from hotels where tenant_id=$1 order by name", [s.tid])).map((r) => String(r.name));
  if (!hotels.some((h) => h.toLowerCase() === hotel.toLowerCase())) hotel = hotels.length === 1 ? hotels[0] : hotel; // klien satu hotel: pakai hotelnya
  await catchUpFinance(s.tid, s.uid); // realisasi memakai pendapatan terbaru
  const fin = await finGet(s.tid).catch(() => null);
  const hr = await q("select data from hr_hotel where tenant_id=$1 and lower(name)=lower($2)", [s.tid, hotel]).catch(() => []);
  const emps = ((hr[0]?.data as { emps?: unknown[] } | undefined)?.emps || []) as unknown[];
  const r = computeActuals(fin?.data ?? null, emps as never, hotel, Number(m[1]), Number(m[2]));
  // Statistik kamar (kamar, malam terjual, okupansi, ADR) dari Front Office, bila tersedia.
  let stats: Record<string, string> | null = null;
  try {
    const hid = (await sql.query("select id from hotels where tenant_id=$1 and lower(name)=lower($2)", [s.tid, hotel]))[0]?.id as string | undefined;
    const fo = hid ? await foGet(s.tid, hid) : null, fd = fo?.data as FoDoc | undefined;
    if (fd && !fd.set?.sample && fd.rooms?.length) { const ms = monthStats(fd, `${m[1]}-${m[2]}`); if (ms.daysCounted) stats = { rooms: String(ms.rooms), days: String(ms.days), roomPaid: String(ms.sold), occupancy: String(Math.round(ms.occ * 10) / 10), averageSellingRate: String(Math.round(ms.adr)) }; }
  } catch (e) { console.error("budget fo stats", e); }
  return json({ hotel, ...r, stats });
}
