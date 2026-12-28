import { NextResponse } from "next/server";
import { audit, currentUser, userModules } from "@/lib/data";
import { getDoc, putDoc, resolveHotel } from "@/lib/fo/store";
import { getDoc as opsGet } from "@/lib/ops/store";
import { defaultRooms, makeFoSeed } from "@/lib/fo/seed";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

// Tombol "Isi data contoh": hanya jika Front Office hotel ini masih kosong. Data contoh ditandai dan tidak dikirim ke Finance maupun Operasional.
export async function POST(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fo")) return json({ error: "Tidak punya akses Front Office." }, 403);
  const b = await req.json().catch(() => ({}));
  const { hotel } = await resolveHotel(s, b?.hotel);
  if (!hotel || hotel.id !== b?.hotel) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const cur = await getDoc(s.tid, hotel.id);
  if (cur && Array.isArray((cur.data as { res?: unknown[] })?.res) && (cur.data as { res: unknown[] }).res.length) return json({ error: "Front Office ini sudah berisi data." }, 409);
  const o = await opsGet(s.tid, hotel.id).catch(() => null), rooms = ((o?.data as { rooms?: { n: string; f: number; t: string }[] })?.rooms || []).map((r) => ({ n: r.n, f: r.f, t: r.t }));
  const data = makeFoSeed(hotel.name, hotel.city || "", rooms.length ? rooms : defaultRooms(), Date.now(), true);
  const r = await putDoc(s.tid, hotel.id, cur?.version ?? 0, data, s.uid);
  if (!r.ok) return json({ error: "Data sudah diubah pengguna lain. Muat ulang halaman." }, 409);
  await audit(s.tid, s.uid, "fo.seed", { hotel: hotel.id });
  return json({ state: data, version: r.version });
}
