import { NextResponse } from "next/server";
import { currentUser, userModules } from "@/lib/data";
import { licensedModule, applyEvents, fnbView, opsView, withPurchasing, type OpsEvent } from "@/lib/purchasing/ops-link";
import { resolveHotel } from "@/lib/purchasing/store";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

// Operasional mengirim pemakaian dan perubahan barang ke gudang (stok tunggal). Idempotent per id kejadian.
export async function POST(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  const mods = await userModules(s.tid, s.uid, s.role);
  if (!mods.includes("ops") && !mods.includes("purchasing") && !mods.includes("fnb")) return json({ error: "Tidak punya akses." }, 403);
  if (!(await licensedModule(s.tid, "purchasing"))) return json({ error: "Modul Purchasing belum aktif." }, 409);
  const b = await req.json().catch(() => null);
  const { hotel } = await resolveHotel(s, b?.hotel);
  if (!hotel || hotel.id !== b?.hotel) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const evs: OpsEvent[] = Array.isArray(b?.events) ? b.events.slice(0, 50).filter((e: any) => e && typeof e.id === "string" && e.id.length <= 40 && ["mv", "new", "edit"].includes(e.k)) : [];
  if (!evs.length) return json({ done: [], rejected: [], map: {}, items: [] });
  const r = await withPurchasing(s.tid, s.uid, hotel, (doc) => { const o = applyEvents(doc, evs, s.name.toLowerCase()); return { changed: o.changed, value: o }; });
  if (!r) return json({ error: "Gudang sedang dipakai pengguna lain. Coba lagi." }, 409);
  return json({ done: r.value.done, rejected: r.value.rejected, map: r.value.map, items: b?.for === "fnb" ? fnbView(r.doc as never) : opsView(r.doc as never) });
}
