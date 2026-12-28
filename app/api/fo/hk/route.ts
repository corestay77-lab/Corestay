import { NextResponse } from "next/server";
import { currentUser, userModules } from "@/lib/data";
import { resolveHotel } from "@/lib/fo/store";
import { getDoc as opsGet } from "@/lib/ops/store";
import { licensedModule } from "@/lib/purchasing/ops-link";

export const dynamic = "force-dynamic";
const json = (b: object, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

// Dibaca Front Office: status kebersihan tiap kamar dari Operasional (VC, VI, VD, OC, OD, OOO, OOS).
export async function GET(req: Request) {
  const s = await currentUser(); if (!s) return json({ error: "Belum login." }, 401);
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fo")) return json({ error: "Tidak punya akses Front Office." }, 403);
  if (!(await licensedModule(s.tid, "ops"))) return json({ rooms: null });
  const wanted = new URL(req.url).searchParams.get("hotel");
  const { hotel } = await resolveHotel(s, wanted);
  if (!hotel || hotel.id !== wanted) return json({ error: "Hotel tidak valid untuk akun Anda." }, 403);
  const o = await opsGet(s.tid, hotel.id), rooms = ((o?.data as { rooms?: { n: string; s: string; ooo?: { why?: string } | null }[] })?.rooms) || [];
  return json({ rooms: rooms.length ? Object.fromEntries(rooms.map((r) => [r.n, { s: r.s, ooo: r.ooo?.why || "" }])) : null });
}
