import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import { currentUser, tenantInfo } from "@/lib/data";
import css from "../home.module.css";

export const metadata = { title: "Aktivitas · CoreStay" };

export default async function Aktivitas() {
  const s = await currentUser(); if (!s) redirect("/login");
  const t = await tenantInfo(s.tid); if (!t) redirect("/login");
  return (
    <Shell hotel={t.name} active="Aktivitas">
      <h2 style={{ margin: 0 }}>Aktivitas</h2>
      <div className={css.empty}>Fitur ini segera hadir. Kabar terbaru dari semua aplikasi akan muncul di sini.</div>
    </Shell>
  );
}
