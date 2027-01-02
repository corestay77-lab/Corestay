import { withNav } from "@/lib/bottomnav";
import { currentUser, userModules } from "@/lib/data";
import { FNB_HTML } from "@/lib/fnb/html";
import { getDoc, resolveHotel } from "@/lib/fnb/store";
import { getDoc as purGet } from "@/lib/purchasing/store";
import { fnbView, licensedModule } from "@/lib/purchasing/ops-link";
import { getDoc as foGet } from "@/lib/fo/store";
import { gateFrom } from "@/lib/fo/gate";
import type { FoDoc } from "@/lib/fo/calc";

export const dynamic = "force-dynamic";
const go = (to: string) => new Response(null, { status: 302, headers: { Location: to } });
const page = (body: string) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px system-ui;padding:32px;max-width:520px;margin:auto"><p>${body}</p><p><a href="/">Kembali</a></p>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });

// Menyajikan aplikasi F&B & Kitchen untuk pengguna berlisensi. Bahan baku dan stoknya diambil dari gudang (Purchasing).
export async function GET(req: Request) {
  // Aplikasi lama digantikan PMS (data lama tetap ada; buka dengan ?lama=1 untuk menyalin).
  { const u = await currentUser(); if (u && !new URL(req.url).searchParams.has("lama") && (await userModules(u.tid, u.uid, u.role)).includes("fo")) return new Response(null, { status: 302, headers: { Location: "/pms" } }); }
  const s = await currentUser(); if (!s) return go("/login");
  if (!(await userModules(s.tid, s.uid, s.role)).includes("fnb")) return go("/m/fnb");
  const { hotel, hotels } = await resolveHotel(s, new URL(req.url).searchParams.get("h"));
  if (!hotel) return page("Akun Anda belum ditetapkan ke sebuah hotel, atau klien ini belum punya hotel. Hubungi Owner.");
  const doc = await getDoc(s.tid, hotel.id);
  let link: unknown = { on: false, items: [] };
  try { if (await licensedModule(s.tid, "purchasing")) { const p = await purGet(s.tid, hotel.id); link = { on: true, items: p ? fnbView(p.data as never) : [] }; } } catch (e) { console.error("fnb link", e); }
  // Front Office (PMS): daftar tamu menginap untuk "bebankan ke kamar", dan penanda bahwa penutupan hari dipegang Front Office.
  let inh: { id: string; room: string; name: string }[] = [], gated = false;
  try { if (await licensedModule(s.tid, "fo")) { const f = await foGet(s.tid, hotel.id), d = f?.data as FoDoc | undefined; if (d && gateFrom(d)) { gated = true; inh = (d.res || []).filter((r) => r.status === "In House" && r.room).map((r) => ({ id: r.id, room: r.room, name: r.guest.name })); } } } catch (e) { console.error("fnb fo", e); }
  const boot = { inh, gated, link, state: doc?.data ?? null, version: doc?.version ?? 0, hotel, hotels, me: { u: s.name.toLowerCase(), gm: s.role !== "staff" }, canFo: (await userModules(s.tid, s.uid, s.role)).includes("fo") };
  const js = "window.__CS=" + JSON.stringify(boot).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029") + ";";
  return new Response(withNav(FNB_HTML.replace("/*__CS__*/", () => js), "Layanan"), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
