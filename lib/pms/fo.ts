// Data PMS dalam bentuk data Front Office, agar Operasional dan Executive membaca tamu dari PMS.
import { getDoc as pmsGet } from "@/lib/pms/store";
import { getDoc as foGet } from "@/lib/fo/store";
import type { FoDoc, Res } from "@/lib/fo/calc";

export function pmsToFo(p: any): FoDoc {
  const guest = (g: any, status: string) => ({ id: g.reg || g.id, guest: { name: g.name }, ci: g.in, co: g.co === true ? g.coAt : g.out, type: g.type, room: g.room, rate: (Number(g.rate) || 0) - (Number(g.bf) || 0), status, charges: [], payments: [] });
  const res = [...(p.gh || []).map((g: any) => guest(g, g.co ? "Checked Out" : "In House")),
    ...(p.resv || []).filter((r: any) => r.st !== "CI").map((r: any) => guest(r, r.st === "RS" ? "Booked" : r.st === "NS" ? "No Show" : "Cancelled"))] as unknown as Res[];
  return { types: [], rooms: (p.rooms || []).map((r: any) => ({ n: r.no, f: r.fl, t: r.t })), res, audits: (p.log || []).map((l: any) => ({ date: l.tg })) } as unknown as FoDoc;
}

// PMS bila sudah dipakai, jika belum data Front Office lama.
export async function frontDoc(tid: string, hid: string): Promise<{ data: FoDoc; version: number } | null> {
  const p = await pmsGet(tid, hid);
  return p ? { data: pmsToFo(p.data), version: p.version } : ((await foGet(tid, hid)) as { data: FoDoc; version: number } | null);
}
