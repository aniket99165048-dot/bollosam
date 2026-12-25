import { SOURCES } from "../js/sources-config.js";

async function isEmbeddable(url, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
      }
    });

    if (!res.ok) return false;

    // 1. Reject X-Frame-Options: DENY or SAMEORIGIN
    const xfo = (res.headers.get("x-frame-options") || "").toUpperCase();
    if (xfo.includes("DENY") || xfo.includes("SAMEORIGIN")) {
      return false;
    }

    // 2. Reject restrictive CSP frame-ancestors
    const csp = (res.headers.get("content-security-policy") || "").toLowerCase();
    const match = csp.match(/frame-ancestors\s+([^;]+)/);
    if (match) {
      const rule = match[1].trim();
      if (rule === "'none'" || rule === "'self'" || !rule.includes("*")) {
        return false;
      }
    }

    return true;
  } catch {
    // Rejects DNS errors, SSL errors, timeouts, and connection refused
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { id, type = "movie", s = "1", e = "1" } = req.query;

  if (!id) {
    return res.status(400).json({ error: "Missing required parameter: id" });
  }

  const season = Number(s) || 1;
  const episode = Number(e) || 1;

  // Check all sources concurrently
  const checks = await Promise.all(
    SOURCES.map(async (source, index) => {
      const url = source.getUrl(id, type, season, episode);
      const ok = await isEmbeddable(url, 3500);
      return ok ? index : -1;
    })
  );

  const workingIndexes = checks.filter((idx) => idx !== -1);

  // Cache on Vercel Edge for 5 minutes
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");

  return res.status(200).json({
    id,
    type,
    workingCount: workingIndexes.length,
    totalChecked: SOURCES.length,
    workingIndexes
  });
}
