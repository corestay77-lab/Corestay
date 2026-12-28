import { NextResponse } from "next/server";
import { audit, currentUser, userModules } from "@/lib/data";
import { getDoc, putDoc, resolveHotel } from "@/lib/purchasing/store";
import { jakartaToday, stampFin, syncFinance } from "@/lib/purchasing/finance";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

// Dibaca klien saat terjadi bentrok versi (mis. Operasional baru saja mengubah stok) agar perubahan bisa digabung.
export async function GET(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("purchasing")) return json({ error: "Tidak punya akses Purchasing." }, 403);
  const wanted = new URL(req.url).searchParams.get("hotel");
  const { hotel } = await resolveHotel(s, wanted);
  if (!hotel || hotel.id !== wanted) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const doc = await getDoc(s.tid, hotel.id);
  return json({ version: doc?.version ?? 0, data: doc?.data ?? null });
}

export async function PUT(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("purchasing")) return json({ error: "Tidak punya akses Purchasing." }, 403);
  const raw = await req.text();
  if (raw.length > 4_000_000) return json({ error: "Data terlalu besar untuk disimpan (batas 4 MB). Hubungi admin." }, 413);
  let b: { hotel?: string; version?: number; data?: { v?: number; items?: unknown; prs?: unknown; pos?: unknown; moves?: unknown } };
  try { b = JSON.parse(raw); } catch { return json({ error: "Format tidak valid." }, 400); }
  // Hotel yang dituju harus hotel yang memang boleh diakses pengguna ini.
  const { hotel } = await resolveHotel(s, b?.hotel);
  if (!hotel || hotel.id !== b?.hotel) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const d = b.data;
  if (!d || d.v !== 1 || !Array.isArray(d.items) || !Array.isArray(d.prs) || !Array.isArray(d.pos) || !Array.isArray(d.moves)) return json({ error: "Struktur data tidak valid." }, 400);
  // Titik awal sambungan Finance: penerimaan yang sudah ada sebelum sambungan aktif tidak ditagihkan ulang.
  const dd = d as Record<string, any>, prev = (await getDoc(s.tid, hotel.id))?.data as Record<string, any> | undefined;
  if (!dd.fin) { if (prev?.fin) dd.fin = prev.fin; else if (prev) { const t = { ...prev }; stampFin(t as never); dd.fin = t.fin; } else dd.fin = { on: jakartaToday(), base: {} }; }
  const r = await putDoc(s.tid, hotel.id, Number(b.version) || 0, d, s.uid);
  if (!r.ok) return json({ error: "Data sudah diubah pengguna lain." }, 409);
  if (r.version === 1) await audit(s.tid, s.uid, "purchasing.init", { hotel: hotel.id });
  // Barang yang diterima otomatis menjadi tagihan vendor di Finance.
  const sync = await syncFinance(s.tid, s.uid, hotel.name, dd as never);
  if (sync.created) await audit(s.tid, s.uid, "purchasing.bill", { n: sync.created, hotel: hotel.id });
  return json({ version: r.version, fin: dd.fin, pay: sync.pay, billed: sync.created, finOff: sync.skipped === "finance" });
}
