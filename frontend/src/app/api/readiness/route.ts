const API_URL = process.env.API_URL?.replace(/\/$/, "");

export async function GET(request: Request) {
  let ready = false;

  if (API_URL) {
    try {
      const response = await fetch(`${API_URL}/health/ready`, {
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(5_000)]),
      });
      if (response.status === 200 && response.headers.get("content-type")?.includes("application/json")) {
        const body = await response.json();
        ready = body?.status === "ready";
      }
    } catch {
      // The API may still be starting.
    }
  }

  return Response.json({ ready }, {
    status: ready ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
