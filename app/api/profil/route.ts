import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { checkPassword, hashPassword } from "@/lib/auth";
import { audit, currentUser } from "@/lib/data";
import { clientIp, failLogin, lockedFor, okLogin } from "@/lib/throttle";

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

// Ganti password dan hapus akun. Hanya untuk akun sendiri, wajib password lama.
export async function POST(req: Request) {
  const s = await currentUser(); if (!s) return bad("Silakan login kembali.", 401);
  const b = (await req.json().catch(() => null)) || {};
  const ip = clientIp(req), acct = "pw|" + s.uid;
  if (await lockedFor(ip, acct)) return bad("Terlalu banyak percobaan. Coba lagi 15 menit lagi.", 429);
  const [u] = await sql.query("select pass_hash, role from users where id=$1 and tenant_id=$2", [s.uid, s.tid]);
  if (!u || !checkPassword(String(b.current || ""), u.pass_hash)) { await failLogin(ip, acct); return bad("Password lama salah.", 403); }
  await okLogin(acct);
  if (b.action === "password") {
    const p = String(b.password || "");
    if (p.length < 10) return bad("Password baru minimal 10 karakter.");
    await sql.query("update users set pass_hash=$1 where id=$2 and tenant_id=$3", [hashPassword(p), s.uid, s.tid]);
    await audit(s.tid, s.uid, "user.reset", { id: s.uid });
    return NextResponse.json({ ok: true });
  }
  if (b.action === "hapus") {
    if (u.role === "owner") return bad("Akun Owner tidak bisa dihapus sendiri. Hubungi admin CoreStay.", 403);
    await audit(s.tid, s.uid, "user.delete", { username: s.name });
    await sql.query("delete from users where id=$1 and tenant_id=$2 and role<>'owner'", [s.uid, s.tid]);
    const res = NextResponse.json({ ok: true });
    res.cookies.delete("cs");
    return res;
  }
  return bad("Permintaan tidak dikenal.");
}
