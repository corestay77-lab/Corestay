import { NextResponse } from "next/server";
import { audit, currentUser, userModules } from "@/lib/data";
import { getDoc, putDoc, resolveHotel } from "@/lib/fnb/store";
import { syncFnbFinance } from "@/lib/fnb/finance";
import { fnbGate } from "@/lib/fo/gate";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fnb")) return json({ error: "Tidak punya akses F&B." }, 403);
  const wanted = new URL(req.url).searchParams.get("hotel");
  const { hotel } = await resolveHotel(s, wanted);
  if (!hotel || hotel.id !== wanted) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const doc = await getDoc(s.tid, hotel.id);
  return json({ version: doc?.version ?? 0, data: doc?.data ?? null });
}

export async function PUT(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fnb")) return json({ error: "Tidak punya akses F&B." }, 403);
  const raw = await req.text();
  if (raw.length > 4_000_000) return json({ error: "Data terlalu besar untuk disimpan (batas 4 MB). Hubungi admin." }, 413);
  let b: { hotel?: string; version?: number; data?: { v?: number; menus?: unknown; sales?: unknown; waste?: unknown; events?: unknown } };
  try { b = JSON.parse(raw); } catch { return json({ error: "Format tidak valid." }, 400); }
  const { hotel } = await resolveHotel(s, b?.hotel);
  if (!hotel || hotel.id !== b?.hotel) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const d = b.data;
  if (!d || d.v !== 1 || !Array.isArray(d.menus) || !Array.isArray(d.sales) || !Array.isArray(d.waste) || !Array.isArray(d.events)) return json({ error: "Struktur data tidak valid." }, 400);
  const r = await putDoc(s.tid, hotel.id, Number(b.version) || 0, d, s.uid);
  if (!r.ok) return json({ error: "Data sudah diubah pengguna lain." }, 409);
  if (r.version === 1) await audit(s.tid, s.uid, "fnb.init", { hotel: hotel.id });
  // Penjualan F&B otomatis menjadi pemasukan di Finance.
  const sync = await syncFnbFinance(s.tid, s.uid, hotel.name, d as never, await fnbGate(s.tid, hotel.id)); // hari ini dibukukan setelah Front Office menutup hari
  if (sync.changed) await audit(s.tid, s.uid, "fnb.revenue", { n: sync.changed, hotel: hotel.id });
  return json({ version: r.version, finOff: sync.skipped === "finance", finNote: sync.skipped === "rekening" ? "Buat rekening kas di Finance agar penjualan tercatat otomatis." : "" });
}
