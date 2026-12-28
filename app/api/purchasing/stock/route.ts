import { NextResponse } from "next/server";
import { currentUser, userModules } from "@/lib/data";
import { licensedModule, fnbView, opsView } from "@/lib/purchasing/ops-link";
import { getDoc, resolveHotel } from "@/lib/purchasing/store";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

// Stok gudang terkini untuk Operasional (dibaca berkala agar angkanya selalu sama dengan Purchasing).
export async function GET(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  const mods = await userModules(s.tid, s.uid, s.role);
  if (!mods.includes("ops") && !mods.includes("purchasing") && !mods.includes("fnb")) return json({ error: "Tidak punya akses." }, 403);
  if (!(await licensedModule(s.tid, "purchasing"))) return json({ items: [] });
  const wanted = new URL(req.url).searchParams.get("hotel");
  const { hotel } = await resolveHotel(s, wanted);
  if (!hotel || hotel.id !== wanted) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const doc = await getDoc(s.tid, hotel.id);
  const forFnb = new URL(req.url).searchParams.get("for") === "fnb";
  return json({ items: doc ? (forFnb ? fnbView(doc.data as never) : opsView(doc.data as never)) : [] });
}
