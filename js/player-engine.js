(() => {
  "use strict";

  const CDN_SCRIPTS = [
    {
      global: "Hls",
      src: "https://cdn.jsdelivr.net/npm/hls.js@1.7.4/dist/hls.min.js"
    },
    {
      global: "Artplayer",
      src: "https://cdn.jsdelivr.net/npm/artplayer@5.4.0/dist/artplayer.js"
    },
    {
      global: "artplayerPluginHlsControl",
      src: "https://cdn.jsdelivr.net/npm/artplayer-plugin-hls-control@1.1.0/dist/artplayer-plugin-hls-control.js"
    }
  ];

  const STORAGE_SOURCE = "fx_source_id";
  const STORAGE_AUTONEXT = "fx_autonext";
  const STORAGE_FORCE_AVC = "fx_force_avc";

  const state = {
    art: null,
    hls: null,
    libsPromise: null,
    ctx: null,
    candidates: [],
    activeId: null,
    failedIds: new Set(),
    stallTimer: null,
    blackScreenTimer: null,
    autoNextTimer: null,
    forceAvc: localStorage.getItem(STORAGE_FORCE_AVC) === "1",
    autoNextEnabled: localStorage.getItem(STORAGE_AUTONEXT) !== "0",
    hevcSafe: true,
    sessionToken: 0,
    callbacks: { onNextEpisode: null, hasNextEpisode: null, getNextTitle: null, onToast: null }
  };

  const dom = {
    mount: document.getElementById("artplayer-mount"),
    facade: document.getElementById("player-facade"),
    facadeStatus: document.getElementById("player-facade-status"),
    pickerBtn: document.getElementById("source-picker-btn"),
    pickerMenu: document.getElementById("source-picker-menu"),
    activeDot: document.getElementById("active-source-dot"),
    activeLabel: document.getElementById("active-source-label"),
    activeBadge: document.getElementById("active-source-badge"),
    sourceSearch: document.getElementById("source-search"),
    sourceList: document.getElementById("source-list"),
    recheckBtn: document.getElementById("source-recheck-btn"),
    codecFixBtn: document.getElementById("codec-fix-btn"),
    autoNextToggle: document.getElementById("autonext-toggle"),
    autoNextOverlay: document.getElementById("autonext-overlay"),
    autoNextTitle: document.getElementById("autonext-title"),
    autoNextSec: document.getElementById("autonext-sec"),
    autoNextCancel: document.getElementById("autonext-cancel"),
    autoNextNow: document.getElementById("autonext-now")
  };

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing && existing.dataset.loaded === "1") return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.crossOrigin = "anonymous";
      s.onload = () => { s.dataset.loaded = "1"; resolve(); };
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  function ensurePlayerLibs() {
    if (state.libsPromise) return state.libsPromise;
    state.libsPromise = Promise.all(
      CDN_SCRIPTS.map((item) => (window[item.global] ? Promise.resolve() : loadScriptOnce(item.src)))
    ).catch((err) => {
      state.libsPromise = null;
      throw err;
    });
    return state.libsPromise;
  }

  // Facade optimization: preconnect to jsDelivr when hovering cards or Hero Play
  document.addEventListener("pointerover", (e) => {
    if (!e.target.closest(".card, #hero-play")) return;
    if (document.getElementById("fx-cdn-preconnect")) return;
    const link = document.createElement("link");
    link.id = "fx-cdn-preconnect";
    link.rel = "preconnect";
    link.href = "https://cdn.jsdelivr.net";
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);
  }, { passive: true });

  async function detectCodecCapabilities() {
    const isAndroid = /Android/i.test(navigator.userAgent);
    let hevcOk = false;

    try {
      const mse = window.MediaSource || window.ManagedMediaSource;
      const mseHevc = Boolean(
        mse && typeof mse.isTypeSupported === "function" &&
        mse.isTypeSupported('video/mp4; codecs="hvc1.1.6.L93.B0"')
      );

      if (mseHevc && navigator.mediaCapabilities && navigator.mediaCapabilities.decodingInfo) {
        const info = await navigator.mediaCapabilities.decodingInfo({
          type: "media-source",
          video: {
            contentType: 'video/mp4; codecs="hvc1.1.6.L93.B0"',
            width: 1920,
            height: 1080,
            bitrate: 4000000,
            framerate: 30
          }
        });
        hevcOk = Boolean(info.supported && (!isAndroid || (info.smooth && info.powerEfficient)));
      } else {
        hevcOk = mseHevc && !isAndroid;
      }
    } catch (_) {
      hevcOk = false;
    }

    state.hevcSafe = hevcOk && !state.forceAvc;
    syncCodecButtonUI();
  }

  function syncCodecButtonUI() {
    if (!dom.codecFixBtn) return;
    dom.codecFixBtn.classList.toggle("active", state.forceAvc);
    dom.codecFixBtn.textContent = state.forceAvc ? "✓ H.264 Forced" : "Force H.264";
  }

  function isAppleNativeHlsPreferred(videoEl) {
    const canNative = Boolean(videoEl && videoEl.canPlayType("application/vnd.apple.mpegurl"));
    const isAppleTouch = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    return canNative && isAppleTouch;
  }

  async function probeUrl(url, kind, timeoutMs) {
    const cfg = window.FlixivoSources || {};
    const t0 = performance.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      if (cfg.HEALTH_WORKER_URL) {
        const res = await fetch(
          `${cfg.HEALTH_WORKER_URL}?url=${encodeURIComponent(url)}`,
          { signal: controller.signal, cache: "no-store" }
        );
        const json = await res.json();
        return { ok: Boolean(json.ok), latencyMs: Math.round(json.latencyMs || (performance.now() - t0)) };
      }

      // Simple preflight-free GET for tiny .m3u8 text playlists; HEAD for progressive MP4
      const method = kind === "mp4" ? "HEAD" : "GET";
      const res = await fetch(url, { method, signal: controller.signal, cache: "no-store" });
      return { ok: res.ok || res.status === 206, latencyMs: Math.round(performance.now() - t0) };
    } catch (_) {
      return { ok: false, latencyMs: 9999 };
    } finally {
      clearTimeout(timer);
    }
  }

  async function resolveAndProbeAll(ctx, token) {
    const cfg = window.FlixivoSources || { adapters: [] };
    const timeoutMs = cfg.PROBE_TIMEOUT_MS || 3500;
    const savedId = localStorage.getItem(STORAGE_SOURCE);

    const results = await Promise.all(
      (cfg.adapters || []).map(async (adapter) => {
        try {
          const resolved = await adapter.resolve(ctx);
          if (!resolved || !resolved.url) {
            return { adapter, resolved: null, status: "offline", latencyMs: 9999 };
          }
          if (adapter.codecHint === "hvc1" && !state.hevcSafe) {
            return { adapter, resolved, status: "warn", latencyMs: 8000 };
          }
          const check = await probeUrl(resolved.url, resolved.kind || adapter.kind || "hls", timeoutMs);
          return {
            adapter,
            resolved,
            status: check.ok ? "online" : "offline",
            latencyMs: check.latencyMs
          };
        } catch (_) {
          return { adapter, resolved: null, status: "offline", latencyMs: 9999 };
        }
      })
    );

    if (token !== state.sessionToken) return [];

    results.sort((a, b) => {
      const rank = (s) => (s === "online" ? 0 : s === "warn" ? 1 : 2);
      const rDiff = rank(a.status) - rank(b.status);
      if (rDiff !== 0) return rDiff;
      if (a.adapter.id === savedId && a.status === "online") return -1;
      if (b.adapter.id === savedId && b.status === "online") return 1;
      return a.latencyMs - b.latencyMs;
    });

    state.candidates = results;
    renderSourceMenu();
    return results;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function setActiveHeaderUI(cand, statusOverride) {
    if (!dom.activeLabel) return;
    if (!cand) {
      dom.activeDot.className = "src-dot offline";
      dom.activeLabel.textContent = "No playable sources";
      dom.activeBadge.textContent = "ERR";
      return;
    }
    const st = statusOverride || cand.status;
    dom.activeDot.className = `src-dot ${st}`;
    const ping = cand.latencyMs < 9000 ? ` · ${cand.latencyMs}ms` : "";
    dom.activeLabel.textContent = `${cand.adapter.name}${ping}`;
    dom.activeBadge.textContent = (cand.adapter.kind || "HLS").toUpperCase();
  }

  function renderSourceMenu() {
    if (!dom.sourceList) return;
    const query = (dom.sourceSearch ? dom.sourceSearch.value : "").trim().toLowerCase();
    const groups = new Map();

    state.candidates.forEach((cand) => {
      const a = cand.adapter;
      const hay = `${a.name} ${a.group || ""} ${a.lang || ""} ${a.quality || ""}`.toLowerCase();
      if (query && !hay.includes(query)) return;
      const g = a.group || "Available Sources";
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(cand);
    });

    if (!groups.size) {
      dom.sourceList.innerHTML = `<div class="source-empty">No matching sources found.</div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    groups.forEach((list, groupName) => {
      const heading = document.createElement("div");
      heading.className = "source-group-title";
      heading.textContent = `${groupName} (${list.length})`;
      frag.appendChild(heading);

      list.forEach((cand) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "source-option";
        btn.setAttribute("role", "option");
        const isActive = cand.adapter.id === state.activeId;
        const isFailed = state.failedIds.has(cand.adapter.id);
        if (isActive) btn.classList.add("active");
        if (isFailed || cand.status === "offline") btn.classList.add("is-failed");

        const dotClass = isFailed ? "offline" : cand.status;
        const pingText = cand.latencyMs < 9000 ? `${cand.latencyMs}ms` : "offline";

        btn.innerHTML = `
          <span class="src-dot ${dotClass}"></span>
          <span class="source-opt-main">
            <strong>${escapeHtml(cand.adapter.name)}</strong>
            <small>${escapeHtml([cand.adapter.lang, cand.adapter.quality].filter(Boolean).join(" · "))}</small>
          </span>
          <span class="source-opt-meta">${escapeHtml(pingText)}</span>
        `;

        btn.addEventListener("click", () => {
          closeSourceMenu();
          localStorage.setItem(STORAGE_SOURCE, cand.adapter.id);
          state.failedIds.delete(cand.adapter.id);
          mountCandidate(cand, state.sessionToken);
        });
        frag.appendChild(btn);
      });
    });

    dom.sourceList.innerHTML = "";
    dom.sourceList.appendChild(frag);
  }

  function closeSourceMenu() {
    if (!dom.pickerMenu || !dom.pickerBtn) return;
    dom.pickerMenu.hidden = true;
    dom.pickerBtn.setAttribute("aria-expanded", "false");
  }

  function clearWatchdogs() {
    clearTimeout(state.stallTimer);
    clearTimeout(state.blackScreenTimer);
    state.stallTimer = null;
    state.blackScreenTimer = null;
  }

  function clearAutoNext() {
    clearInterval(state.autoNextTimer);
    state.autoNextTimer = null;
    if (dom.autoNextOverlay) dom.autoNextOverlay.hidden = true;
  }

  function notifyToast(msg) {
    if (typeof state.callbacks.onToast === "function") state.callbacks.onToast(msg);
  }

  function triggerFailover(reason, token) {
    if (token !== state.sessionToken) return;
    clearWatchdogs();
    if (state.activeId) state.failedIds.add(state.activeId);

    const next = state.candidates.find(
      (c) => c.resolved && c.resolved.url && !state.failedIds.has(c.adapter.id)
    );
    renderSourceMenu();

    if (next) {
      notifyToast(`${reason} — switching to ${next.adapter.name}`);
      mountCandidate(next, token);
    } else {
      setActiveHeaderUI(null);
      if (dom.facade) {
        dom.facade.hidden = false;
        dom.facadeStatus.textContent = "All configured sources failed. Click ↻ Check to retry.";
      }
      notifyToast("All configured sources unavailable right now.");
    }
  }

  function startAutoNextCountdown() {
    clearAutoNext();
    if (!state.autoNextEnabled || !state.ctx || state.ctx.mediaType !== "tv") return;
    if (typeof state.callbacks.hasNextEpisode === "function" && !state.callbacks.hasNextEpisode()) return;

    const nextLabel = typeof state.callbacks.getNextTitle === "function"
      ? state.callbacks.getNextTitle()
      : "Next Episode";

    let remaining = 10;
    if (dom.autoNextTitle) dom.autoNextTitle.textContent = nextLabel;
    if (dom.autoNextSec) dom.autoNextSec.textContent = String(remaining);
    if (dom.autoNextOverlay) dom.autoNextOverlay.hidden = false;

    state.autoNextTimer = setInterval(() => {
      remaining--;
      if (dom.autoNextSec) dom.autoNextSec.textContent = String(Math.max(0, remaining));
      if (remaining <= 0) {
        clearAutoNext();
        if (typeof state.callbacks.onNextEpisode === "function") {
          state.callbacks.onNextEpisode();
        }
      }
    }, 1000);
  }

  function destroyPlayerInstance() {
    clearWatchdogs();
    clearAutoNext();
    if (state.hls) {
      try { state.hls.destroy(); } catch (_) {}
      state.hls = null;
    }
    if (state.art) {
      try { state.art.destroy(false); } catch (_) {}
      state.art = null;
    }
    if (dom.mount) dom.mount.innerHTML = "";
  }

  function mountCandidate(cand, token) {
    if (token !== state.sessionToken || !cand || !cand.resolved) return;
    destroyPlayerInstance();

    state.activeId = cand.adapter.id;
    setActiveHeaderUI(cand, "loading");
    renderSourceMenu();

    if (dom.facade) {
      dom.facade.hidden = false;
      dom.facadeStatus.textContent = `Loading ${cand.adapter.name}...`;
    }

    const { url, kind = "hls", subtitles = [] } = cand.resolved;
    const stallMs = (window.FlixivoSources && window.FlixivoSources.STALL_FAILOVER_MS) || 9000;

    state.stallTimer = setTimeout(() => {
      triggerFailover("Source timed out", token);
    }, stallMs);

    const firstSub = subtitles[0] || null;
    const plugins = [];
    if (kind === "hls" && typeof window.artplayerPluginHlsControl === "function") {
      plugins.push(
        window.artplayerPluginHlsControl({
          quality: { control: true, setting: true, title: "Quality", auto: "Auto" },
          audio: { control: true, setting: true, title: "Audio", auto: "Auto" }
        })
      );
    }

    const settings = [];
    if (subtitles.length > 1) {
      settings.push({
        html: "Subtitles",
        tooltip: firstSub ? firstSub.name : "Off",
        selector: [
          { html: "Off", url: "" },
          ...subtitles.map((s, idx) => ({ html: s.name, url: s.url, default: idx === 0 }))
        ],
        onSelect(item) {
          if (!item.url) {
            state.art.subtitle.show = false;
          } else {
            state.art.subtitle.switch(item.url, { name: item.html });
            state.art.subtitle.show = true;
          }
          return item.html;
        }
      });
    }

    state.art = new window.Artplayer({
      container: dom.mount,
      url,
      type: kind === "hls" ? "m3u8" : "mp4",
      poster: (state.ctx && state.ctx.poster) || "",
      autoplay: true,
      pip: true,
      setting: true,
      playbackRate: true,
      aspectRatio: true,
      fullscreen: true,
      fullscreenWeb: true,
      subtitleOffset: true,
      miniProgressBar: true,
      mutex: true,
      backdrop: true,
      playsInline: true,
      theme: "#e50914",
      subtitle: firstSub ? { url: firstSub.url, encoding: "utf-8", escape: true } : {},
      plugins,
      settings,
      customType: {
        m3u8(video, streamUrl, art) {
          if (isAppleNativeHlsPreferred(video)) {
            video.src = streamUrl;
            return;
          }

          if (window.Hls && window.Hls.isSupported()) {
            // Required on Safari ManagedMediaSource so sourceopen fires cleanly
            if (window.ManagedMediaSource && !window.MediaSource) {
              video.disableRemotePlayback = true;
            }
            const hls = new window.Hls({
              enableWorker: true,
              lowLatencyMode: false,
              backBufferLength: 60,
              maxBufferLength: 30,
              fragLoadingMaxRetry: 2,
              manifestLoadingMaxRetry: 1
            });
            state.hls = hls;
            art.hls = hls;

            hls.on(window.Hls.Events.MANIFEST_PARSED, (_, data) => {
              if ((!state.hevcSafe || state.forceAvc) && Array.isArray(data.levels)) {
                const avcLevels = data.levels
                  .map((lvl, idx) => ({ lvl, idx }))
                  .filter(({ lvl }) => !/(hvc1|hev1)/i.test(lvl.videoCodec || ""));
                if (avcLevels.length && avcLevels.length < data.levels.length) {
                  hls.currentLevel = avcLevels[avcLevels.length - 1].idx;
                }
              }
            });

            hls.on(window.Hls.Events.ERROR, (_, data) => {
              if (!data.fatal) return;
              if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                hls.recoverMediaError();
                return;
              }
              triggerFailover("Stream error", token);
            });

            hls.loadSource(streamUrl);
            hls.attachMedia(video);
            art.on("destroy", () => {
              try { hls.destroy(); } catch (_) {}
            });
          } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = streamUrl;
          } else {
            triggerFailover("Browser lacks HLS support", token);
          }
        }
      }
    });

    state.art.on("ready", () => {
      if (token !== state.sessionToken) return;
      clearTimeout(state.stallTimer);
      if (dom.facade) dom.facade.hidden = true;
      setActiveHeaderUI(cand, "online");
    });

    state.art.on("video:playing", () => {
      if (token !== state.sessionToken) return;
      clearTimeout(state.stallTimer);
      if (dom.facade) dom.facade.hidden = true;
      setActiveHeaderUI(cand, "online");

      // Runtime watchdog for silent Android hardware HEVC black-screen regressions
      clearTimeout(state.blackScreenTimer);
      state.blackScreenTimer = setTimeout(() => {
        if (!state.art || token !== state.sessionToken) return;
        const v = state.art.video;
        if (v && !v.paused && v.currentTime > 1.5 && v.videoWidth === 0) {
          state.forceAvc = true;
          localStorage.setItem(STORAGE_FORCE_AVC, "1");
          syncCodecButtonUI();
          triggerFailover("Black-screen codec mismatch detected", token);
        }
      }, 3000);
    });

    state.art.on("video:error", () => triggerFailover("Playback error", token));
    state.art.on("video:ended", () => startAutoNextCountdown());
  }

  if (dom.pickerBtn && dom.pickerMenu) {
    dom.pickerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = dom.pickerMenu.hidden;
      dom.pickerMenu.hidden = !willOpen;
      dom.pickerBtn.setAttribute("aria-expanded", String(willOpen));
      if (willOpen && dom.sourceSearch) dom.sourceSearch.focus();
    });
    document.addEventListener("click", (e) => {
      if (!dom.pickerMenu.hidden && !e.target.closest("#source-picker")) closeSourceMenu();
    });
  }

  if (dom.sourceSearch) dom.sourceSearch.addEventListener("input", renderSourceMenu);

  if (dom.recheckBtn) {
    dom.recheckBtn.addEventListener("click", async () => {
      if (!state.ctx) return;
      state.failedIds.clear();
      notifyToast("Re-checking source health...");
      await resolveAndProbeAll(state.ctx, state.sessionToken);
    });
  }

  if (dom.codecFixBtn) {
    dom.codecFixBtn.addEventListener("click", () => {
      state.forceAvc = !state.forceAvc;
      localStorage.setItem(STORAGE_FORCE_AVC, state.forceAvc ? "1" : "0");
      state.hevcSafe = !state.forceAvc;
      syncCodecButtonUI();
      notifyToast(state.forceAvc ? "H.264 compatibility mode enabled" : "Auto codec mode restored");
      const current = state.candidates.find((c) => c.adapter.id === state.activeId);
      if (current) mountCandidate(current, state.sessionToken);
    });
  }

  if (dom.autoNextToggle) {
    dom.autoNextToggle.checked = state.autoNextEnabled;
    dom.autoNextToggle.addEventListener("change", () => {
      state.autoNextEnabled = dom.autoNextToggle.checked;
      localStorage.setItem(STORAGE_AUTONEXT, state.autoNextEnabled ? "1" : "0");
      if (!state.autoNextEnabled) clearAutoNext();
    });
  }

  if (dom.autoNextCancel) dom.autoNextCancel.addEventListener("click", clearAutoNext);
  if (dom.autoNextNow) {
    dom.autoNextNow.addEventListener("click", () => {
      clearAutoNext();
      if (typeof state.callbacks.onNextEpisode === "function") state.callbacks.onNextEpisode();
    });
  }

  window.FlixivoPlayer = {
    async open(ctx, callbacks = {}) {
      const token = ++state.sessionToken;
      state.ctx = ctx;
      state.callbacks = callbacks;
      state.failedIds.clear();
      destroyPlayerInstance();

      if (dom.facade) {
        dom.facade.hidden = false;
        dom.facadeStatus.textContent = "Initializing ad-free player & probing sources...";
      }

      try {
        await Promise.all([ensurePlayerLibs(), detectCodecCapabilities()]);
        if (token !== state.sessionToken) return;

        const ranked = await resolveAndProbeAll(ctx, token);
        if (token !== state.sessionToken) return;

        const firstPlayable = ranked.find((c) => c.resolved && c.resolved.url);
        if (!firstPlayable) {
          setActiveHeaderUI(null);
          if (dom.facadeStatus) dom.facadeStatus.textContent = "No direct streams available for this title.";
          return;
        }
        mountCandidate(firstPlayable, token);
      } catch (_) {
        if (dom.facadeStatus) dom.facadeStatus.textContent = "Player failed to initialize. Please refresh.";
      }
    },

    getActiveSourceName() {
      const active = state.candidates.find((c) => c.adapter.id === state.activeId);
      return active ? active.adapter.name : "Custom Player";
    },

    destroy() {
      state.sessionToken++;
      destroyPlayerInstance();
      closeSourceMenu();
    }
  };
})();
