/**
 * Flixivo V26 — Scalable Source Registry (60 TMDB Embed Servers)
 * Classifications:
 *   "direct-hls"        -> Authorized direct .m3u8 played in first-party Ad-Free ArtPlayer + HLS.js
 *   "direct-mp4"        -> Authorized direct .mp4 played in first-party Ad-Free HTML5/ArtPlayer
 *   "third-party-embed" -> External iframe embed (verified via /api/check-sources before mount)
 *   "offline" | "unverified" | "unsupported"
 */
function makeEmbed(id, name, group, lang, quality, resolution, getUrl, sandbox = false) {
  return {
    id,
    name,
    group,
    lang,
    quality,
    resolution,
    format: "third-party-embed",
    kind: "embed",
    adFreeGuaranteed: false,
    sandbox,
    getUrl,
    health: { status: "yellow", latencyMs: null, reason: "Unchecked", checkedAt: null },
    async resolve(ctx) {
      return {
        url: getUrl(ctx.id, ctx.mediaType, ctx.season || 1, ctx.episode || 1),
        kind: "embed",
        format: "third-party-embed",
        sandbox
      };
    }
  };
}

const DEFAULT_ADAPTERS = [
  makeEmbed("srv-01-vidbolt", "Server 1", "Primary Fast Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidbolt.st/tv/${id}/${s}/${e}` : `https://vidbolt.st/movie/${id}`), false),
  makeEmbed("srv-02-vidy", "Server 2", "Primary Fast Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://www.vidy.st/tv/${id}/${s}/${e}` : `https://www.vidy.st/movie/${id}`), false),
  makeEmbed("srv-03-vidrock", "Server 3", "Primary Fast Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidrock.net/tv/${id}/${s}/${e}` : `https://vidrock.net/movie/${id}`), false),
  makeEmbed("srv-04-cinezo", "Server 4", "Primary Fast Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://player.cinezo.live/embed/tv/${id}/${s}/${e}` : `https://player.cinezo.live/embed/movie/${id}`), false),
  makeEmbed("srv-05-vidmario", "Server 5", "Primary Fast Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://player.vidmario.net/embed/tv/${id}/${s}/${e}` : `https://player.vidmario.net/embed/movie/${id}`), false),
  makeEmbed("srv-06-vidfast", "Server 6", "Primary Fast Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidfast.pro/tv/${id}/${s}/${e}` : `https://vidfast.pro/movie/${id}`), false),
  makeEmbed("srv-07-vidqueen", "Server 7", "Primary Fast Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidqueen.st/embed/tv/${id}/${s}/${e}` : `https://vidqueen.st/embed/movie/${id}`), false),
  makeEmbed("srv-08-vidsrc-cc-v2", "Server 8", "Primary Fast Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}` : `https://vidsrc.cc/v2/embed/movie/${id}`), false),
  makeEmbed("srv-09-vidsrc-cc-v3", "Server 9", "Primary Fast Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.cc/v3/embed/tv/${id}/${s}/${e}` : `https://vidsrc.cc/v3/embed/movie/${id}`), false),
  makeEmbed("srv-10-vidsrc-xyz", "Server 10", "Primary Fast Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.xyz/embed/tv/${id}/${s}/${e}` : `https://vidsrc.xyz/embed/movie/${id}`), false),
  makeEmbed("srv-11-vidsrc-to", "Server 11", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.to/embed/tv/${id}/${s}/${e}` : `https://vidsrc.to/embed/movie/${id}`), false),
  makeEmbed("srv-12-vidsrc-me", "Server 12", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}` : `https://vidsrc.me/embed/movie?tmdb=${id}`), false),
  makeEmbed("srv-13-vidsrc-in", "Server 13", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.in/embed/tv/${id}/${s}/${e}` : `https://vidsrc.in/embed/movie/${id}`), false),
  makeEmbed("srv-14-vidsrc-pm", "Server 14", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.pm/embed/tv/${id}/${s}/${e}` : `https://vidsrc.pm/embed/movie/${id}`), false),
  makeEmbed("srv-15-vidsrc-net", "Server 15", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.net/embed/tv/${id}/${s}/${e}` : `https://vidsrc.net/embed/movie/${id}`), false),
  makeEmbed("srv-16-vidsrc-icu", "Server 16", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.icu/embed/tv/${id}/${s}/${e}` : `https://vidsrc.icu/embed/movie/${id}`), false),
  makeEmbed("srv-17-vidsrc-vip", "Server 17", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.vip/embed/tv/${id}/${s}/${e}` : `https://vidsrc.vip/embed/movie/${id}`), false),
  makeEmbed("srv-18-vidsrc-su", "Server 18", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.su/embed/tv/${id}/${s}/${e}` : `https://vidsrc.su/embed/movie/${id}`), false),
  makeEmbed("srv-19-vidsrc-dev", "Server 19", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.dev/embed/tv/${id}/${s}/${e}` : `https://vidsrc.dev/embed/movie/${id}`), false),
  makeEmbed("srv-20-vidsrc-pro", "Server 20", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.pro/embed/tv/${id}/${s}/${e}` : `https://vidsrc.pro/embed/movie/${id}`), false),
  makeEmbed("srv-21-vidsrc-nl", "Server 21", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.nl/embed/tv/${id}/${s}/${e}` : `https://vidsrc.nl/embed/movie/${id}`), false),
  makeEmbed("srv-22-vidsrc-rip", "Server 22", "VidSrc Network", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidsrc.rip/embed/tv/${id}/${s}/${e}` : `https://vidsrc.rip/embed/movie/${id}`), false),
  makeEmbed("srv-23-vidlink", "Server 23", "HD & 4K Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidlink.pro/tv/${id}/${s}/${e}` : `https://vidlink.pro/movie/${id}`), false),
  makeEmbed("srv-24-vidbinge", "Server 24", "HD & 4K Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidbinge.dev/embed/tv/${id}/${s}/${e}` : `https://vidbinge.dev/embed/movie/${id}`), false),
  makeEmbed("srv-25-videasy", "Server 25", "HD & 4K Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://player.videasy.net/tv/${id}/${s}/${e}` : `https://player.videasy.net/movie/${id}`), false),
  makeEmbed("srv-26-vidplus", "Server 26", "HD & 4K Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://player.vidplus.to/embed/tv/${id}/${s}/${e}` : `https://player.vidplus.to/embed/movie/${id}`), false),
  makeEmbed("srv-27-vidcore", "Server 27", "HD & 4K Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidcore.org/embed/tv/${id}/${s}/${e}` : `https://vidcore.org/embed/movie/${id}`), false),
  makeEmbed("srv-28-embed-su", "Server 28", "HD & 4K Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://embed.su/embed/tv/${id}/${s}/${e}` : `https://embed.su/embed/movie/${id}`), false),
  makeEmbed("srv-29-autoembed-co", "Server 29", "HD & 4K Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://autoembed.co/tv/tmdb/${id}-${s}-${e}` : `https://autoembed.co/movie/tmdb/${id}`), false),
  makeEmbed("srv-30-autoembed-cc", "Server 30", "HD & 4K Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://player.autoembed.cc/embed/tv/${id}/${s}/${e}` : `https://player.autoembed.cc/embed/movie/${id}`), false),
  makeEmbed("srv-31-multiembed", "Server 31", "Multi-Mirror Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` : `https://multiembed.mov/?video_id=${id}&tmdb=1`), false),
  makeEmbed("srv-32-multiembed-ds", "Server 32", "Multi-Mirror Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1&s=${s}&e=${e}` : `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1`), false),
  makeEmbed("srv-33-moviesapi", "Server 33", "Multi-Mirror Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://moviesapi.club/tv/${id}-${s}-${e}` : `https://moviesapi.club/movie/${id}`), false),
  makeEmbed("srv-34-2embed-cc", "Server 34", "Multi-Mirror Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}` : `https://www.2embed.cc/embed/${id}`), false),
  makeEmbed("srv-35-2embed-skin", "Server 35", "Multi-Mirror Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://www.2embed.skin/embedtv/${id}&s=${s}&e=${e}` : `https://www.2embed.skin/embed/${id}`), false),
  makeEmbed("srv-36-2embed-stream", "Server 36", "Multi-Mirror Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://www.2embed.stream/embed/tv/${id}/${s}/${e}` : `https://www.2embed.stream/embed/movie/${id}`), false),
  makeEmbed("srv-37-nontongo", "Server 37", "Multi-Mirror Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://www.nontongo.win/embed/tv/${id}/${s}/${e}` : `https://www.nontongo.win/embed/movie/${id}`), false),
  makeEmbed("srv-38-smashy", "Server 38", "Multi-Mirror Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://smashy.stream/tv/${id}/${s}/${e}` : `https://smashy.stream/movie/${id}`), false),
  makeEmbed("srv-39-smashy-player", "Server 39", "Multi-Mirror Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://player.smashy.stream/tv/${id}?s=${s}&e=${e}` : `https://player.smashy.stream/movie/${id}`), false),
  makeEmbed("srv-40-111movies", "Server 40", "Multi-Mirror Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://111movies.com/tv/${id}/${s}/${e}` : `https://111movies.com/movie/${id}`), false),
  makeEmbed("srv-41-rivestream", "Server 41", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://rivestream.org/embed?type=tv&id=${id}&season=${s}&episode=${e}` : `https://rivestream.org/embed?type=movie&id=${id}`), false),
  makeEmbed("srv-42-rgshows", "Server 42", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://www.rgshows.me/player/series/api1/index.html?id=${id}&s=${s}&e=${e}` : `https://www.rgshows.me/player/movies/api1/index.html?id=${id}`), false),
  makeEmbed("srv-43-vidora", "Server 43", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidora.su/tv/${id}/${s}/${e}` : `https://vidora.su/movie/${id}`), false),
  makeEmbed("srv-44-vidzee", "Server 44", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidzee.wtf/tv/${id}/${s}/${e}` : `https://vidzee.wtf/movie/${id}`), false),
  makeEmbed("srv-45-vidjoy", "Server 45", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidjoy.pro/embed/tv/${id}/${s}/${e}` : `https://vidjoy.pro/embed/movie/${id}`), false),
  makeEmbed("srv-46-vidnest", "Server 46", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidnest.fun/tv/${id}/${s}/${e}` : `https://vidnest.fun/movie/${id}`), false),
  makeEmbed("srv-47-mapple", "Server 47", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://mapple.tv/watch/tv/${id}-${s}-${e}` : `https://mapple.tv/watch/movie/${id}`), false),
  makeEmbed("srv-48-spencerdevs", "Server 48", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://spencerdevs.xyz/tv/${id}/${s}/${e}` : `https://spencerdevs.xyz/movie/${id}`), false),
  makeEmbed("srv-49-pstream", "Server 49", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://pstream.org/embed/tmdb-tv-${id}-${s}-${e}` : `https://pstream.org/embed/tmdb-movie-${id}`), false),
  makeEmbed("srv-50-warezcdn", "Server 50", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://embed.warezcdn.com/serie/${id}/${s}/${e}` : `https://embed.warezcdn.com/filme/${id}`), false),
  makeEmbed("srv-51-frembed", "Server 51", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://frembed.fun/api/serie.php?id=${id}&sa=${s}&epi=${e}` : `https://frembed.fun/api/film.php?id=${id}`), false),
  makeEmbed("srv-52-superembed", "Server 52", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://superembed.stream/tv/${id}/${s}/${e}` : `https://superembed.stream/movie/${id}`), false),
  makeEmbed("srv-53-vidapi", "Server 53", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidapi.xyz/embed/tv/${id}&s=${s}&e=${e}` : `https://vidapi.xyz/embed/movie/${id}`), false),
  makeEmbed("srv-54-vidstream", "Server 54", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidstream.to/embed/tv/${id}/${s}/${e}` : `https://vidstream.to/embed/movie/${id}`), false),
  makeEmbed("srv-55-vidify-embed", "Server 55", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://embed.vidify.top/tv/${id}/${s}/${e}` : `https://embed.vidify.top/movie/${id}`), false),
  makeEmbed("srv-56-vidify-player", "Server 56", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://player.vidify.top/embed/tv/${id}/${s}/${e}` : `https://player.vidify.top/embed/movie/${id}`), false),
  makeEmbed("srv-57-cinemaos", "Server 57", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://cinemaos.live/embed/tv/${id}/${s}/${e}` : `https://cinemaos.live/embed/movie/${id}`), false),
  makeEmbed("srv-58-hexa", "Server 58", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://hexa.watch/watch/tv/${id}/${s}/${e}` : `https://hexa.watch/watch/movie/${id}`), false),
  makeEmbed("srv-59-vidfast-in", "Server 59", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://vidfast.in/tv/${id}/${s}/${e}` : `https://vidfast.in/movie/${id}`), false),
  makeEmbed("srv-60-primewire", "Server 60", "Global & Backup Embeds", "Multi-Sub", "1080p", "1080p", (id, type = "movie", s = 1, e = 1) => (type === "tv" ? `https://primewire.tf/embed/tv?tmdb=${id}&season=${s}&episode=${e}` : `https://primewire.tf/embed/movie?tmdb=${id}`), false)
];

window.FlixivoSources = {
  HEALTH_API_URL: "/api/check-sources",
  HEALTH_WORKER_URL: "",
  // Optional: point to your own authorized direct HLS/MP4 catalog JSON endpoint:
  // Expected response: { streams: [{ id, name, group, lang, quality, resolution, url, kind: "hls"|"mp4", subtitles: [] }] }
  DIRECT_CATALOG_API: "",
  HEALTH_CACHE_TTL_MS: 5 * 60 * 1000,
  PROBE_TIMEOUT_MS: 3500,
  STALL_FAILOVER_MS: 9000,
  MAX_FAILOVER_ATTEMPTS: 6,
  adapters: [...DEFAULT_ADAPTERS],

  registerAdapter(adapter) {
    if (!adapter || !adapter.id || typeof adapter.resolve !== "function") return false;
    const idx = this.adapters.findIndex((a) => a.id === adapter.id);
    if (idx >= 0) this.adapters[idx] = adapter;
    else this.adapters.unshift(adapter);
    return true;
  },

  registerBatch(list) {
    if (!Array.isArray(list)) return 0;
    let added = 0;
    list.forEach((a) => {
      if (this.registerAdapter(a)) added++;
    });
    return added;
  }
};
