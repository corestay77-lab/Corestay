import { NextResponse } from "next/server";
import { audit, currentUser, userModules } from "@/lib/data";
import { resolveHotel } from "@/lib/hoteldoc";
import { syncPmsFinance } from "@/lib/pms/revenue";
import { putDoc } from "@/lib/pms/store";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });
// Data PMS ditampilkan sebagai HTML: karakter berbahaya diganti juga di server.
const clean = (v: unknown): unknown => typeof v === "string" ? v.replace(/</g, "‹").replace(/>/g, "›").replace(/"/g, "”").replace(/['`]/g, "’").replace(/\\/g, "/")
  : Array.isArray(v) ? v.map(clean) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [clean(k) as string, clean(x)])) : v;

export async function PUT(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fo")) return json({ error: "Tidak punya akses Front Office." }, 403);
  const raw = await req.text();
  if (raw.length > 4_000_000) return json({ error: "Data PMS melebihi batas 4 MB. Hubungi admin." }, 413);
  let b: any; try { b = JSON.parse(raw); } catch { return json({ error: "Format tidak valid." }, 400); }
  const { hotel } = await resolveHotel(s, b?.hotel);
  if (!hotel || hotel.id !== b?.hotel) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const d = clean(b.data) as any;
  if (!d || !["rooms", "resv", "gh", "bill", "jur"].every((k) => Array.isArray(d[k]))) return json({ error: "Struktur data tidak valid." }, 400);
  if (d.jur.some((j: any) => Math.abs((j.rows || []).reduce((t: number, r: any) => t + Number(r[1]) - Number(r[2]), 0)) > 2)) return json({ error: "Jurnal tidak seimbang." }, 422);
  const inhouse = d.gh.filter((g: any) => !g.co).map((g: any) => g.room);
  if (new Set(inhouse).size !== inhouse.length) return json({ error: "Satu kamar terisi dua tamu." }, 422);
  const r = await putDoc(s.tid, hotel.id, Number(b.version) || 0, d, s.uid);
  if (!r.ok) return json({ error: "Data sudah diubah pengguna lain." }, 409);
  if (r.version === 1) await audit(s.tid, s.uid, "pms.init", { hotel: hotel.id });
  await syncPmsFinance(s.tid, s.uid, hotel.name, d);
  return json({ version: r.version });
}
