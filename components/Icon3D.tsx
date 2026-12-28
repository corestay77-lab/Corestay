import { useId } from "react";

export type IconName = "hris" | "finance" | "crm" | "ops" | "budget" | "team" | "home" | "lock" | "layanan" | "aktivitas" | "profil" | "purchasing" | "fnb" | "fo";
const COLORS: Record<IconName, [string, string]> = {
  hris: ["#F08BAE", "#C2396B"], finance: ["#6FA0F5", "#2F5FC4"], crm: ["#F5B84B", "#C77C0A"], ops: ["#A58BF0", "#6444C0"],
  budget: ["#4CC3A0", "#127A5C"], team: ["#7C8DB0", "#35466E"], home: ["#5FB6C0", "#1F6F7E"], lock: ["#C5CBD6", "#737D90"],
  purchasing: ["#F2A65A", "#B8651B"], fnb: ["#F08A6B", "#C2452B"], fo: ["#6FA0F5", "#2F5FC4"], layanan: ["#6FA0F5", "#2F5FC4"], aktivitas: ["#F5B84B", "#C77C0A"], profil: ["#A58BF0", "#6444C0"],
};

// Ikon bergaya 3D: gradasi, lapisan bayangan, dan kilap. Tidak butuh file gambar.
export default function Icon3D({ name, size = 48 }: { name: IconName; size?: number }) {
  const id = useId(), [a, b] = COLORS[name], f = `url(#${id})`;
  const art: Record<IconName, React.ReactNode> = {
    hris: <><circle cx="32" cy="15" r="7" fill={b} /><path d="M23 39c0-10 4-15 10-15s11 5 11 15z" fill={b} /><circle cx="18" cy="16" r="9" fill={f} /><path d="M4 42c0-11 6-16 14-16s14 5 14 16z" fill={f} /><circle cx="15" cy="13" r="2.5" fill="#fff8" /></>,
    finance: <><rect x="11" y="6" width="25" height="18" rx="4" fill="#E8EEF8" /><rect x="5" y="15" width="38" height="28" rx="8" fill={b} /><rect x="5" y="12" width="38" height="27" rx="8" fill={f} /><rect x="27" y="21" width="18" height="11" rx="5" fill={b} /><circle cx="34" cy="26.5" r="3" fill="#fff" /></>,
    crm: <>{[[5, 27], [18, 18], [31, 9]].map(([x, y]) => <g key={x}><path d={`M${x + 9} ${y}l4 -3v${42 - y}l-4 3z`} fill={b} /><path d={`M${x} ${y}l4 -3h9l-4 3z`} fill={a} /><rect x={x} y={y} width="9" height={42 - y} rx="1" fill={f} /></g>)}</>,
    ops: <><rect x="4" y="35" width="40" height="8" rx="4" fill={b} /><path d="M7 35c0-23 34-23 34 0z" fill={f} /><rect x="21" y="11" width="6" height="8" rx="2" fill={b} /><circle cx="24" cy="10" r="5" fill={f} /><path d="M12 30c1-8 6-11 10-12-4 3-7 7-7 12z" fill="#fff8" /></>,
    budget: <>{[35, 26, 17].map((y) => <g key={y}><ellipse cx="24" cy={y + 4} rx="17" ry="7" fill={b} /><ellipse cx="24" cy={y} rx="17" ry="7" fill={f} /></g>)}<ellipse cx="24" cy="17" rx="9" ry="3.5" fill="#fff6" /></>,
    team: <g transform="rotate(-45 24 24)"><path d="M22 22h23v7h-5v6h-6v-6H22z" fill={b} /><circle cx="14" cy="26" r="12" fill={b} /><path d="M22 20h23v7H22z" fill={f} /><circle cx="14" cy="23" r="12" fill={f} /><circle cx="11" cy="23" r="4" fill="#fff" /></g>,
    home: <><rect x="10" y="21" width="28" height="22" rx="4" fill="#DCE6EC" /><rect x="8" y="19" width="28" height="22" rx="4" fill="#fff" /><rect x="18" y="27" width="10" height="14" rx="3" fill={f} /><path d="M3 25L24 7l21 18v3H3z" fill={b} /><path d="M3 24L24 5l21 19z" fill={f} /></>,
    fo: <><rect x="6" y="14" width="36" height="26" rx="5" fill={b} /><rect x="6" y="11" width="36" height="26" rx="5" fill={f} /><circle cx="17" cy="22" r="4" fill="#fff" /><path d="M10 33v-3q0-3 4-3h6q4 0 4 3v3z" fill="#fff" /><rect x="28" y="19" width="10" height="3" rx="1.5" fill="#fff9" /><rect x="28" y="25" width="10" height="3" rx="1.5" fill="#fff9" /></>,
    fnb: <><ellipse cx="24" cy="38" rx="19" ry="5" fill={b} /><path d="M5 34c0-12 8-20 19-20s19 8 19 20z" fill={f} /><rect x="22" y="8" width="4" height="7" rx="2" fill={b} /><circle cx="24" cy="8" r="3.5" fill={f} /><path d="M11 30c1-6 4-10 9-12-3 3-5 7-5 12z" fill="#fff6" /></>,
    purchasing: <><path d="M4 18l20-9 20 9v22L24 46 4 40z" fill={b} /><path d="M4 16L24 6l20 10-20 10z" fill={f} /><path d="M24 26v20" stroke="#fff6" strokeWidth="2" /><path d="M14 11l20 10v8l-6-3v-6L8 14z" fill="#fff5" /></>,
    layanan: <><rect x="6" y="6" width="16" height="16" rx="5" fill={f} /><rect x="26" y="6" width="16" height="16" rx="5" fill={b} /><rect x="6" y="26" width="16" height="16" rx="5" fill={b} /><rect x="26" y="26" width="16" height="16" rx="5" fill={f} /></>,
    aktivitas: <><circle cx="24" cy="26" r="19" fill={b} /><circle cx="24" cy="23" r="19" fill={f} /><path d="M24 12v11l8 5" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>,
    profil: <><path d="M7 46c0-11 7-16 17-16s17 5 17 16z" fill={b} /><circle cx="24" cy="18" r="10" fill={b} /><path d="M7 43c0-11 7-16 17-16s17 5 17 16z" fill={f} /><circle cx="24" cy="15" r="10" fill={f} /></>,
    lock: <><path d="M15 24v-8a9 9 0 0 1 18 0v8" fill="none" stroke={b} strokeWidth="5" /><rect x="8" y="23" width="32" height="21" rx="7" fill={b} /><rect x="8" y="21" width="32" height="20" rx="7" fill={f} /><circle cx="24" cy="31" r="4" fill="#fff" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ flex: "none", filter: `drop-shadow(0 4px 3px ${b}55)` }}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      {art[name]}
    </svg>
  );
}
