// Menu bawah bersama: Beranda · Layanan · Aktivitas · Profil. Dipakai oleh halaman Next.js
// (components/BottomNav.tsx) dan oleh aplikasi HTML mandiri (Ops, CRM, Finance) lewat withNav().
export type Tab = "Beranda" | "Layanan" | "Aktivitas" | "Profil";
export const TABS: { label: Tab; href: string; icon: string }[] = [
  { label: "Beranda", href: "/", icon: "home" },
  { label: "Layanan", href: "/layanan", icon: "layanan" },
  { label: "Aktivitas", href: "/aktivitas", icon: "aktivitas" },
  { label: "Profil", href: "/profil", icon: "profil" },
];
const COL: Record<string, [string, string]> = { home: ["#5FB6C0", "#1F6F7E"], layanan: ["#6FA0F5", "#2F5FC4"], aktivitas: ["#F5B84B", "#C77C0A"], profil: ["#A58BF0", "#6444C0"] };
const ART = (n: string, f: string, b: string) => ({
  home: `<rect x="10" y="21" width="28" height="22" rx="4" fill="#DCE6EC"/><rect x="8" y="19" width="28" height="22" rx="4" fill="#fff"/><rect x="18" y="27" width="10" height="14" rx="3" fill="${f}"/><path d="M3 25L24 7l21 18v3H3z" fill="${b}"/><path d="M3 24L24 5l21 19z" fill="${f}"/>`,
  layanan: `<rect x="6" y="6" width="16" height="16" rx="5" fill="${f}"/><rect x="26" y="6" width="16" height="16" rx="5" fill="${b}"/><rect x="6" y="26" width="16" height="16" rx="5" fill="${b}"/><rect x="26" y="26" width="16" height="16" rx="5" fill="${f}"/>`,
  aktivitas: `<circle cx="24" cy="26" r="19" fill="${b}"/><circle cx="24" cy="23" r="19" fill="${f}"/><path d="M24 12v11l8 5" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  profil: `<path d="M7 46c0-11 7-16 17-16s17 5 17 16z" fill="${b}"/><circle cx="24" cy="18" r="10" fill="${b}"/><path d="M7 43c0-11 7-16 17-16s17 5 17 16z" fill="${f}"/><circle cx="24" cy="15" r="10" fill="${f}"/>`,
} as Record<string, string>)[n];
export const iconSvg = (n: string) => {
  const [a, b] = COL[n], id = "nb" + n;
  return `<svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true" style="filter:drop-shadow(0 4px 3px ${b}55)"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${ART(n, `url(#${id})`, b)}</svg>`;
};
export const NAV_CSS = `#csbn{position:fixed;z-index:60;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));max-width:560px;margin:0 auto;display:flex;justify-content:space-around;padding:10px 4px;border-radius:26px;background:#fff;box-shadow:0 8px 24px rgba(20,35,58,.22);font:11px system-ui,"Plus Jakarta Sans",sans-serif}
#csbn a{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:64px;color:#4f5b70;text-decoration:none}
#csbn a span{display:flex;opacity:.55}
#csbn a[aria-current]{color:#1f6f7e;font-weight:700}
#csbn a[aria-current] span{opacity:1}`;
export const activeTab = (path: string): Tab | null => {
  if (path === "/") return "Beranda";
  if (path.startsWith("/aktivitas")) return "Aktivitas";
  if (path.startsWith("/profil")) return "Profil";
  if (path.startsWith("/executive")) return "Beranda";
  if (["/layanan", "/hris", "/budget", "/team", "/m/", "/ops", "/crm", "/finance", "/purchasing", "/fnb", "/fo"].some((p) => path === p || path.startsWith(p + (p.endsWith("/") ? "" : "/")) || path.startsWith(p))) return "Layanan";
  return null; // login, daftar, setup, admin, absen, dan halaman lain: tanpa menu
};
// Untuk aplikasi HTML mandiri: sisipkan menu sebelum </body>, geser tombol melayang bawaan ke atas menu.
export function withNav(html: string, active: Tab) {
  const links = TABS.map((t) => `<a href="${t.href}"${t.label === active ? ' aria-current="page"' : ""}><span>${iconSvg(t.icon)}</span>${t.label}</a>`).join("");
  const extra = `body{padding-bottom:96px}#cs-nav{display:none!important}#cs-hotel,#cs-sync{bottom:calc(88px + env(safe-area-inset-bottom,0px))!important}`;
  return html.replace("</body>", () => `<style>${NAV_CSS}${extra}</style><nav id="csbn" aria-label="Menu utama">${links}</nav></body>`);
}
