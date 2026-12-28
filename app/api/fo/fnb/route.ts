import { NextResponse } from "next/server";
import { currentUser, userModules } from "@/lib/data";
import { resolveHotel } from "@/lib/fo/store";
import { getDoc as fnbGet } from "@/lib/fnb/store";
import { fbSummary } from "@/lib/fo/fb";
import { licensedModule } from "@/lib/purchasing/ops-link";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

// Dibaca Front Office: pendapatan F&B harian (menyatu dengan pendapatan hotel) dan tagihan F&B yang dibebankan ke kamar tamu.
export async function GET(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fo")) return json({ error: "Tidak punya akses Front Office." }, 403);
  const u = new URL(req.url), wanted = u.searchParams.get("hotel"), months = (u.searchParams.get("months") || "").split(",").filter((m) => /^\d{4}-\d{2}$/.test(m)).slice(0, 3);
  const { hotel } = await resolveHotel(s, wanted);
  if (!hotel || hotel.id !== wanted) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  if (!(await licensedModule(s.tid, "fnb"))) return json({ rev: {}, chg: [] });
  const doc = await fnbGet(s.tid, hotel.id);
  if (!doc || (doc.data as { set?: { sample?: boolean } }).set?.sample) return json({ rev: {}, chg: [] });
  return json(fbSummary(doc.data, months.length ? months : [new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 7)]));
}
