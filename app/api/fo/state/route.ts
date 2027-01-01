import { NextResponse } from "next/server";
import { audit, currentUser, userModules } from "@/lib/data";
import { getDoc, putDoc, resolveHotel } from "@/lib/fo/store";
import { syncFoFinance } from "@/lib/fo/finance";
import { syncFnbFinance } from "@/lib/fnb/finance";
import { getDoc as fnbGet } from "@/lib/fnb/store";
import { newRoomClash, type FoDoc } from "@/lib/fo/calc";
import { gateFrom } from "@/lib/fo/gate";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fo")) return json({ error: "Tidak punya akses Front Office." }, 403);
  const wanted = new URL(req.url).searchParams.get("hotel");
  const { hotel } = await resolveHotel(s, wanted);
  if (!hotel || hotel.id !== wanted) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const doc = await getDoc(s.tid, hotel.id);
  return json({ version: doc?.version ?? 0, data: doc?.data ?? null });
}

export async function PUT(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fo")) return json({ error: "Tidak punya akses Front Office." }, 403);
  const raw = await req.text();
  if (raw.length > 4_000_000) return json({ error: "Data terlalu besar untuk disimpan (batas 4 MB). Hubungi admin." }, 413);
  let b: { hotel?: string; version?: number; data?: { v?: number; types?: unknown; rooms?: unknown; res?: unknown } };
  try { b = JSON.parse(raw); } catch { return json({ error: "Format tidak valid." }, 400); }
  const { hotel } = await resolveHotel(s, b?.hotel);
  if (!hotel || hotel.id !== b?.hotel) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const d = b.data;
  if (!d || d.v !== 1 || !Array.isArray(d.types) || !Array.isArray(d.rooms) || !Array.isArray(d.res)) return json({ error: "Struktur data tidak valid." }, 400);
  const clash = newRoomClash(((await getDoc(s.tid, hotel.id))?.data as FoDoc) ?? null, d as never);
  if (clash) return json({ error: clash }, 422);
  const r = await putDoc(s.tid, hotel.id, Number(b.version) || 0, d, s.uid);
  if (!r.ok) return json({ error: "Data sudah diubah pengguna lain." }, 409);
  if (r.version === 1) await audit(s.tid, s.uid, "fo.init", { hotel: hotel.id });
  // Pendapatan kamar dan biaya tamu otomatis menjadi pemasukan di Finance.
  const sync = await syncFoFinance(s.tid, s.uid, hotel.name, d as never);
  if (sync.changed) await audit(s.tid, s.uid, "fo.revenue", { n: sync.changed, hotel: hotel.id });
  // Penutupan hari Front Office juga membukukan pendapatan F&B hari itu (satu penutupan untuk seluruh hotel).
  const fb = await fnbGet(s.tid, hotel.id).catch(() => null);
  if (fb && !(fb.data as { set?: { sample?: boolean } }).set?.sample) { const x = await syncFnbFinance(s.tid, s.uid, hotel.name, fb.data as never, gateFrom(d as never)); if (x.changed) await audit(s.tid, s.uid, "fnb.revenue", { n: x.changed, hotel: hotel.id }); }
  return json({ version: r.version, finNote: sync.skipped === "rekening" ? "Buat rekening kas di Finance agar pendapatan kamar tercatat otomatis." : "" });
}
