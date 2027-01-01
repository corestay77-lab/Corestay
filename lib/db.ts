import { neon } from "@neondatabase/serverless";

// Sama dengan lib/hris/db.ts: terima DATABASE_URL atau POSTGRES_URL, agar semua aplikasi memakai database yang sama.
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) throw new Error("DATABASE_URL belum diisi");
export const sql = neon(url);
