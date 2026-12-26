import { estimate, parse } from "../../../lib/engine.ts";
export async function POST(req:Request) {
  try { return Response.json(estimate(parse(await req.json()))); }
  catch (e) { return Response.json({error:(e as Error).message},{status:400}); }
}
