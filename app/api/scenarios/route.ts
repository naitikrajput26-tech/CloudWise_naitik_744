import { db } from "../../../lib/db.ts";
import { estimate, parse } from "../../../lib/engine.ts";
export const dynamic = "force-dynamic";
export async function POST(req:Request) {
  let input;
  try { input=parse(await req.json()); } catch (e) { return Response.json({error:(e as Error).message},{status:400}); }
  try {
    const data=JSON.stringify({input,result:estimate(input)});
    const [row]=await db()`insert into scenarios (data) values (${data}::jsonb) returning id`;
    return Response.json({id:row.id},{status:201});
  } catch (e) { console.error(e); return Response.json({error:"Could not save. Check the database settings."},{status:503}); }
}
export async function GET() {
  try { return Response.json(await db()`select id, data->'input'->>'name' as name, created_at from scenarios order by created_at desc limit 50`); }
  catch (e) { console.error(e); return Response.json({error:"Database unavailable."},{status:503}); }
}
