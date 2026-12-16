import { redirect } from "next/navigation";
import { ChevronRight, Download, FileBadge, Lock, LogOut, MessagesSquare, Phone, Smartphone, Trash2, User, UserRound, Users } from "lucide-react";
import Shell from "@/components/Shell";
import { currentUser, tenantInfo } from "@/lib/data";
import pkg from "@/package.json";
import Akun from "./Akun";

export const metadata = { title: "Profil · CoreStay" };

// ISI DENGAN KONTAK RESMI ANDA. Yang dikosongkan tidak ditampilkan.
const KONTAK = { telepon: "", email: "", alamat: "", ulasan: "" };

const GREEN = "#4caa52", BLUE = "#3b62c8", RED = "#c2325a";
const line = { borderBottom: "1px solid #e3e8ee" } as const;
const rowStyle = { display: "flex", alignItems: "center", gap: 14, padding: "14px 0", width: "100%", cursor: "pointer", listStyle: "none", textAlign: "left", color: "inherit", textDecoration: "none" } as const;

function Isi({ icon: I, color, title, sub, arrow = true }: { icon: typeof User; color: string; title: string; sub: string; arrow?: boolean }) {
  return (<>
    <span style={{ width: 46, height: 46, borderRadius: 14, background: "#fff", display: "grid", placeItems: "center", flexShrink: 0 }}><I size={24} color={color} /></span>
    <span style={{ flex: 1 }}><b style={{ display: "block" }}>{title}</b><small style={{ color: "#5d6778" }}>{sub}</small></span>
    {arrow && <ChevronRight size={20} />}
  </>);
}
function Menu({ children, ...p }: Omit<Parameters<typeof Isi>[0], "arrow"> & { children: React.ReactNode }) {
  return (<details style={line}><summary style={rowStyle}><Isi {...p} /></summary><div style={{ padding: "0 0 14px 60px" }}>{children}</div></details>);
}
const Judul = ({ children }: { children: string }) => <h3 style={{ margin: "22px 0 4px", fontSize: 17 }}>{children}</h3>;

export default async function Profil() {
  const s = await currentUser(); if (!s) redirect("/login");
  const t = await tenantInfo(s.tid); if (!t) redirect("/login");
  const RL: Record<string, string> = { owner: "Owner", gm: "General Manager", staff: "Staf" };
  const ada = KONTAK.telepon || KONTAK.email || KONTAK.alamat;
  return (
    <Shell hotel={t.name} active="Profil">
      <div>
        <h2 style={{ margin: "0 0 14px", fontSize: 26 }}>Profil</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <b style={{ display: "block", fontSize: 22 }}>{s.name}</b>
            <small style={{ color: "#5d6778" }}>{RL[s.role]} · {t.name}</small><br />
            <span style={{ display: "inline-block", marginTop: 8, padding: "4px 10px", border: "1px solid #c5ced8", borderRadius: 8, fontSize: 13 }}>Poin saya: 0</span>
          </div>
          <span style={{ width: 84, height: 84, borderRadius: "50%", border: "1px solid #c5ced8", display: "grid", placeItems: "center" }}><UserRound size={36} /></span>
        </div>

        <Judul>Pengaturan Akun</Judul>
        <Menu icon={User} color={GREEN} title="Informasi Pribadi" sub="Pengaturan terkait informasi akun">
          Username: {s.name}<br />Jabatan: {RL[s.role]}<br />Perusahaan: {t.name}
        </Menu>
        {s.role !== "staff" && <a href="/team" style={{ ...rowStyle, ...line }}><Isi icon={Users} color={BLUE} title="Kelola Tim" sub="Buat login dan atur akses staf" /></a>}
        <Menu icon={Lock} color={BLUE} title="Password" sub="Pengaturan terkait password akun"><Akun mode="password" /></Menu>
        <Menu icon={Trash2} color={GREEN} title="Hapus Akun" sub="Penghapusan akun secara permanen">
          {s.role === "owner" ? "Akun Owner tidak bisa dihapus sendiri. Hubungi admin CoreStay." : <Akun mode="hapus" />}
        </Menu>

        <Judul>Tentang Aplikasi</Judul>
        <div style={{ ...rowStyle, ...line, cursor: "default" }}><Isi icon={Smartphone} color={BLUE} title="Versi Aplikasi" sub={pkg.version} arrow={false} /></div>
        <a href="/profil" style={{ ...rowStyle, ...line }}><Isi icon={Download} color={BLUE} title="Update Aplikasi" sub="Muat ulang untuk memakai versi terbaru" /></a>
        <Menu icon={MessagesSquare} color={GREEN} title="Ulasan Aplikasi" sub="Berikan ulasan Anda">
          {KONTAK.ulasan ? <a href={KONTAK.ulasan}>Tulis ulasan</a> : "Tautan ulasan belum tersedia."}
        </Menu>
        <Menu icon={Phone} color={BLUE} title="Hubungi Kami" sub="Telepon, email, dan alamat kontak resmi.">
          {KONTAK.telepon && <div>Telepon: <a href={"tel:" + KONTAK.telepon}>{KONTAK.telepon}</a></div>}
          {KONTAK.email && <div>Email: <a href={"mailto:" + KONTAK.email}>{KONTAK.email}</a></div>}
          {KONTAK.alamat && <div>Alamat: {KONTAK.alamat}</div>}
          {!ada && "Kontak resmi belum tersedia."}
        </Menu>

        <Judul>Lainnya</Judul>
        <Menu icon={FileBadge} color={RED} title="Kebijakan & Ketentuan" sub="Baca informasi terkait penggunaan data">
          Data akun dan operasional hotel dipakai hanya untuk menjalankan layanan CoreStay dan dipisahkan per klien. Jaga kerahasiaan password Anda. Untuk permintaan terkait data, hubungi admin CoreStay.
        </Menu>
        <form method="post" action="/api/logout">
          <button style={{ ...rowStyle, border: 0, background: "none", font: "inherit" }}>
            <Isi icon={LogOut} color={GREEN} title="Keluar Akun" sub="Anda perlu login kembali nantinya untuk menggunakan beberapa layanan" />
          </button>
        </form>
      </div>
    </Shell>
  );
}
