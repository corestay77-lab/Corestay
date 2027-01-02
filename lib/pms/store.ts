import { makeStore } from "@/lib/hoteldoc";
const st = makeStore("pms_doc");
export const getDoc = st.getDoc, putDoc = st.putDoc;
