import { withNav } from "@/lib/bottomnav";
import { currentUser, userModules } from "@/lib/data";
import { OPS_HTML } from "@/lib/ops/html";
import { getDoc, resolveHotel } from "@/lib/ops/store";
import { licensedModule, migrate, opsView, withPurchasing } from "@/lib/purchasing/ops-link";
import { getDoc as foGet } from "@/lib/fo/store";
import { roomsView, type FoDoc } from "@/lib/fo/calc";

export const dynamic = "force-dynamic";
const go = (to: string) => new Response(null, { status: 302, headers: { Location: to } });
const page = (body: string) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px system-ui;padding:32px;max-width:520px;margin:auto"><p>${body}</p><p><a href="/">‹ Semua aplikasi</a></p>`, { status: 409, headers: { "Content-Type": "text/html; charset=utf-8" } });

// Menyajikan aplikasi Ops hanya untuk pengguna berlisensi, dengan data hotel dan identitas login disisipkan dari server.
export async function GET(req: Request) {
  const s = await currentUser(); if (!s) return go("/login");
  if (!(await userModules(s.tid, s.uid, s.role)).includes("ops")) return go("/m/ops");
  const { hotel, hotels } = await resolveHotel(s, new URL(req.url).searchParams.get("h"));
  if (!hotel) return page("Akun Anda belum ditetapkan ke sebuah hotel, atau klien ini belum punya hotel. Hubungi Owner.");
  const doc = await getDoc(s.tid, hotel.id);
  // Stok tunggal: bila Purchasing aktif, barang Operasional disamakan dengan stok gudang (barang yang belum ada dibuat di gudang).
  let link: unknown = null;
  try {
    if (await licensedModule(s.tid, "purchasing")) {
      const r = await withPurchasing(s.tid, s.uid, hotel, (p) => { const m = migrate(p, (doc?.data as { inv?: unknown[] } | undefined)?.inv || []); return { changed: m.changed, value: m.map }; });
      if (r) link = { on: true, map: r.value, items: opsView(r.doc as never) };
    }
  } catch (e) { console.error("ops link", e); }
  // Front Office: bila aktif dan sudah berisi data asli, status hunian kamar mengikuti reservasi (check-in/out dilakukan di Front Office).
  let fo: unknown = null;
  try { if (await licensedModule(s.tid, "fo")) { const f = await foGet(s.tid, hotel.id); if (f && !(f.data as FoDoc).set?.sample && (f.data as FoDoc).rooms?.length) fo = { on: true, rooms: roomsView(f.data as FoDoc) }; } } catch (e) { console.error("ops fo", e); }
  const boot = { link, fo, state: doc?.data ?? null, version: doc?.version ?? 0, hotel, hotels, me: { u: s.name.toLowerCase(), gm: s.role !== "staff" } };
  const js = "window.__CS=" + JSON.stringify(boot).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029") + ";";
  return new Response(withNav(OPS_HTML.replace("/*__CS__*/", () => js), "Layanan"), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
