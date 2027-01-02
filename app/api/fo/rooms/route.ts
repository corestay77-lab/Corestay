import { NextResponse } from "next/server";
import { currentUser, userModules } from "@/lib/data";
import { frontDoc } from "@/lib/pms/fo";
import { resolveHotel } from "@/lib/fo/store";
import { roomsView, type FoDoc } from "@/lib/fo/calc";
import { licensedModule } from "@/lib/purchasing/ops-link";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

// Dibaca Operasional (housekeeping): kamar mana yang terisi, datang, dan pergi hari ini.
export async function GET(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  const mods = await userModules(s.tid, s.uid, s.role);
  if (!mods.includes("ops") && !mods.includes("fo")) return json({ error: "Tidak punya akses." }, 403);
  if (!(await licensedModule(s.tid, "fo"))) return json({ rooms: null });
  const wanted = new URL(req.url).searchParams.get("hotel");
  const { hotel } = await resolveHotel(s, wanted);
  if (!hotel || hotel.id !== wanted) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const doc = await frontDoc(s.tid, hotel.id);
  if (!doc || (doc.data as FoDoc).set?.sample) return json({ rooms: null });
  return json({ rooms: roomsView(doc.data as FoDoc) });
}
