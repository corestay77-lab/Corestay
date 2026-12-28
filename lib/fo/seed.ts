import { addDays, type Res } from "@/lib/fo/calc";

// Data contoh Front Office: tipe kamar, kamar, dan reservasi (riwayat 40 hari, tamu menginap sekarang, booking 25 hari ke depan).
const FIRST = ["Budi", "Siti", "Agus", "Dewi", "Rudi", "Rina", "Hendra", "Maya", "Joko", "Lina", "Andi", "Sari", "Wahyu", "Putri", "Bayu", "Ayu", "Fajar", "Nina", "Eko", "Tika", "Dimas", "Intan", "Rizky", "Yulia"];
const LAST = ["Santoso", "Wijaya", "Pratama", "Lestari", "Hartono", "Kusuma", "Saputra", "Wulandari", "Nugroho", "Rahayu", "Setiawan", "Maharani", "Gunawan", "Permata", "Susanto", "Anggraini"];
const RATE: Record<string, number> = { Superior: 650000, Deluxe: 850000, Executive: 1200000, Suite: 2200000, Standard: 550000 };
const SOURCES = ["Walk-in", "Telepon", "Website", "OTA", "OTA", "Corporate", "Website"];

export function makeFoSeed(hotel: string, city: string, rooms: { n: string; f: number; t: string }[], now = Date.now(), sample = false) {
  const today = new Date(now + 7 * 36e5).toISOString().slice(0, 10);
  let r = 23; const rnd = () => ((r = (r * 1664525 + 1013904223) % 4294967296) / 4294967296), pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const typeNames = [...new Set(rooms.map((x) => x.t))];
  const types = typeNames.map((name, i) => ({ id: "t" + (i + 1), name, rate: RATE[name] || 750000 }));
  const res: Res[] = []; let n = 0;
  for (const room of rooms) {
    let d = addDays(today, -Math.floor(rnd() * 5) - 38);
    while (d <= addDays(today, 24)) {
      const nights = pick([1, 1, 2, 2, 2, 3, 3, 4, 5]), ci = d, co = addDays(ci, nights);
      d = addDays(co, pick([0, 0, 0, 1, 1, 2]));
      const rate = types.find((t) => t.name === room.t)!.rate, src = pick(SOURCES), disc = src === "Corporate" ? 0.85 : src === "OTA" ? 0.92 : 1;
      let status = co < today ? "Checked Out" : co === today ? (rnd() < 0.5 ? "In House" : "Checked Out") : ci < today ? "In House" : ci === today ? (rnd() < 0.5 ? "Booked" : "In House") : "Booked";
      const x = rnd(); if (x < 0.05 && status !== "In House") status = "Cancelled"; else if (x < 0.07 && status === "Checked Out") status = "No Show";
      const rt = Math.round((rate * disc * (0.95 + rnd() * 0.15)) / 5000) * 5000, g = { name: pick(FIRST) + " " + pick(LAST), phone: "08" + (1100000000 + Math.floor(rnd() * 8e8)), vip: rnd() < 0.06 };
      const total = rt * nights, pays: Res["payments"] = [];
      if (status === "Checked Out") pays.push({ d: co, amt: total, method: pick(["Tunai", "Kartu", "Transfer"]) });
      else if (status === "In House") pays.push({ d: ci, amt: rt, method: "Kartu" });
      else if (status === "Booked" && rnd() < 0.35) pays.push({ d: today, amt: rt, method: "Transfer" });
      const charges: Res["charges"] = [];
      if (status === "Checked Out" || status === "In House") { if (rnd() < 0.18) charges.push({ d: addDays(ci, 1), desc: "Laundry", cat: "Laundry", amt: pick([45000, 80000, 120000]) }); if (rnd() < 0.12) charges.push({ d: ci, desc: "Minibar", cat: "Minibar", amt: pick([35000, 60000]) }); if (rnd() < 0.15) charges.push({ d: ci, desc: "Makan malam", cat: "F&B", amt: pick([150000, 220000]) }); }
      if (status === "Checked Out") for (const c of charges) pays[0].amt += c.amt;
      res.push({ id: "r" + ++n, no: "R-" + String(n).padStart(4, "0"), guest: g, ci, co, type: room.t, room: status === "Cancelled" || status === "No Show" ? "" : room.n, adults: pick([1, 2, 2, 2, 3]), rate: rt, source: src, status, payments: pays, charges, note: "" });
    }
  }
  return { v: 1, set: { hotel: { n: hotel, c: city }, sample }, types, rooms: rooms.map((x) => ({ n: x.n, f: x.f, t: x.t })), res, seq: { r: n } };
}
export const defaultRooms = () => { const t: [string, number][] = [["Standard", 10], ["Deluxe", 6], ["Suite", 4]]; const out: { n: string; f: number; t: string }[] = []; let k = 0; for (const [name, c] of t) for (let i = 0; i < c; i++) { k++; const f = 2 + Math.floor((k - 1) / 6); out.push({ n: String(f * 100 + ((k - 1) % 6) + 1), f, t: name }); } return out; };
