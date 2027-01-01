// HRIS -> Finance: payroll yang disetujui/dikunci menjadi tagihan (gaji bersih, BPJS, PPh 21, asuransi) per akun departemen.
// Hanya periode yang statusnya BARU berubah, atau periode aktif yang sudah punya tagihan, yang dihitung: periode lama tidak ditagihkan mundur.
import { q } from '@/lib/hris/db';
import { getDoc as finGet, putDoc as finPut } from '@/lib/finance/store';
import { blankFin, financeLicensed, type FinDoc } from '@/lib/purchasing/finance';
import { calc, deptCode, normalize, type DB } from '@/lib/hris/payroll';
import { toAtt, type AttRow } from '@/lib/hris/db';

const CAT: Record<string, string> = { FO: 'dx-room', HK: 'dx-room', FB: 'dx-fb', MOD: 'dx-oth', SM: 'ux-sm', ENG: 'ux-pom', POMEC: 'ux-pom' };
const VENDOR: Record<string, string> = { net: 'Karyawan (gaji bersih)', bpjs: 'BPJS', pph: 'Kas Negara (PPh 21)', lain: 'Asuransi & biaya karyawan lain' };
const approved = (s?: string) => s === 'approved' || s === 'locked';
const monthEnd = (p: string) => new Date(Date.UTC(Number(p.slice(0, 4)), Number(p.slice(5, 7)), 0)).toISOString().slice(0, 10);
const nextDay = (d: string) => new Date(new Date(d + 'T12:00:00Z').getTime() + 864e5).toISOString().slice(0, 10);

// Nilai tagihan per "jenis|akun" untuk satu periode.
export function payrollTargets(db: DB) {
  const out: Record<string, number> = {};
  const add = (kind: string, cat: string, v: number) => { if (v) out[kind + '|' + cat] = (out[kind + '|' + cat] || 0) + v; };
  for (const e of db.emps.filter((x) => x.status === 'Aktif')) {
    const c = calc(e, db), cat = CAT[deptCode(e.dept)] || 'ux-ag';
    add('net', cat, c.net); add('bpjs', cat, c.jsEmp + c.jsCo); add('pph', cat, c.pphM); add('lain', cat, c.insurance + c.other);
  }
  return out;
}

// Samakan tagihan satu periode dengan target. Tagihan lunas tidak disentuh (selisihnya jadi tagihan susulan); buku yang sudah ditutup tidak diubah.
export function applyPayroll(fin: FinDoc, hotel: string, period: string, target: Record<string, number>) {
  const mine = fin.bills.filter((b) => b.src?.mod === 'hris' && b.src.period === period && b.hotel === hotel);
  const keys = new Set([...Object.keys(target), ...mine.map((b) => String(b.src.key).split('|').slice(1).join('|'))]);
  let n = 0;
  for (const k of keys) {
    const key = period + '|' + k, [kind, cat] = k.split('|'), list = mine.filter((b) => b.src.key === key);
    const fixed = list.filter((b) => b.status === 'Lunas' || (fin.lock && b.date <= fin.lock)), open = list.filter((b) => !fixed.includes(b) && b.status !== 'Batal');
    const delta = Math.round((target[k] || 0) - fixed.reduce((a, b) => a + (Number(b.amount) || 0), 0));
    if (open.length === 1 && open[0].amount === delta) continue;
    if (delta >= 1 && list.some((b) => b.status === 'Batal' && b.amount === delta)) continue; // dibatalkan Finance: jangan dibuat ulang
    if (open.length) { fin.bills = fin.bills.filter((b) => !open.includes(b)); n++; }
    if (delta < 1) continue;
    let date = monthEnd(period); if (fin.lock && date <= fin.lock) date = nextDay(fin.lock);
    const i = fin.seq.b++;
    fin.bills.unshift({ id: 'b' + i, no: 'TG-' + String(i).padStart(4, '0'), vendor: VENDOR[kind], hotel, cat, amount: delta, tax: 0, date, due: date, status: 'Menunggu', paidOn: '', note: `Payroll ${period}`, src: { mod: 'hris', period, key } });
    n++;
  }
  return n;
}

export async function syncPayrollFinance(tid: string, uid: string, hotelId: string, hotel: string, before: any, after: any): Promise<{ changed: number; skipped?: string }> {
  try {
    if (!(await financeLicensed(tid))) return { changed: 0, skipped: 'finance' };
    const was: Record<string, string> = before?.periods || {}, now: Record<string, string> = after?.periods || {};
    const moved = [...new Set([...Object.keys(was), ...Object.keys(now)])].filter((p) => /^\d{4}-\d{2}$/.test(p) && approved(was[p]) !== approved(now[p]));
    for (let i = 0; i < 4; i++) {
      const cur = await finGet(tid), fin: FinDoc = cur ? JSON.parse(JSON.stringify(cur.data)) : blankFin();
      fin.bills ||= []; fin.seq ||= { i: 1, b: fin.bills.length + 1, t: 1 };
      const periods = new Set(moved), active = String(after?.period || '');
      if (approved(now[active]) && fin.bills.some((b) => b.src?.mod === 'hris' && b.src.period === active && b.hotel === hotel)) periods.add(active);
      let n = 0;
      for (const p of periods) {
        let target: Record<string, number> = {};
        if (approved(now[p])) {
          const att = await q<AttRow>(`select * from hr_att where hotel_id=$1 and work_date like $2`, [hotelId, p + '%']);
          target = payrollTargets({ ...normalize(after), period: p, att: att.map(toAtt) } as DB);
        }
        n += applyPayroll(fin, hotel, p, target);
      }
      if (!n) return { changed: 0 };
      (fin.log ||= []).unshift({ t: new Date().toISOString(), m: `Tagihan payroll diperbarui otomatis dari HRIS (${hotel})` });
      if ((await finPut(tid, cur?.version ?? 0, fin, uid)).ok) return { changed: n };
    }
    return { changed: 0, skipped: 'konflik' };
  } catch (e) { console.error('hris->finance', e); return { changed: 0, skipped: 'error' }; }
}
