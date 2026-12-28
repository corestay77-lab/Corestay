import { getDoc as foGet } from "@/lib/fo/store";
import { closedDates, jkt, type FoDoc } from "@/lib/fo/calc";

// Penutupan hari dipegang Front Office (PMS): selama Front Office aktif (data asli), pendapatan hari ini dari aplikasi lain
// (F&B) baru dibukukan ke Finance setelah hari ditutup. Hari yang sudah lewat otomatis dibukukan. Tanpa Front Office: tidak ada gerbang.
export type Gate = { today: string; closed: Set<string> };
export const gateFrom = (d?: FoDoc | null): Gate | null => (!d || d.set?.sample || !d.rooms?.length ? null : { today: jkt(), closed: closedDates(d) });
export const fnbGate = async (tid: string, hotelId: string) => gateFrom((await foGet(tid, hotelId).catch(() => null))?.data as FoDoc | undefined);
