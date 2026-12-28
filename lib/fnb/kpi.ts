// Hitungan bersama F&B: harga pokok (HPP) per menu dari harga bahan di gudang, food cost %, dan ringkasan bulanan.
type Ing = { pid: string; qty: number };
type Menu = { id: string; name: string; price: number; extra?: number; ing?: Ing[]; outlet?: string };
type Doc = { menus: Menu[]; sales: any[]; waste: any[]; events: any[] };
export const menuCost = (m: Menu, price: Record<string, number>) => (m.ing || []).reduce((a, i) => a + (Number(i.qty) || 0) * (price[i.pid] || 0), 0) + (Number(m.extra) || 0);
const jkt = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);

export function fnbKpi(doc: Doc, price: Record<string, number>, month = jkt().slice(0, 7), today = jkt()) {
  const menus = new Map((doc.menus || []).map((m) => [m.id, m]));
  let rev = 0, cost = 0, revToday = 0; const per: Record<string, number> = {}, qtyBy: Record<string, number> = {};
  const addSale = (m: Menu | undefined, qty: number, date: string, outlet: string, unitPrice = m?.price || 0) => {
    if (!m || !(qty > 0) || date.slice(0, 7) !== month) return;
    const r = qty * unitPrice; rev += r; cost += qty * menuCost(m, price); per[outlet] = (per[outlet] || 0) + r; qtyBy[m.id] = (qtyBy[m.id] || 0) + qty; if (date === today) revToday += r;
  };
  for (const s of doc.sales || []) for (const l of s.lines || []) addSale(menus.get(l.menu), Number(l.qty), String(s.date), String(s.outlet));
  for (const e of doc.events || []) if (e.status === "Selesai" && String(e.date).slice(0, 7) === month) {
    const r = (Number(e.pax) || 0) * (Number(e.pricePax) || 0); rev += r; per.Banquet = (per.Banquet || 0) + r; if (e.date === today) revToday += r;
    cost += (e.lines || []).reduce((a: number, l: any) => { const m = menus.get(l.menu); return a + (m ? (Number(e.pax) || 0) * (Number(l.qty) || 1) * menuCost(m, price) : 0); }, 0);
  }
  const waste = (doc.waste || []).filter((w) => String(w.date).slice(0, 7) === month).reduce((a, w) => a + (Number(w.qty) || 0) * (price[w.pid] || 0), 0);
  const top = Object.entries(qtyBy).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, q]) => ({ name: menus.get(id)?.name || id, qty: q }));
  return { rev, cost, fc: rev > 0 ? (cost / rev) * 100 : null, revToday, waste, per, top };
}
