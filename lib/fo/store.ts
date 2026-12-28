import { makeStore } from "@/lib/hoteldoc";
export { resolveHotel } from "@/lib/hoteldoc";
export type { H } from "@/lib/hoteldoc";
const st = makeStore("fo_doc");
export const getDoc = st.getDoc, putDoc = st.putDoc;
