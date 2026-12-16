import css from "@/app/home.module.css";

export const jakartaDate = () =>
  new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

// Kerangka bersama: header, isi, dan menu bawah (sama di HP dan desktop).
export default function Shell({ hotel, children }: { hotel: string; active?: string; children: React.ReactNode }) {
  return (
    <div className={css.page}>
      <header className={css.head}>
        <div className={css.headIn}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-icon.png" alt="CoreStay" width={44} height={44} />
          <div><h1>{hotel}</h1><small>{jakartaDate()}</small></div>
          <form method="post" action="/api/logout"><button className={css.out} aria-label="Keluar">⎋</button></form>
        </div>
      </header>
      <main className={css.main}>{children}</main>
    </div>
  );
}
