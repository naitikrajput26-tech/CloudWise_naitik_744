export const dynamic = "force-dynamic";
export function GET() {
  return Response.json({roll_no:process.env.ROLL_NUMBER||"unset",problem:2,commit:process.env.VERCEL_GIT_COMMIT_SHA||"unknown"});
}
