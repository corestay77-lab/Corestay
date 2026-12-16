import Link from "next/link";
import { LayoutGrid, LogIn, PencilLine, ShieldCheck } from "lucide-react";
import { MODULES } from "@/lib/modules";
import css from "./daftar.module.css";

export const metadata = { title: "Daftar · CoreStay" };

export default function Daftar() {
  const lic = process.env.NEXT_PUBLIC_LICENSE_URL || "https://corestay-lisensi.vercel.app/login";
  return (
    <div className={css.page}>
      <main className={css.wrap}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={css.logo} src="/logo.png" alt="CoreStay Advisory" />
        <h1>Selamat datang di CoreStay</h1>
        <p>Kelola karyawan, keuangan, penjualan, operasional, dan anggaran hotel Anda langsung dari HP atau laptop.</p>
        <p className={css.info}><ShieldCheck aria-hidden="true" style={{ flex: "none" }} /><span>Data setiap hotel <b>terpisah</b> dari hotel lain dan dibuka dengan <b>akun serta password</b> masing-masing. Akses staf mengikuti izin yang diberikan.</span></p>

        <details className={css.card}>
          <summary className={css.head}><PencilLine aria-hidden="true" /><span><b>Daftarkan hotel baru</b><small>Dibuat oleh Superadmin lewat Aplikasi Lisensi.</small></span></summary>
          <div className={css.body}>
            <ol><li>Masuk ke Aplikasi Lisensi sebagai Superadmin</li><li>Pilih <b>Klien baru</b>, isi nama hotel, kota, dan username Owner</li><li>Pilih modul dan masa berlaku lisensi</li><li>Berikan login dan password awal ke Owner hotel</li></ol>
            <p><a href={lic}>Buka Aplikasi Lisensi (khusus Superadmin)</a></p>
          </div>
        </details>

        <details className={css.card}>
          <summary className={css.head}><LayoutGrid aria-hidden="true" /><span><b>Lihat dulu fiturnya</b><small>Apa saja yang bisa dikelola di CoreStay.</small></span></summary>
          <div className={css.body}><ul>{Object.values(MODULES).map((m) => <li key={m.href}><b>{m.name}</b>: {m.desc}</li>)}</ul></div>
        </details>

        <div className={css.card}>
          <Link href="/login" className={css.head}><LogIn aria-hidden="true" /><span><b>Saya staf hotel</b><small>User baru dibuat Owner atau GM lewat menu Kelola Tim, lalu masuk.</small></span></Link>
        </div>

        <Link href="/login" className={css.login}>Sudah punya akun? Masuk di sini</Link>
      </main>
    </div>
  );
}
