// GET /api/health — Lebenszeichen der App für Betrieb und Pipeline.
// Der Endpunkt funktioniert ohne Secrets und externe API-Aufrufe.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({
    status: "ok",
    commit: process.env.GIT_SHA,
    time: new Date().toISOString(),
  });
}