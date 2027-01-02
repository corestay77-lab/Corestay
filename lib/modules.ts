export const MODULES: Record<string, { name: string; short: string; icon: string; color: string; href: string; desc: string; ready: boolean }> = {
  hris: { name: "HRIS & Payroll", short: "HRIS", icon: "👥", color: "#ff7aa0", href: "/hris", desc: "Karyawan, absensi QR, jadwal, payroll, dan labor cost", ready: true },
  finance: { name: "Finance", short: "Finance", icon: "💰", color: "#3be0a8", href: "/finance", desc: "Invoice, piutang, utang, kas, dan laporan keuangan", ready: true },
  crm: { name: "Sales CRM", short: "CRM", icon: "🤝", color: "#6ea0ff", href: "/crm", desc: "Prospek, penawaran, kontrak, dan reputasi tamu", ready: true },
  ops: { name: "Ops · Housekeeping & Engineering", short: "Ops", icon: "🛎️", color: "#a98bff", href: "/ops", desc: "Status kamar, work order, preventive maintenance, utilitas", ready: true },
  purchasing: { name: "Purchasing & Inventory", short: "Gudang", icon: "📦", color: "#f2a65a", href: "/purchasing", desc: "Stok gudang, permintaan barang, pesanan ke supplier, penerimaan, dan pengeluaran", ready: true },
  fnb: { name: "F&B & Kitchen", short: "F&B", icon: "🍽️", color: "#e76f51", href: "/fnb", desc: "Menu dan resep, HPP dan food cost, penjualan harian, waste, dan acara banquet", ready: true },
  fo: { name: "Front Office & F&B", short: "FO & F&B", icon: "🛎️", color: "#3b82c4", href: "/fo", desc: "Reservasi, check-in dan check-out, outlet F&B, night audit, kalender kamar, folio tamu, okupansi, ADR, dan RevPAR", ready: true },
  budget: { name: "Hotel Budget", short: "Budget", icon: "📊", color: "#f5c04a", href: "/budget", desc: "Anggaran, proyeksi, dan laporan final", ready: true },
};
