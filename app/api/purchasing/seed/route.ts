import { NextResponse } from "next/server";
import { audit, currentUser, userModules } from "@/lib/data";
import { getDoc, putDoc, resolveHotel } from "@/lib/purchasing/store";
import { makePurchasingSeed } from "@/lib/purchasing/seed";
import { stampFin } from "@/lib/purchasing/finance";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

// Tombol "Isi data contoh": hanya jika gudang hotel ini masih kosong, agar data asli tidak tertimpa.
export async function POST(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("purchasing")) return json({ error: "Tidak punya akses Purchasing." }, 403);
  const b = await req.json().catch(() => ({}));
  const { hotel } = await resolveHotel(s, b?.hotel);
  if (!hotel || hotel.id !== b?.hotel) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const cur = await getDoc(s.tid, hotel.id);
  if (cur && Array.isArray((cur.data as { items?: unknown[] })?.items) && (cur.data as { items: unknown[] }).items.length) return json({ error: "Gudang ini sudah berisi data." }, 409);
  const data = makePurchasingSeed(hotel.name, hotel.city || "");
  stampFin(data as never); // data contoh tidak boleh mengotori Finance hotel asli
  const r = await putDoc(s.tid, hotel.id, cur?.version ?? 0, data, s.uid);
  if (!r.ok) return json({ error: "Data sudah diubah pengguna lain. Muat ulang halaman." }, 409);
  await audit(s.tid, s.uid, "purchasing.seed", { hotel: hotel.id });
  return json({ state: data, version: r.version });
}
