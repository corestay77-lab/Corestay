import { currentUser, userModules } from "@/lib/data";
import { resolveHotel } from "@/lib/hoteldoc";
import { getDoc } from "@/lib/pms/store";
import { getDoc as opsGet } from "@/lib/ops/store";
import { licensedModule } from "@/lib/purchasing/ops-link";
import { sql } from "@/lib/db";
import { getDoc as foGet } from "@/lib/fo/store";
import { STYLE, BODY, JS } from "@/lib/pms/assets";

export const dynamic = "force-dynamic";
const go = (to: string) => new Response(null, { status: 302, headers: { Location: to } });

export async function GET(req: Request) {
  const s = await currentUser(); if (!s) return go("/login");
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fo")) return go("/m/fo");
  const { hotel } = await resolveHotel(s, new URL(req.url).searchParams.get("h"));
  if (!hotel) return go("/fo");
  const doc = await getDoc(s.tid, hotel.id), fo = (await foGet(s.tid, hotel.id))?.data as any;
  // Status dari Operasional: OOO/OOS selalu diikuti; bersih/kotor hanya bila Operasional diubah setelah PMS.
  let hk: Record<string, string> = {}, fresh = false;
  if (doc && (await licensedModule(s.tid, "ops"))) {
    const o = (await opsGet(s.tid, hotel.id))?.data as any;
    if (o?.rooms?.length) {
      hk = Object.fromEntries(o.rooms.map((r: any) => [r.n, r.s]));
      const [t] = await sql.query("select (select updated_at from ops_doc where hotel_id=$1) > (select updated_at from pms_doc where hotel_id=$1) as fresh", [hotel.id]);
      fresh = !!t?.fresh;
    }
  }
  const boot = { hk, fresh, hotel: hotel.id, version: doc?.version ?? 0, data: doc?.data ?? null, today: new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), rooms: fo?.rooms?.length ? fo.rooms : null, types: fo?.types || [] };
  const json = JSON.stringify(boot).replace(/</g, "\\u003c");
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CoreStay PMS</title>${STYLE}</head><body>${BODY}<script>const BOOT=${json};</script><script>${JS.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
