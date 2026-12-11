# 吃了吗您呐 Eaten Yet?

A bilingual (中文 / English) Auckland restaurant guide, built with Next.js + Tailwind CSS and hosted as a static site on **GitHub Pages**. Ratings, photos, opening hours and reviews come live from the **Google Places API (New)**.

Live site: `https://<your-github-username>.github.io/eaten-yet/`

## How it works

- **Static export:** `next build` with `output: "export"` writes plain HTML/JS to `out/`. There is no server.
- **Data in the browser:** the browser calls the Places API directly (`src/lib/places.ts`) with a public browser key. Nothing from Google is stored; each visit fetches fresh data (only place IDs appear in links).
- **Pages:**
  - `/` picks a language: the saved `NEXT_LOCALE` cookie first, then the browser language (`public/index.html`).
  - `/zh/` and `/en/` show the list. Filters live in the URL (`?cuisine=chinese,japanese&area=cbd&price=1,2&open=1&q=…&sort=rating&m=100`).
  - `/zh/restaurant/?id={place_id}` is the detail page: photos, info, buttons, signature dishes, the 5 latest reviews and an embedded map.
- **Ranking:** a Bayesian score, `score = (v/(v+m))·R + (m/(v+m))·C`, where C is the mean rating of the current results. m defaults to 100 and is adjustable in the page. You can also sort by rating, by review count or by distance (uses your location).
- **Coverage:** each search covers all of Auckland, or one area. Each cuisine you pick is its own query of up to 60 results (Google's limit), loaded 20 at a time with "Load more". For more coverage, narrow the search by area, cuisine or keyword.
- **Signature dishes:** editor's picks only, entered by place ID in `src/content/dishes.ts`.

## Google API key (required)

The key is embedded in the page, so it **must be restricted** in [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials:

1. Enable **Places API (New)** and **Maps Embed API**.
2. Create an API key, then set its restrictions:
   - Application restriction: **Websites**, with `https://<your-github-username>.github.io/*` (add `http://localhost:3000/*` for local development).
   - API restriction: only **Places API (New)** and **Maps Embed API**.
3. Add it to the GitHub repository: **Settings → Secrets and variables → Actions → New repository secret**, named `GOOGLE_MAPS_KEY`.
4. Re-run the deploy: open the **Actions** tab, choose **Deploy to GitHub Pages**, then **Run workflow**.

Without a key, the site shows a "no key configured" message.

## Deploying

Every push to `main` runs `.github/workflows/pages.yml`, which builds the site and publishes it to GitHub Pages. In the repository settings, Pages → Source must be set to **GitHub Actions**.

## Running locally

```bash
npm install
cp .env.example .env.local   # then fill in NEXT_PUBLIC_GOOGLE_MAPS_KEY
npm run dev                  # http://localhost:3000
```

## Cost

Places API calls are billed to your Google Cloud account.
- A list page costs one Text Search request per selected cuisine.
- A detail page costs one Place Details request.
- Each photo costs one Place Photo request.

Google gives a monthly free allowance. Set a budget alert in Google Cloud.

## Compliance notes

- "Powered by Google" is shown wherever Places data appears.
- Review authors and photo authors are shown with their links.
- Ratings and reviews are never cached or stored.
- Links:
  - "Google Maps" opens each restaurant's own Google Maps page.
  - "Tripadvisor" opens a Tripadvisor search for the restaurant name. A direct link would need a secret Tripadvisor key, which a static site can't keep.
