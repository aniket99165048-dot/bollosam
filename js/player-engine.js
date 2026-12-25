import { SOURCES } from "./sources-config.js";

export class PlayerEngine {
  constructor({ iframeId = "video-player", serverListId = "server-list", statusId = "player-status" } = {}) {
    this.iframe = document.getElementById(iframeId);
    this.serverListEl = document.getElementById(serverListId);
    this.statusEl = document.getElementById(statusId);

    this.activeSources = [];
    this.currentIndex = 0;
    this.media = { id: null, type: "movie", s: 1, e: 1 };
  }

  setStatus(message) {
    if (this.statusEl) {
      this.statusEl.textContent = message;
    }
  }

  async init(id, type = "movie", s = 1, e = 1) {
    this.media = { id, type, s, e };
    this.currentIndex = 0;
    this.setStatus("Checking available servers...");

    if (this.serverListEl) {
      this.serverListEl.innerHTML = "";
    }

    try {
      const params = new URLSearchParams({
        id: String(id),
        type,
        s: String(s),
        e: String(e)
      });

      const res = await fetch(`/api/check-sources?${params.toString()}`);
      if (!res.ok) throw new Error("Source check failed");

      const data = await res.json();
      const workingIndexes = Array.isArray(data.workingIndexes) ? data.workingIndexes : [];

      this.activeSources = workingIndexes
        .filter((idx) => SOURCES[idx])
        .map((idx, i) => ({
          ...SOURCES[idx],
          name: `Server ${i + 1}`
        }));
    } catch {
      // Fallback: if /api/check-sources is unreachable, use the first 5 servers
      this.activeSources = SOURCES.slice(0, 5).map((src, i) => ({
        ...src,
        name: `Server ${i + 1}`
      }));
    }

    if (this.activeSources.length === 0) {
      this.setStatus("No working servers found for this title.");
      if (this.iframe) this.iframe.src = "about:blank";
      return;
    }

    this.renderServerButtons();
    this.loadServer(0);
  }

  renderServerButtons() {
    if (!this.serverListEl) return;
    this.serverListEl.innerHTML = "";

    this.activeSources.forEach((source, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "server-btn";
      btn.textContent = source.name;
      btn.dataset.index = String(index);

      btn.addEventListener("click", () => {
        this.loadServer(index);
      });

      this.serverListEl.appendChild(btn);
    });
  }

  loadServer(index) {
    const source = this.activeSources[index];
    if (!source || !this.iframe) return;

    this.currentIndex = index;
    const { id, type, s, e } = this.media;
    const url = source.getUrl(id, type, s, e);

    // Update active button state
    if (this.serverListEl) {
      const buttons = this.serverListEl.querySelectorAll(".server-btn");
      buttons.forEach((btn, i) => {
        btn.classList.toggle("active", i === index);
      });
    }

    // Apply sandbox only if explicitly enabled on the source
    if (source.sandbox) {
      this.iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-presentation");
    } else {
      this.iframe.removeAttribute("sandbox");
    }

    this.iframe.setAttribute("allowfullscreen", "true");
    this.iframe.setAttribute("referrerpolicy", "origin");
    this.iframe.src = url;

    this.setStatus(`Playing on ${source.name}`);
  }

  nextServer() {
    if (this.activeSources.length <= 1) return;
    const nextIdx = (this.currentIndex + 1) % this.activeSources.length;
    this.loadServer(nextIdx);
  }
}
