// api/resolve.js
// Backend Direct HLS (.m3u8) Aggregator & Live Source Verifier for Flixivo
// Configure 1 or more free extractor endpoints in Vercel Environment Variables:
//   PROVIDER_1_URL, PROVIDER_2_URL, PROVIDER_3_URL, ... or STREAM_PROVIDERS (comma-separated)
// Optional: HLS_PROXY_BASE (e.g. your Cloudflare Worker URL) to offload video bandwidth from Vercel.

function getConfiguredProviders() {
  const list = [];
  for (let i = 1; i <= 10; i++) {
    const val = process.env[`PROVIDER_${i}_URL`];
    if (val && val.trim()) list.push(val.trim().replace(/\/+$/, ""));
  }
  if (process.env.STREAM_PROVIDERS) {
    for (const entry of process.env.STREAM_PROVIDERS.split(",")) {
      const clean = entry.trim().replace(/\/+$/, "");
      if (clean && !list.includes(clean)) list.push(clean);
    }
  }
  return list;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function buildProviderEndpoint(base, { type, id, s, e }) {
  if (base.includes("{id}")) {
    return base
      .replace(/\{type\}/g, encodeURIComponent(type))
      .replace(/\{id\}/g, encodeURIComponent(id))
      .replace(/\{s\}/g, encodeURIComponent(s || "1"))
      .replace(/\{e\}/g, encodeURIComponent(e || "1"));
  }
  return type === "tv"
    ? `${base}/tv/${encodeURIComponent(id)}/${encodeURIComponent(s || "1")}/${encodeURIComponent(e || "1")}`
    : `${base}/movie/${encodeURIComponent(id)}`;
}

function normalizeProviderResponse(data, providerIndex) {
  const sources = [];
  const subtitles = [];
  const defaultHeaders = (data && data.headers) || {};
  const defaultReferer = defaultHeaders.Referer || defaultHeaders.referer || "";
  const defaultOrigin = defaultHeaders.Origin || defaultHeaders.origin || "";

  const rawList = []
    .concat(Array.isArray(data?.sources) ? data.sources : [])
    .concat(Array.isArray(data?.streams) ? data.streams : [])
    .concat(
      data?.stream?.playlist
        ? [{ url: data.stream.playlist, quality: "Auto", headers: data.stream.headers }]
        : []
    )
    .concat(data?.url ? [{ url: data.url, quality: data.quality || "Auto" }] : []);

  for (const item of rawList) {
    const streamUrl = item?.url || item?.file || item?.playlist;
    if (!streamUrl || typeof streamUrl !== "string") continue;
    const isHls =
      item?.isM3U8 === true ||
      item?.type === "hls" ||
      streamUrl.toLowerCase().includes(".m3u8");
    const isMp4 = item?.type === "mp4" || streamUrl.toLowerCase().includes(".mp4");
    if (!isHls && !isMp4) continue;

    const itemHeaders = item?.headers || {};
    sources.push({
      name:
        item?.label ||
        item?.name ||
        `Direct ${providerIndex + 1}${item?.quality ? ` (${item.quality})` : ""}`,
      quality: item?.quality || (isHls ? "Auto" : "HD"),
      type: isHls ? "m3u8" : "mp4",
      url: streamUrl,
      referer: itemHeaders.Referer || itemHeaders.referer || defaultReferer,
      origin: itemHeaders.Origin || itemHeaders.origin || defaultOrigin,
    });
  }

  const rawSubs = []
    .concat(Array.isArray(data?.subtitles) ? data.subtitles : [])
    .concat(Array.isArray(data?.captions) ? data.captions : []);

  for (const sub of rawSubs) {
    const subUrl = sub?.url || sub?.file;
    if (!subUrl || typeof subUrl !== "string") continue;
    subtitles.push({
      url: subUrl,
      lang: sub?.lang || sub?.label || sub?.language || "English",
    });
  }

  return { sources, subtitles };
}

async function verifyStream(candidate) {
  const start = Date.now();
  try {
    const headers = {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    };
    if (candidate.referer) headers.Referer = candidate.referer;
    if (candidate.origin) headers.Origin = candidate.origin;

    const res = await fetchWithTimeout(
      candidate.url,
      { method: candidate.type === "mp4" ? "HEAD" : "GET", headers },
      4500
    );
    if (!res.ok) return null;

    if (candidate.type === "m3u8") {
      const text = await res.text();
      if (!text.includes("#EXTM3U")) return null;
    }

    return {
      ...candidate,
      latency: Date.now() - start,
    };
  } catch (_) {
    return null;
  }
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") return res.status(204).end();

  const { type = "movie", id, s = "1", e = "1" } = req.query || {};
  if (!id || !/^\d+$/.test(String(id))) {
    return res.status(400).json({ ok: false, error: "Valid TMDB id is required" });
  }
  const cleanType = type === "tv" ? "tv" : "movie";
  const providers = getConfiguredProviders();
  const proxyBase = (process.env.HLS_PROXY_BASE || "/api/hls-proxy").replace(/\/+$/, "");

  if (!providers.length) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      ok: false,
      providersConfigured: 0,
      checked: 0,
      workingCount: 0,
      proxyBase,
      sources: [],
      subtitles: [],
      message: "No direct HLS providers configured yet (add PROVIDER_1_URL in Vercel Env Vars).",
    });
  }

  const candidates = [];
  const subtitles = [];
  const seenUrls = new Set();

  await Promise.allSettled(
    providers.map(async (base, idx) => {
      try {
        const endpoint = buildProviderEndpoint(base, { type: cleanType, id, s, e });
        const r = await fetchWithTimeout(
          endpoint,
          { headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" } },
          5500
        );
        if (!r.ok) return;
        const data = await r.json();
        const normalized = normalizeProviderResponse(data, idx);
        for (const src of normalized.sources) {
          if (!seenUrls.has(src.url)) {
            seenUrls.add(src.url);
            candidates.push(src);
          }
        }
        for (const sub of normalized.subtitles) {
          subtitles.push(sub);
        }
      } catch (_) {}
    })
  );

  // Live-verify every candidate stream concurrently and rank fastest working links first
  const verified = (await Promise.all(candidates.map((c) => verifyStream(c))))
    .filter(Boolean)
    .sort((a, b) => a.latency - b.latency);

  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
  return res.status(200).json({
    ok: verified.length > 0,
    providersConfigured: providers.length,
    checked: candidates.length,
    workingCount: verified.length,
    proxyBase,
    sources: verified,
    subtitles: subtitles.slice(0, 12),
  });
};
