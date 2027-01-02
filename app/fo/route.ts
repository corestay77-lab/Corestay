import { withNav } from "@/lib/bottomnav";
import { currentUser, userModules } from "@/lib/data";
import { FO_HTML } from "@/lib/fo/html";
import { getDoc, resolveHotel } from "@/lib/fo/store";
import { getDoc as opsGet } from "@/lib/ops/store";
import { licensedModule } from "@/lib/purchasing/ops-link";
import { catchUpFinance } from "@/lib/finance-catchup";
import { getDoc as fnbGet } from "@/lib/fnb/store";
import { fbSummary } from "@/lib/fo/fb";

export const dynamic = "force-dynamic";
const go = (to: string) => new Response(null, { status: 302, headers: { Location: to } });
const page = (body: string) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px system-ui;padding:32px;max-width:520px;margin:auto"><p>${body}</p><p><a href="/">Kembali</a></p>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });

// Menyajikan Front Office & Reservasi. Status kebersihan kamar dibaca dari Operasional (housekeeping).
export async function GET(req: Request) {
  // Aplikasi lama digantikan PMS (data lama tetap ada; buka dengan ?lama=1 untuk menyalin).
  { const u = await currentUser(); if (u && !new URL(req.url).searchParams.has("lama") && (await userModules(u.tid, u.uid, u.role)).includes("fo")) return new Response(null, { status: 302, headers: { Location: "/pms" } }); }
  const s = await currentUser(); if (!s) return go("/login");
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fo")) return go("/m/fo");
  const { hotel, hotels } = await resolveHotel(s, new URL(req.url).searchParams.get("h"));
  if (!hotel) return page("Akun Anda belum ditetapkan ke sebuah hotel, atau klien ini belum punya hotel. Hubungi Owner.");
  await catchUpFinance(s.tid, s.uid);
  const doc = await getDoc(s.tid, hotel.id);
  let hk: unknown = null, seedRooms: unknown = null;
  try {
    if (await licensedModule(s.tid, "ops")) {
      const o = await opsGet(s.tid, hotel.id), rooms = ((o?.data as { rooms?: { n: string; f: number; t: string; s: string; ooo?: { why?: string } | null }[] })?.rooms) || [];
      if (rooms.length) { hk = Object.fromEntries(rooms.map((r) => [r.n, { s: r.s, ooo: r.ooo?.why || "" }])); seedRooms = rooms.map((r) => ({ n: r.n, f: r.f, t: r.t })); }
    }
  } catch (e) { console.error("fo hk", e); }
  let fb: unknown = { rev: {}, chg: [] };
  try { if (await licensedModule(s.tid, "fnb")) { const f = await fnbGet(s.tid, hotel.id), t = new Date(Date.now() + 7 * 36e5), mk = (o: number) => new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() - o, 1)).toISOString().slice(0, 7); if (f && !(f.data as { set?: { sample?: boolean } }).set?.sample) fb = fbSummary(f.data, [mk(0), mk(1)]); } } catch (e) { console.error("fo fb", e); }
  const boot = { fb, hk, hasOpsRooms: !!seedRooms, opsRooms: seedRooms, state: doc?.data ?? null, version: doc?.version ?? 0, hotel, hotels, me: { u: s.name.toLowerCase(), gm: s.role !== "staff" }, canFnb: (await userModules(s.tid, s.uid, s.role)).includes("fnb") };
  const js = "window.__CS=" + JSON.stringify(boot).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029") + ";";
  return new Response(withNav(FO_HTML.replace("/*__CS__*/", () => js), "Layanan"), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
