export const SOURCES = [
  {
    name: "Server 1",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidbolt.st/tv/${id}/${s}/${e}` : `https://vidbolt.st/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 2",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://www.vidy.st/tv/${id}/${s}/${e}` : `https://www.vidy.st/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 3",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidrock.net/tv/${id}/${s}/${e}` : `https://vidrock.net/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 4",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://player.cinezo.live/embed/tv/${id}/${s}/${e}` : `https://player.cinezo.live/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 5",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://player.vidmario.net/embed/tv/${id}/${s}/${e}` : `https://player.vidmario.net/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 6",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidfast.pro/tv/${id}/${s}/${e}` : `https://vidfast.pro/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 7",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidqueen.st/embed/tv/${id}/${s}/${e}` : `https://vidqueen.st/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 8",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}` : `https://vidsrc.cc/v2/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 9",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.cc/v3/embed/tv/${id}/${s}/${e}` : `https://vidsrc.cc/v3/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 10",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.xyz/embed/tv/${id}/${s}/${e}` : `https://vidsrc.xyz/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 11",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.to/embed/tv/${id}/${s}/${e}` : `https://vidsrc.to/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 12",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}` : `https://vidsrc.me/embed/movie?tmdb=${id}`,
    sandbox: false
  },
  {
    name: "Server 13",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.in/embed/tv/${id}/${s}/${e}` : `https://vidsrc.in/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 14",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.pm/embed/tv/${id}/${s}/${e}` : `https://vidsrc.pm/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 15",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.net/embed/tv/${id}/${s}/${e}` : `https://vidsrc.net/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 16",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.icu/embed/tv/${id}/${s}/${e}` : `https://vidsrc.icu/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 17",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.vip/embed/tv/${id}/${s}/${e}` : `https://vidsrc.vip/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 18",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.su/embed/tv/${id}/${s}/${e}` : `https://vidsrc.su/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 19",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.dev/embed/tv/${id}/${s}/${e}` : `https://vidsrc.dev/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 20",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.pro/embed/tv/${id}/${s}/${e}` : `https://vidsrc.pro/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 21",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.nl/embed/tv/${id}/${s}/${e}` : `https://vidsrc.nl/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 22",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidsrc.rip/embed/tv/${id}/${s}/${e}` : `https://vidsrc.rip/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 23",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidlink.pro/tv/${id}/${s}/${e}` : `https://vidlink.pro/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 24",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidbinge.dev/embed/tv/${id}/${s}/${e}` : `https://vidbinge.dev/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 25",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://player.videasy.net/tv/${id}/${s}/${e}` : `https://player.videasy.net/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 26",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://player.vidplus.to/embed/tv/${id}/${s}/${e}` : `https://player.vidplus.to/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 27",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidcore.org/embed/tv/${id}/${s}/${e}` : `https://vidcore.org/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 28",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://embed.su/embed/tv/${id}/${s}/${e}` : `https://embed.su/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 29",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://autoembed.co/tv/tmdb/${id}-${s}-${e}` : `https://autoembed.co/movie/tmdb/${id}`,
    sandbox: false
  },
  {
    name: "Server 30",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://player.autoembed.cc/embed/tv/${id}/${s}/${e}` : `https://player.autoembed.cc/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 31",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` : `https://multiembed.mov/?video_id=${id}&tmdb=1`,
    sandbox: false
  },
  {
    name: "Server 32",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1&s=${s}&e=${e}` : `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1`,
    sandbox: false
  },
  {
    name: "Server 33",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://moviesapi.club/tv/${id}-${s}-${e}` : `https://moviesapi.club/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 34",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}` : `https://www.2embed.cc/embed/${id}`,
    sandbox: false
  },
  {
    name: "Server 35",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://www.2embed.skin/embedtv/${id}&s=${s}&e=${e}` : `https://www.2embed.skin/embed/${id}`,
    sandbox: false
  },
  {
    name: "Server 36",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://www.2embed.stream/embed/tv/${id}/${s}/${e}` : `https://www.2embed.stream/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 37",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://www.nontongo.win/embed/tv/${id}/${s}/${e}` : `https://www.nontongo.win/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 38",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://smashy.stream/tv/${id}/${s}/${e}` : `https://smashy.stream/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 39",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://player.smashy.stream/tv/${id}?s=${s}&e=${e}` : `https://player.smashy.stream/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 40",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://111movies.com/tv/${id}/${s}/${e}` : `https://111movies.com/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 41",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://rivestream.org/embed?type=tv&id=${id}&season=${s}&episode=${e}` : `https://rivestream.org/embed?type=movie&id=${id}`,
    sandbox: false
  },
  {
    name: "Server 42",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://www.rgshows.me/player/series/api1/index.html?id=${id}&s=${s}&e=${e}` : `https://www.rgshows.me/player/movies/api1/index.html?id=${id}`,
    sandbox: false
  },
  {
    name: "Server 43",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidora.su/tv/${id}/${s}/${e}` : `https://vidora.su/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 44",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidzee.wtf/tv/${id}/${s}/${e}` : `https://vidzee.wtf/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 45",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidjoy.pro/embed/tv/${id}/${s}/${e}` : `https://vidjoy.pro/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 46",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidnest.fun/tv/${id}/${s}/${e}` : `https://vidnest.fun/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 47",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://mapple.tv/watch/tv/${id}-${s}-${e}` : `https://mapple.tv/watch/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 48",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://spencerdevs.xyz/tv/${id}/${s}/${e}` : `https://spencerdevs.xyz/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 49",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://pstream.org/embed/tmdb-tv-${id}-${s}-${e}` : `https://pstream.org/embed/tmdb-movie-${id}`,
    sandbox: false
  },
  {
    name: "Server 50",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://embed.warezcdn.com/serie/${id}/${s}/${e}` : `https://embed.warezcdn.com/filme/${id}`,
    sandbox: false
  },
  {
    name: "Server 51",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://frembed.fun/api/serie.php?id=${id}&sa=${s}&epi=${e}` : `https://frembed.fun/api/film.php?id=${id}`,
    sandbox: false
  },
  {
    name: "Server 52",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://superembed.stream/tv/${id}/${s}/${e}` : `https://superembed.stream/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 53",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidapi.xyz/embed/tv/${id}&s=${s}&e=${e}` : `https://vidapi.xyz/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 54",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidstream.to/embed/tv/${id}/${s}/${e}` : `https://vidstream.to/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 55",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://embed.vidify.top/tv/${id}/${s}/${e}` : `https://embed.vidify.top/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 56",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://player.vidify.top/embed/tv/${id}/${s}/${e}` : `https://player.vidify.top/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 57",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://cinemaos.live/embed/tv/${id}/${s}/${e}` : `https://cinemaos.live/embed/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 58",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://hexa.watch/watch/tv/${id}/${s}/${e}` : `https://hexa.watch/watch/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 59",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://vidfast.in/tv/${id}/${s}/${e}` : `https://vidfast.in/movie/${id}`,
    sandbox: false
  },
  {
    name: "Server 60",
    getUrl: (id, type = "movie", s = 1, e = 1) =>
      type === "tv" ? `https://primewire.tf/embed/tv?tmdb=${id}&season=${s}&episode=${e}` : `https://primewire.tf/embed/movie?tmdb=${id}`,
    sandbox: false
  }
];
