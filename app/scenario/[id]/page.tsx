import { db } from "../../../lib/db.ts";
import Results from "../../results.tsx";
export const dynamic = "force-dynamic";
export default async function Page({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  let row;
  try { if (/^[0-9a-f-]{36}$/i.test(id)) [row]=await db()`select data, created_at from scenarios where id=${id}`; }
  catch { return <main className="p-6">The database is unavailable. Try again shortly.</main>; }
  if (!row) return <main className="p-6">No scenario has this link. <a className="underline" href="/">Create one</a></main>;
  return <main className="mx-auto max-w-4xl p-4"><h1 className="text-2xl font-bold mb-4">{row.data.input.name}</h1><Results r={row.data.result}/></main>;
}
