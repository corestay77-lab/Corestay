import { revenueByKey } from "@/lib/fnb/finance";

// Ringkasan F&B untuk Front Office: pendapatan harian per outlet dan tagihan F&B yang dibebankan ke kamar tamu.
export function fbSummary(doc: any, months: string[]) {
  const rev: Record<string, Record<string, number>> = {}, price = new Map<string, number>((doc?.menus || []).map((m: any) => [m.id, Number(m.price) || 0] as [string, number]));
  for (const v of Object.values(revenueByKey(doc || { menus: [], sales: [], events: [] }, null))) if (months.some((m) => v.date.startsWith(m))) (rev[v.date] ||= {})[v.outlet] = Math.round(v.amount);
  const chg = (doc?.sales || []).filter((s: any) => s.resId).map((s: any) => ({ id: s.id, res: s.resId, d: s.date, outlet: s.outlet, amt: Math.round((s.lines || []).reduce((a: number, l: any) => a + (Number(l.qty) || 0) * (price.get(l.menu) || 0), 0)) }));
  return { rev, chg };
}
