# Flixivo — Custom ArtPlayer + HLS.js Aggregator Setup (₹0 Cost)

## What Was Added
1. `js/custom-player.js` — Custom **ArtPlayer + HLS.js** player (no popup redirects, quality switcher, subtitle loader, latency ranking, automatic failover).
2. `api/resolve.js` — Serverless **Source Checker** that queries your configured extractor endpoints, verifies every `.m3u8` / `.mp4` live (`#EXTM3U` check), and sorts the fastest working links first.
3. `api/hls-proxy.js` — Built-in **HLS CORS & Referer Proxy** so direct `.m3u8` playlists and video segments play cleanly inside ArtPlayer.
4. `workers/hls-proxy-worker.js` — Optional **FREE Cloudflare Worker** proxy (100,000 requests/day, no card required) so video streaming does not burn Vercel free-tier bandwidth.
5. **Seamless Auto-Fallback + Embed Redirect Blocker** in `js/app.js` — If a movie has no verified direct `.m3u8` stream yet, Flixivo automatically falls back to Server 1, plus adds a `🛡 Block Redirects: ON/OFF` sandbox toggle for embed servers.

---

## How to Activate Direct HLS Streams (₹0)

### Step 1: Deploy This Updated Project to Vercel
Upload/push all files from `flixivo-main` to your GitHub repo (`aniket99165048-dot/flixivo`). Vercel will run `npm run build` automatically.

### Step 2: Connect 1–3 Free HLS Extractor Backends (Vercel Env Vars)
ArtPlayer + HLS.js plays raw `.m3u8` streams; it needs an extractor API to supply those stream URLs.
1. Deploy any free open-source TMDB-to-HLS extractor (for example, a self-hosted **Consumet API** or community extractor repo) on Vercel / Render / Koyeb free tier (₹0).
2. In your **Flixivo Vercel Project → Settings → Environment Variables**, add:
   - `PROVIDER_1_URL` = `https://your-extractor-1.vercel.app`
   - `PROVIDER_2_URL` = `https://your-extractor-2.vercel.app` *(optional)*
   - *(Template format is also supported, e.g. `https://your-api.com/stream/{type}/{id}/{s}/{e}`)*
3. Expected JSON response from your provider:
   ```json
   {
     "headers": { "Referer": "https://source-site.com/" },
     "sources": [
       { "url": "https://cdn.example.com/master.m3u8", "quality": "1080p", "isM3U8": true }
     ],
     "subtitles": [
       { "url": "https://cdn.example.com/en.vtt", "lang": "English" }
     ]
   }
   ```
4. Redeploy Flixivo on Vercel. Now **⚡ Direct HLS** will verify and play direct `.m3u8` streams inside ArtPlayer with **zero redirects**.

### Step 3 (Recommended for High Traffic): Free Cloudflare Worker Proxy
1. Go to Cloudflare Dashboard → **Workers & Pages** → **Create Worker** (Free tier = 100k req/day, no credit card needed).
2. Copy-paste the code from `workers/hls-proxy-worker.js` and click **Deploy**.
3. Copy your Worker URL (e.g. `https://flixivo-hls.yourname.workers.dev`) and add it in Vercel Env Vars as:
   - `HLS_PROXY_BASE` = `https://flixivo-hls.yourname.workers.dev`
