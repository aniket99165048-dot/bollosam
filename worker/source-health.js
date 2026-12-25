const ALLOWED_HOSTS = new Set([
  "devstreaming-cdn.apple.com"
  // Add only your own authorized/licensed stream hostnames here
]);

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    const reqUrl = new URL(request.url);
    const targetRaw = reqUrl.searchParams.get("url") || "";

    let target;
    try {
      target = new URL(targetRaw);
    } catch {
      return json({ ok: false, error: "Invalid URL" }, 400);
    }

    if (target.protocol !== "https:" || !ALLOWED_HOSTS.has(target.hostname)) {
      return json({ ok: false, error: "Host not allowlisted" }, 403);
    }

    const start = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);

    try {
      const res = await fetch(target.href, { method: "HEAD", signal: controller.signal });
      return json({ ok: res.ok, status: res.status, latencyMs: Date.now() - start });
    } catch {
      return json({ ok: false, status: 504, latencyMs: Date.now() - start });
    } finally {
      clearTimeout(timer);
    }
  }
};

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "https://flixivo.vercel.app",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Cache-Control": "public, max-age=30"
  };
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders() }
  });
}
