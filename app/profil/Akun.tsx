"use client";
import { useState } from "react";

const input = { width: "100%", padding: 11, borderRadius: 10, border: "1px solid #ccd5df", fontSize: 16, marginBottom: 8 } as const;
const button = { width: "100%", padding: 12, borderRadius: 10, border: 0, color: "#fff", fontWeight: 700, cursor: "pointer" } as const;

export default function Akun({ mode }: { mode: "password" | "hapus" }) {
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false), [sure, setSure] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMsg("");
    const form = e.currentTarget, f = Object.fromEntries(new FormData(form));
    if (mode === "password" && f.password !== f.ulang) return setMsg("Ulangan password baru tidak sama.");
    if (mode === "hapus" && !sure) { setSure(true); return setMsg("Akun akan dihapus permanen. Tekan sekali lagi untuk melanjutkan."); }
    setBusy(true);
    try {
      const r = await fetch("/api/profil", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, action: mode }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) setMsg(d.error || "Gagal. Coba lagi.");
      else if (mode === "hapus") location.href = "/login";
      else { form.reset(); setMsg("Password berhasil diganti."); }
    } catch { setMsg("Tidak ada koneksi. Coba lagi."); }
    setBusy(false);
  }
  return (
    <form onSubmit={submit}>
      <input style={input} type="password" name="current" placeholder="Password saat ini" autoComplete="current-password" required />
      {mode === "password" && <>
        <input style={input} type="password" name="password" placeholder="Password baru (min. 10 karakter)" autoComplete="new-password" minLength={10} required />
        <input style={input} type="password" name="ulang" placeholder="Ulangi password baru" autoComplete="new-password" required />
      </>}
      <button style={{ ...button, background: mode === "hapus" ? "#a32d2f" : "#1f6f7e" }} disabled={busy}>
        {mode === "hapus" ? (sure ? "Ya, hapus akun saya" : "Hapus Akun") : "Simpan Password"}
      </button>
      {msg && <p role="status" style={{ margin: "8px 0 0" }}>{msg}</p>}
    </form>
  );
}
