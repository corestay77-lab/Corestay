import { NextResponse } from "next/server";
import { audit, currentUser, userModules } from "@/lib/data";
import { getDoc, putDoc, resolveHotel } from "@/lib/fnb/store";
import { getDoc as purGet } from "@/lib/purchasing/store";
import { makeFnbSeed } from "@/lib/fnb/seed";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

// "Isi data contoh": hanya jika F&B hotel ini masih kosong. Data contoh tidak dikirim ke Finance (penjualan tidak nyata).
export async function POST(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fnb")) return json({ error: "Tidak punya akses F&B." }, 403);
  const b = await req.json().catch(() => ({}));
  const { hotel } = await resolveHotel(s, b?.hotel);
  if (!hotel || hotel.id !== b?.hotel) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const cur = await getDoc(s.tid, hotel.id);
  if (cur && Array.isArray((cur.data as { menus?: unknown[] })?.menus) && (cur.data as { menus: unknown[] }).menus.length) return json({ error: "F&B ini sudah berisi data." }, 409);
  const pur = await purGet(s.tid, hotel.id);
  const data = makeFnbSeed(hotel.name, hotel.city || "", { items: ((pur?.data as { items?: { id: string; code: string }[] })?.items) || [] }, Date.now(), true);
  if (!data) return json({ error: "Isi dulu data contoh di Purchasing agar bahan baku tersedia." }, 409);
  const r = await putDoc(s.tid, hotel.id, cur?.version ?? 0, data, s.uid);
  if (!r.ok) return json({ error: "Data sudah diubah pengguna lain. Muat ulang halaman." }, 409);
  await audit(s.tid, s.uid, "fnb.seed", { hotel: hotel.id });
  return json({ state: data, version: r.version });
}
