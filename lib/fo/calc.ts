// Hitungan Front Office: ketersediaan kamar, okupansi, ADR, RevPAR, folio tamu, dan tampilan kamar untuk Operasional.
export type Res = { id: string; no: string; guest: { name: string; phone?: string; vip?: boolean }; ci: string; co: string; type: string; room: string; adults: number; rate: number; source: string; status: string; payments: { d: string; amt: number; method: string }[]; charges: { d: string; desc: string; cat: string; amt: number }[]; note?: string };
export type Audit = { date: string; at: string; by: string; sold: number; rev: number; occ: number };
export type FoDoc = { audits?: Audit[]; types: { id: string; name: string; rate: number }[]; rooms: { n: string; f: number; t: string }[]; res: Res[]; set?: { sample?: boolean; hotel?: unknown } };
export const jkt = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
export const addDays = (d: string, n: number) => new Date(new Date(d + "T12:00:00Z").getTime() + n * 864e5).toISOString().slice(0, 10);
export const diffDays = (a: string, b: string) => Math.round((new Date(b + "T12:00:00Z").getTime() - new Date(a + "T12:00:00Z").getTime()) / 864e5);
export const nightsOf = (r: { ci: string; co: string }) => Math.max(1, diffDays(r.ci, r.co));
const STAY = new Set(["In House", "Checked Out"]);
export const holds = (r: Res) => r.status === "Booked" || r.status === "In House" || r.status === "Checked Out";

// Reservasi yang menempati kamar pada malam tertentu (forecast=true ikut menghitung yang masih Booked).
export const occupiedOn = (doc: FoDoc, date: string, forecast = false) => (doc.res || []).filter((r) => (STAY.has(r.status) || (forecast && r.status === "Booked")) && r.ci <= date && date < r.co);

// Tamu yang lewat tanggal check-out tetapi masih In House tetap memegang kamarnya sampai benar-benar check-out.
const endOf = (today: string) => (r: Res) => (r.status === "In House" && r.co <= today ? addDays(today, 1) : r.co);
// Bentrok kamar yang baru muncul pada simpanan ini (bentrok lama pada data tersimpan tidak memblokir).
export function newRoomClash(prev: FoDoc | null, next: FoDoc, today = jkt()): string | null {
  const sig = (r: Res) => [r.room, r.ci, r.co, r.status].join("|"), old = new Map((prev?.res || []).map((r) => [r.id, sig(r)])), eco = endOf(today);
  const live = (next.res || []).filter((r) => r.room && (r.status === "Booked" || r.status === "In House"));
  for (const a of live) {
    if (old.get(a.id) === sig(a)) continue;
    const b = live.find((x) => x.id !== a.id && x.room === a.room && a.ci < eco(x) && x.ci < eco(a));
    if (b) return `Kamar ${a.room} bentrok: ${a.guest?.name || "tamu"} dan ${b.guest?.name || "tamu"}. Pindahkan salah satu ke kamar lain.`;
  }
  return null;
}
// Kamar kosong untuk tipe dan rentang tanggal tertentu (tidak bentrok dengan reservasi lain yang memegang kamar).
export function freeRooms(doc: FoDoc, type: string, ci: string, co: string, exclude = "") {
  const eco = endOf(jkt());
  const busy = new Set((doc.res || []).filter((r) => r.id !== exclude && holds(r) && r.room && r.ci < co && ci < eco(r)).map((r) => r.room));
  return (doc.rooms || []).filter((x) => (!type || x.t === type) && !busy.has(x.n));
}
// Sisa kamar yang bisa dijual untuk tipe (memperhitungkan reservasi yang belum diberi nomor kamar).
export function availableCount(doc: FoDoc, type: string, ci: string, co: string, exclude = "") {
  const total = (doc.rooms || []).filter((x) => x.t === type).length; let worst = total; const eco = endOf(jkt());
  for (let d = ci; d < co; d = addDays(d, 1)) { const used = (doc.res || []).filter((r) => r.id !== exclude && holds(r) && r.type === type && r.ci <= d && d < eco(r)).length; worst = Math.min(worst, total - used); }
  return Math.max(0, worst);
}
export function folio(r: Res) {
  const room = nightsOf(r) * (Number(r.rate) || 0), extra = (r.charges || []).reduce((a, c) => a + (Number(c.amt) || 0), 0), paid = (r.payments || []).reduce((a, p) => a + (Number(p.amt) || 0), 0);
  // Semua harga ++ : service 10%, lalu pajak 10% atas (harga + service).
  const sub = room + extra, on = r.status !== "Checked Out" || (r as { tax?: number }).tax === 1, svc = on ? Math.round(sub * 0.1) : 0, tax = on ? Math.round((sub + svc) * 0.1) : 0, total = sub + svc + tax;
  return { room, extra, svc, tax, total, paid, balance: total - paid };
}
// Malam yang sudah dibukukan sebagai pendapatan kamar (sampai hari ini).
// Malam yang sudah lewat otomatis dibukukan; malam hari ini baru dibukukan setelah hari ditutup (night audit).
export const closedDates = (doc: { audits?: { date: string }[] }) => new Set((doc.audits || []).map((a) => a.date));
export const recognizedNights = (r: Res, today: string, closed: Set<string> = new Set()) => { if (!STAY.has(r.status)) return []; const out: string[] = []; for (let d = r.ci; d < r.co && (d < today || (d === today && closed.has(today))); d = addDays(d, 1)) out.push(d); return out; };

export function dayStats(doc: FoDoc, date: string, blocked = 0, forecast = false) {
  const occ = occupiedOn(doc, date, forecast), avail = Math.max(1, (doc.rooms || []).length - blocked), rev = occ.reduce((a, r) => a + (Number(r.rate) || 0), 0);
  return { sold: occ.length, avail, occ: (occ.length / avail) * 100, rev, adr: occ.length ? rev / occ.length : 0, revpar: rev / avail };
}
export function monthStats(doc: FoDoc, month: string, today = jkt()) {
  const [y, m] = month.split("-").map(Number), days = new Date(Date.UTC(y, m, 0)).getUTCDate(); let sold = 0, rev = 0, d0 = 0;
  for (let i = 1; i <= days; i++) { const d = `${month}-${String(i).padStart(2, "0")}`; if (d > today) break; d0++; const s = dayStats(doc, d); sold += s.sold; rev += s.rev; }
  const rooms = (doc.rooms || []).length;
  return { days, daysCounted: d0, rooms, sold, rev, occ: d0 && rooms ? (sold / (rooms * d0)) * 100 : 0, adr: sold ? rev / sold : 0, revpar: d0 && rooms ? rev / (rooms * d0) : 0 };
}
export function todayBoard(doc: FoDoc, today = jkt()) {
  const arr = (doc.res || []).filter((r) => r.status === "Booked" && r.ci === today), dep = (doc.res || []).filter((r) => r.status === "In House" && r.co === today), inh = (doc.res || []).filter((r) => r.status === "In House");
  return { arr, dep, inh };
}
// Tampilan per kamar untuk Operasional (status hunian dan kedatangan/keberangkatan hari ini).
export function roomsView(doc: FoDoc, today = jkt()) {
  const inh = new Map((doc.res || []).filter((r) => r.status === "In House" && r.room).map((r) => [r.room, r])), arr = new Set((doc.res || []).filter((r) => r.status === "Booked" && r.ci === today && r.room).map((r) => r.room));
  return (doc.rooms || []).map((x) => { const g = inh.get(x.n); return { n: x.n, f: x.f, t: x.t, occ: !!g, due: !!g && g.co <= today, arr: arr.has(x.n), vip: !!g?.guest?.vip }; });
}
