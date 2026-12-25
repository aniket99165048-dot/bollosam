/**
 * Flixivo Modular Source Registry (Option 2 — Direct Ad-Free HLS/MP4)
 * Connect only licensed, public-domain, Creative Commons, or self-owned CORS-enabled feeds.
 */
window.FlixivoSources = {
  // Optional metadata-only Cloudflare Worker URL (NEVER proxies video segments).
  // Leave empty ("") for direct browser manifest health checks.
  HEALTH_WORKER_URL: "",

  PROBE_TIMEOUT_MS: 3500,
  STALL_FAILOVER_MS: 9000,

  adapters: [
    {
      id: "hls-primary-adaptive",
      name: "Primary Adaptive HLS",
      group: "Direct HLS (Ad-Free)",
      lang: "English",
      quality: "Auto HD",
      kind: "hls",
      codecHint: "avc1",
      async resolve(ctx) {
        // Replace with your authorized stream resolver (e.g. Supabase catalog lookup by ctx.id/season/episode)
        return {
          url: "https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8",
          kind: "hls",
          subtitles: []
        };
      }
    },
    {
      id: "hls-backup-adaptive",
      name: "Backup HLS Mirror",
      group: "Direct HLS (Ad-Free)",
      lang: "English",
      quality: "1080p",
      kind: "hls",
      codecHint: "avc1",
      async resolve(ctx) {
        // Wire to your secondary authorized CDN or backup manifest origin
        return {
          url: "https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8",
          kind: "hls",
          subtitles: []
        };
      }
    }
    // Scale cleanly to 15-40+ grouped adapters across "Direct HLS (Ad-Free)",
    // "Multi-Audio / Dubbed", "Anime Sub / Dub", and "Direct MP4"
  ]
};
