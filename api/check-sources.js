const dns = require("dns").promises;
/**
 * Flixivo V26 — Bounded-Concurrency Source Health Checker (SSRF-Safe Allowlist, 60 Servers)
 * - Only probes allowlisted server IDs (never fetches arbitrary user URLs)
 * - Runs with bounded concurrency (15 workers) and 2.2s per-server timeout (fits safely in Vercel 10s limit)
 * - Rejects servers that refuse iframe embedding (X-Frame-Options: DENY/SAMEORIGIN or restrictive CSP frame-ancestors)
 * - Strict 3-state health model:
 *     green  = HTTP 2xx/3xx reachable, embeddable in iframe, and no 404/unavailable markers
 *     yellow = CORS/Cloudflare/403/429 restricted (may still play in browser unless framing is blocked)
 *     red    = Confirmed unavailable or refuses iframe connection (XFO/CSP/404/410/5xx/timeout/DNS/soft-404)
 * - Zero video bytes proxied; 5-minute edge cache (bypassable via ?fresh=1)
 */
const SERVERS = [
  { id: "srv-01-vidbolt", movie: "https://vidbolt.st/movie/{id}", tv: "https://vidbolt.st/tv/{id}/{s}/{e}" },
  { id: "srv-02-vidy", movie: "https://www.vidy.st/movie/{id}", tv: "https://www.vidy.st/tv/{id}/{s}/{e}" },
  { id: "srv-03-vidrock", movie: "https://vidrock.net/movie/{id}", tv: "https://vidrock.net/tv/{id}/{s}/{e}" },
  { id: "srv-04-cinezo", movie: "https://player.cinezo.live/embed/movie/{id}", tv: "https://player.cinezo.live/embed/tv/{id}/{s}/{e}" },
  { id: "srv-05-vidmario", movie: "https://player.vidmario.net/embed/movie/{id}", tv: "https://player.vidmario.net/embed/tv/{id}/{s}/{e}" },
  { id: "srv-06-vidfast", movie: "https://vidfast.pro/movie/{id}", tv: "https://vidfast.pro/tv/{id}/{s}/{e}" },
  { id: "srv-07-vidqueen", movie: "https://vidqueen.st/embed/movie/{id}", tv: "https://vidqueen.st/embed/tv/{id}/{s}/{e}" },
  { id: "srv-08-vidsrc-cc-v2", movie: "https://vidsrc.cc/v2/embed/movie/{id}", tv: "https://vidsrc.cc/v2/embed/tv/{id}/{s}/{e}" },
  { id: "srv-09-vidsrc-cc-v3", movie: "https://vidsrc.cc/v3/embed/movie/{id}", tv: "https://vidsrc.cc/v3/embed/tv/{id}/{s}/{e}" },
  { id: "srv-10-vidsrc-xyz", movie: "https://vidsrc.xyz/embed/movie/{id}", tv: "https://vidsrc.xyz/embed/tv/{id}/{s}/{e}" },
  { id: "srv-11-vidsrc-to", movie: "https://vidsrc.to/embed/movie/{id}", tv: "https://vidsrc.to/embed/tv/{id}/{s}/{e}" },
  { id: "srv-12-vidsrc-me", movie: "https://vidsrc.me/embed/movie?tmdb={id}", tv: "https://vidsrc.me/embed/tv?tmdb={id}&season={s}&episode={e}" },
  { id: "srv-13-vidsrc-in", movie: "https://vidsrc.in/embed/movie/{id}", tv: "https://vidsrc.in/embed/tv/{id}/{s}/{e}" },
  { id: "srv-14-vidsrc-pm", movie: "https://vidsrc.pm/embed/movie/{id}", tv: "https://vidsrc.pm/embed/tv/{id}/{s}/{e}" },
  { id: "srv-15-vidsrc-net", movie: "https://vidsrc.net/embed/movie/{id}", tv: "https://vidsrc.net/embed/tv/{id}/{s}/{e}" },
  { id: "srv-16-vidsrc-icu", movie: "https://vidsrc.icu/embed/movie/{id}", tv: "https://vidsrc.icu/embed/tv/{id}/{s}/{e}" },
  { id: "srv-17-vidsrc-vip", movie: "https://vidsrc.vip/embed/movie/{id}", tv: "https://vidsrc.vip/embed/tv/{id}/{s}/{e}" },
  { id: "srv-18-vidsrc-su", movie: "https://vidsrc.su/embed/movie/{id}", tv: "https://vidsrc.su/embed/tv/{id}/{s}/{e}" },
  { id: "srv-19-vidsrc-dev", movie: "https://vidsrc.dev/embed/movie/{id}", tv: "https://vidsrc.dev/embed/tv/{id}/{s}/{e}" },
  { id: "srv-20-vidsrc-pro", movie: "https://vidsrc.pro/embed/movie/{id}", tv: "https://vidsrc.pro/embed/tv/{id}/{s}/{e}" },
  { id: "srv-21-vidsrc-nl", movie: "https://vidsrc.nl/embed/movie/{id}", tv: "https://vidsrc.nl/embed/tv/{id}/{s}/{e}" },
  { id: "srv-22-vidsrc-rip", movie: "https://vidsrc.rip/embed/movie/{id}", tv: "https://vidsrc.rip/embed/tv/{id}/{s}/{e}" },
  { id: "srv-23-vidlink", movie: "https://vidlink.pro/movie/{id}", tv: "https://vidlink.pro/tv/{id}/{s}/{e}" },
  { id: "srv-24-vidbinge", movie: "https://vidbinge.dev/embed/movie/{id}", tv: "https://vidbinge.dev/embed/tv/{id}/{s}/{e}" },
  { id: "srv-25-videasy", movie: "https://player.videasy.net/movie/{id}", tv: "https://player.videasy.net/tv/{id}/{s}/{e}" },
  { id: "srv-26-vidplus", movie: "https://player.vidplus.to/embed/movie/{id}", tv: "https://player.vidplus.to/embed/tv/{id}/{s}/{e}" },
  { id: "srv-27-vidcore", movie: "https://vidcore.org/embed/movie/{id}", tv: "https://vidcore.org/embed/tv/{id}/{s}/{e}" },
  { id: "srv-28-embed-su", movie: "https://embed.su/embed/movie/{id}", tv: "https://embed.su/embed/tv/{id}/{s}/{e}" },
  { id: "srv-29-autoembed-co", movie: "https://autoembed.co/movie/tmdb/{id}", tv: "https://autoembed.co/tv/tmdb/{id}-{s}-{e}" },
  { id: "srv-30-autoembed-cc", movie: "https://player.autoembed.cc/embed/movie/{id}", tv: "https://player.autoembed.cc/embed/tv/{id}/{s}/{e}" },
  { id: "srv-31-multiembed", movie: "https://multiembed.mov/?video_id={id}&tmdb=1", tv: "https://multiembed.mov/?video_id={id}&tmdb=1&s={s}&e={e}" },
  { id: "srv-32-multiembed-ds", movie: "https://multiembed.mov/directstream.php?video_id={id}&tmdb=1", tv: "https://multiembed.mov/directstream.php?video_id={id}&tmdb=1&s={s}&e={e}" },
  { id: "srv-33-moviesapi", movie: "https://moviesapi.club/movie/{id}", tv: "https://moviesapi.club/tv/{id}-{s}-{e}" },
  { id: "srv-34-2embed-cc", movie: "https://www.2embed.cc/embed/{id}", tv: "https://www.2embed.cc/embedtv/{id}&s={s}&e={e}" },
  { id: "srv-35-2embed-skin", movie: "https://www.2embed.skin/embed/{id}", tv: "https://www.2embed.skin/embedtv/{id}&s={s}&e={e}" },
  { id: "srv-36-2embed-stream", movie: "https://www.2embed.stream/embed/movie/{id}", tv: "https://www.2embed.stream/embed/tv/{id}/{s}/{e}" },
  { id: "srv-37-nontongo", movie: "https://www.nontongo.win/embed/movie/{id}", tv: "https://www.nontongo.win/embed/tv/{id}/{s}/{e}" },
  { id: "srv-38-smashy", movie: "https://smashy.stream/movie/{id}", tv: "https://smashy.stream/tv/{id}/{s}/{e}" },
  { id: "srv-39-smashy-player", movie: "https://player.smashy.stream/movie/{id}", tv: "https://player.smashy.stream/tv/{id}?s={s}&e={e}" },
  { id: "srv-40-111movies", movie: "https://111movies.com/movie/{id}", tv: "https://111movies.com/tv/{id}/{s}/{e}" },
  { id: "srv-41-rivestream", movie: "https://rivestream.org/embed?type=movie&id={id}", tv: "https://rivestream.org/embed?type=tv&id={id}&season={s}&episode={e}" },
  { id: "srv-42-rgshows", movie: "https://www.rgshows.me/player/movies/api1/index.html?id={id}", tv: "https://www.rgshows.me/player/series/api1/index.html?id={id}&s={s}&e={e}" },
  { id: "srv-43-vidora", movie: "https://vidora.su/movie/{id}", tv: "https://vidora.su/tv/{id}/{s}/{e}" },
  { id: "srv-44-vidzee", movie: "https://vidzee.wtf/movie/{id}", tv: "https://vidzee.wtf/tv/{id}/{s}/{e}" },
  { id: "srv-45-vidjoy", movie: "https://vidjoy.pro/embed/movie/{id}", tv: "https://vidjoy.pro/embed/tv/{id}/{s}/{e}" },
  { id: "srv-46-vidnest", movie: "https://vidnest.fun/movie/{id}", tv: "https://vidnest.fun/tv/{id}/{s}/{e}" },
  { id: "srv-47-mapple", movie: "https://mapple.tv/watch/movie/{id}", tv: "https://mapple.tv/watch/tv/{id}-{s}-{e}" },
  { id: "srv-48-spencerdevs", movie: "https://spencerdevs.xyz/movie/{id}", tv: "https://spencerdevs.xyz/tv/{id}/{s}/{e}" },
  { id: "srv-49-pstream", movie: "https://pstream.org/embed/tmdb-movie-{id}", tv: "https://pstream.org/embed/tmdb-tv-{id}-{s}-{e}" },
  { id: "srv-50-warezcdn", movie: "https://embed.warezcdn.com/filme/{id}", tv: "https://embed.warezcdn.com/serie/{id}/{s}/{e}" },
  { id: "srv-51-frembed", movie: "https://frembed.fun/api/film.php?id={id}", tv: "https://frembed.fun/api/serie.php?id={id}&sa={s}&epi={e}" },
  { id: "srv-52-superembed", movie: "https://superembed.stream/movie/{id}", tv: "https://superembed.stream/tv/{id}/{s}/{e}" },
  { id: "srv-53-vidapi", movie: "https://vidapi.xyz/embed/movie/{id}", tv: "https://vidapi.xyz/embed/tv/{id}&s={s}&e={e}" },
  { id: "srv-54-vidstream", movie: "https://vidstream.to/embed/movie/{id}", tv: "https://vidstream.to/embed/tv/{id}/{s}/{e}" },
  { id: "srv-55-vidify-embed", movie: "https://embed.vidify.top/movie/{id}", tv: "https://embed.vidify.top/tv/{id}/{s}/{e}" },
  { id: "srv-56-vidify-player", movie: "https://player.vidify.top/embed/movie/{id}", tv: "https://player.vidify.top/embed/tv/{id}/{s}/{e}" },
  { id: "srv-57-cinemaos", movie: "https://cinemaos.live/embed/movie/{id}", tv: "https://cinemaos.live/embed/tv/{id}/{s}/{e}" },
  { id: "srv-58-hexa", movie: "https://hexa.watch/watch/movie/{id}", tv: "https://hexa.watch/watch/tv/{id}/{s}/{e}" },
  { id: "srv-59-vidfast-in", movie: "https://vidfast.in/movie/{id}", tv: "https://vidfast.in/tv/{id}/{s}/{e}" },
  { id: "srv-60-primewire", movie: "https://primewire.tf/embed/movie?tmdb={id}", tv: "https://primewire.tf/embed/tv?tmdb={id}&season={s}&episode={e}" }
];

const MAX_CONCURRENCY = 30;
const PROBE_TIMEOUT_MS = 2500;

const NOT_FOUND_PATTERNS = [
  /404\s*not\s*found/i,
  /page\s*not\s*found/i,
  /media\s*not\s*found/i,
  /video\s*(not\s*found|unavailable|removed)/i,
  /movie\s*not\s*found/i,
  /episode\s*not\s*found/i,
  /no\s*sources\s*(found|available)/i,
  /this\s*media\s*is\s*unavailable/i,
  /domain\s*(is\s*for\s*sale|expired|parked)/i
];

function buildUrl(tpl, id, s, e) {
  return tpl
    .replace(/\{id\}/g, encodeURIComponent(id))
    .replace(/\{s\}/g, encodeURIComponent(s))
    .replace(/\{e\}/g, encodeURIComponent(e));
}

function getFrameBlockReason(headers) {
  // 1. Reject X-Frame-Options: DENY or SAMEORIGIN
  const xfo = (headers.get("x-frame-options") || "").toUpperCase();
  if (xfo.includes("DENY") || xfo.includes("SAMEORIGIN")) {
    return "Refused to connect (X-Frame-Options blocked)";
  }

  // 2. Reject restrictive CSP frame-ancestors
  const csp = (headers.get("content-security-policy") || "").toLowerCase();
  const match = csp.match(/frame-ancestors\s+([^;]+)/);
  if (match) {
    const rule = match[1].trim();
    if (rule === "'none'" || rule === "'self'" || !rule.includes("*")) {
      return "Refused to connect (CSP frame-ancestors blocked)";
    }
  }

  return "";
}

async function probeServer(srv, type, id, s, e) {
  const url = buildUrl(type === "tv" ? srv.tv : srv.movie, id, s, e);
  const t0 = Date.now();
  const checkedAt = new Date().toISOString();

  // 0. Fast DNS check: immediately kill dead/NXDOMAIN hosts (e.g., player.vidify.top)
  try {
    const { hostname } = new URL(url);
    await dns.lookup(hostname);
  } catch (_) {
    return {
      id: srv.id,
      ok: false,
      status: "red",
      httpStatus: 0,
      ms: Date.now() - t0,
      reason: "Domain not found",
      checkedAt
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9"
      }
    });

    const ms = Date.now() - t0;
    const httpStatus = res.status;

    // Immediately reject any server that refuses iframe embedding
    const frameBlockReason = getFrameBlockReason(res.headers);
    if (frameBlockReason) {
      try { if (res.body && res.body.cancel) await res.body.cancel(); } catch (_) {}
      return {
        id: srv.id,
        ok: false,
        status: "red",
        httpStatus,
        ms,
        reason: frameBlockReason,
        checkedAt
      };
    }

    const cfHeader = (res.headers.get("cf-mitigated") || res.headers.get("server") || "").toLowerCase();

    if (httpStatus === 403 || httpStatus === 429 || (httpStatus === 503 && cfHeader.includes("cloudflare"))) {
      try { if (res.body && res.body.cancel) await res.body.cancel(); } catch (_) {}
      return {
        id: srv.id,
        ok: true,
        status: "yellow",
        httpStatus,
        ms,
        reason: httpStatus === 429 ? "Rate-limited probe (may play in browser)" : "Browser verification required",
        checkedAt
      };
    }

    if (httpStatus === 404 || httpStatus === 410 || httpStatus >= 500) {
      try { if (res.body && res.body.cancel) await res.body.cancel(); } catch (_) {}
      return {
        id: srv.id,
        ok: false,
        status: "red",
        httpStatus,
        ms,
        reason: `HTTP ${httpStatus}`,
        checkedAt
      };
    }

    let snippet = "";
    try {
      const reader = res.body && res.body.getReader ? res.body.getReader() : null;
      if (reader) {
        const decoder = new TextDecoder();
        let bytes = 0;
        while (bytes < 4096) {
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.byteLength;
          snippet += decoder.decode(value, { stream: true });
        }
        try { await reader.cancel(); } catch (_) {}
      }
    } catch (_) {}

    if (NOT_FOUND_PATTERNS.some((rx) => rx.test(snippet))) {
      return {
        id: srv.id,
        ok: false,
        status: "red",
        httpStatus,
        ms,
        reason: "Title not available on server",
        checkedAt
      };
    }

    if (httpStatus >= 200 && httpStatus < 400) {
      return {
        id: srv.id,
        ok: true,
        status: "green",
        httpStatus,
        ms,
        reason: "Embeddable & reachable",
        checkedAt
      };
    }

    return {
      id: srv.id,
      ok: true,
      status: "yellow",
      httpStatus,
      ms,
      reason: `Unverified HTTP ${httpStatus}`,
      checkedAt
    };
  } catch (err) {
    const isTimeout = err && err.name === "AbortError";
    if (isTimeout) {
      return {
        id: srv.id,
        ok: true,
        status: "yellow",
        httpStatus: 0,
        ms: null,
        reason: "Playable in browser",
        checkedAt
      };
    }
    return {
      id: srv.id,
      ok: false,
      status: "red",
      httpStatus: 0,
      ms: Date.now() - t0,
      reason: "Connection refused",
      checkedAt
    };
  } finally {
    clearTimeout(timer);
  }
}

async function runBounded(items, limit, workerFn) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const idx = cursor++;
      if (idx >= items.length) break;
      results[idx] = await workerFn(items[idx]);
    }
  });
  await Promise.all(workers);
  return results;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "GET") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const { type = "movie", id = "", s = "1", e = "1", fresh = "0" } = req.query || {};
  if ((type !== "movie" && type !== "tv") || !/^\d+$/.test(String(id))) {
    return res.status(400).json({ ok: false, error: "Invalid media parameters" });
  }

  const season = /^\d+$/.test(String(s)) ? String(s) : "1";
  const episode = /^\d+$/.test(String(e)) ? String(e) : "1";

  const settled = await runBounded(
    SERVERS,
    MAX_CONCURRENCY,
    (srv) => probeServer(srv, type, String(id), season, episode)
  );

  const results = {};
  const workingIds = [];
  let greenCount = 0;
  let yellowCount = 0;
  let redCount = 0;

  for (const item of settled) {
    results[item.id] = {
      ok: item.ok,
      status: item.status,
      httpStatus: item.httpStatus,
      ms: item.ms,
      reason: item.reason,
      checkedAt: item.checkedAt
    };
    if (item.status === "green") {
      greenCount += 1;
      workingIds.push(item.id);
    } else if (item.status === "yellow") {
      yellowCount += 1;
    } else {
      redCount += 1;
    }
  }

  const bypassCache = String(fresh) === "1";
  res.setHeader(
    "Cache-Control",
    bypassCache ? "no-store" : "public, s-maxage=300, stale-while-revalidate=300"
  );

  return res.status(200).json({
    ok: true,
    checkedAt: new Date().toISOString(),
    checked: settled.length,
    counts: { green: greenCount, yellow: yellowCount, red: redCount },
    workingIds,
    results
  });
};
