import { NextResponse } from "next/server";
import { signSession } from "@/lib/auth";
import { createDemo, demoAllowed } from "@/lib/demo";
import { clientIp } from "@/lib/throttle";

export const dynamic = "force-dynamic";
const HOURS = 4;

// "Masuk tanpa akun": membuat klien demo pribadi dengan data contoh, lalu masuk sebagai Owner tamu.
export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    if (!(await demoAllowed(ip))) return NextResponse.json({ ok: false, error: "limit" }, { status: 429 });
    const { tid, uid } = await createDemo(ip);
    const res = NextResponse.json({ ok: true, to: "/" });
    res.cookies.set("cs", signSession({ uid, tid, role: "owner", name: "tamu", demo: true, exp: Date.now() + HOURS * 3600e3 }),
      { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: HOURS * 3600 });
    return res;
  } catch (e) {
    console.error("demo", e);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
