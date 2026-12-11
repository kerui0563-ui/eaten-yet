# 吃了吗您呐 Eaten Yet?

An Auckland restaurant guide with bilingual (Chinese/English) pages. Ratings, reviews, opening hours and photos come live from the **Google Places API (New)**, and the default ranking is a Bayesian-weighted overall score.

Tech stack: **Next.js 16 (App Router) + Tailwind CSS 4 + TypeScript**, deployable to Vercel as is.

---

## 1. Project structure

```
eaten-yet/
├─ .env.example              # Environment variable template (keys go here only, server-side only)
├─ public/brand/             # Logo (placeholders now; replace with your files, keep the filenames)
│   ├─ logo.svg              #   Full logo, white background (tablet/desktop nav bar)
│   ├─ logo-mark.svg         #   Figure-only icon (mobile nav bar, favicon)
│   └─ logo-inverse.svg      #   Inverted version (black footer)
└─ src/
   ├─ proxy.ts               # Language routing: / → /zh or /en (cookie > Accept-Language > English)
   ├─ app/
   │   ├─ globals.css        # Brand colours, fonts, skeleton animation (Tailwind 4 @theme)
   │   ├─ fonts.ts           # Ma Shan Zheng / Noto Serif SC / Noto Serif
   │   ├─ api/photo/route.ts # Photo proxy: swaps the Key for a temporary image URL, then 302-redirects
   │   ├─ api/search/route.ts # "Load more" / "Nearest": live Google search
   │   └─ [locale]/          # /zh/… and /en/…
   │       ├─ layout.tsx     # <html lang>, header and footer, site-wide metadata
   │       ├─ page.tsx       # List page (SSR) + hreflang
   │       ├─ loading.tsx    # List skeleton
   │       ├─ error.tsx      # Friendly error page (with retry)
   │       ├─ not-found.tsx  # Bilingual 404
   │       └─ restaurant/[slug]/
   │           ├─ page.tsx   # Detail page (SSR + streaming dishes) + title/description/hreflang/JSON-LD
   │           └─ loading.tsx
   ├─ components/
   │   ├─ RestaurantExplorer.tsx  # Filter bar + sorting + card grid (client side, synced to the URL)
   │   ├─ RestaurantCard.tsx      # Card: photo, name, cuisine, 4.6 ★ · 1,280 reviews, area, price, open status
   │   ├─ PhotoCarousel.tsx       # Detail photo carousel (scroll-snap, photo attribution)
   │   ├─ SignatureDishes.tsx     # Signature dishes (async server component, loaded via Suspense)
   │   ├─ ReviewList.tsx          # Google reviews (original text + author + source + report link)
   │   ├─ MapEmbed.tsx            # Maps Embed iframe
   │   ├─ Header / Footer / LanguageSwitch / Rating / OpenStatus / PoweredByGoogle / Skeletons / ErrorState
   ├─ content/dishes.ts      # Option B: hand-entered signature dishes (keyed by place_id)
   └─ lib/
       ├─ places.ts          # Google Places client (Text Search / Place Details / Photos)
       ├─ cuisines.ts        # primaryType/types → 14 cuisine categories
       ├─ areas.ts           # Covered areas (centre + radius → search rectangle)
       ├─ ranking.ts         # Bayesian score, filtering, sorting, distance
       ├─ filters.ts         # URL query parameters ⇄ filter state
       ├─ dishes.ts          # Signature dishes: manual first, otherwise Claude analyses the reviews
       ├─ i18n.ts            # Chinese/English dictionaries, language detection
       ├─ slug.ts            # /restaurant/{name}--{place_id}
       ├─ format.ts / env.ts / types.ts
```

## 2. Data flow

```
Browser ──GET /──▶ proxy.ts ──307──▶ /zh or /en (based on NEXT_LOCALE cookie or Accept-Language)

[List page /zh?q=dumpling&cuisine=chinese&area=dominion-rd&price=1,2&open=1]
  page.tsx (server)
    └─ parseFilters(searchParams)
    └─ searchRestaurants(filters)  ── one request per selected cuisine, in parallel ──▶ POST places:searchText
         textQuery       = "{keyword} {cuisine search term} in {area}, Auckland"
         locationRestriction = area rectangle; if no area is chosen, the rectangle for all of Auckland
         openNow / priceLevels  are passed straight to Google
         ├─ keep only food and drink places that are OPERATIONAL; drop places clearly identified as a different cuisine
         ├─ nearestArea(lat/lng) → which area the card shows
         └─ returns results + nextPageToken (one per sub-query)
  ▼ SSR HTML (sorted by the overall score, good for SEO)
  RestaurantExplorer (browser)
    ├─ change keyword / cuisine / area / price / open now → router.push new URL → server searches Google again
    ├─ change sort (overall / rating / review count) or m → re-sort locally only, no Google request
    ├─ "Load more" → POST /api/search { query, tokens }   → next page (each query returns at most 60)
    └─ "Nearest" → POST /api/search { query, near }        → Google search centred on the user, sorted by distance
                   (location goes in the POST body only, never in the URL)

[Detail page /zh/restaurant/dumpling-palace--ChIJxxxx]
  placeIdFromSlug → getRestaurant(id, "zh")  ──▶ GET places/{id}?languageCode=zh-CN
  ▼ Streams the top info, buttons, reviews and map first
  <Suspense> SignatureDishes
    ├─ content/dishes.ts has this place_id → show the editor's picks (B)
    └─ otherwise, if ANTHROPIC_API_KEY is set → Claude analyses these 5 reviews → 3–5 dishes (A)

[Images] <img src="/api/photo?name=places/…/photos/…&w=640">
  route.ts ──▶ GET {photo}/media?skipHttpRedirect=true (with Key) → photoUri → 302 to Google's image server
```

**Where data is stored**: only `place_id` (in URLs and in `content/dishes.ts`). Ratings, reviews, photos and AI results are not written to a database. With `PLACES_CACHE_SECONDS=0` they are not cached either.

### Search coverage: why it can find every restaurant in Auckland

The site does not pre-fetch a fixed batch of restaurants. Every set of search conditions is a **live Google search** over Auckland (or the chosen area):

- **Searching by name or dish** (such as "Eden Noodles" or "xiao long bao") can find any restaurant in Auckland that Google knows about.
- **Each query** returns at most 60 results (3 pages × 20), a hard Google limit. Narrowing it with an area (about 40 suburbs in 5 regions, configured in `src/lib/areas.ts`) and a cuisine (up to 4 at once) gives near-complete coverage of every area × cuisine combination.
- **The overall-score ranking** applies to the results of the current search, and C is the average of those results.

**Why there is no "one ranking of all Auckland restaurants"**: that would require keeping the ratings and review counts of thousands of restaurants in your own database. Google's terms allow only place_id to be stored long-term, so this cannot be done compliantly. To have such a list, you would need data licensed elsewhere or ratings of your own.

### Links to Google Maps and Tripadvisor

Every card and detail page has two buttons. Each goes straight to **that restaurant's own page**:

- **Google Maps**: uses the `googleMapsUri` returned by the API. If it's missing, falls back to `google.com/maps/place/?q=place_id:{place_id}`.
- **Tripadvisor**: Tripadvisor URLs contain its own location_id, so the button first points to this site's `/go/tripadvisor?name=…&ll=lat,lng`. On click, the server calls the official **Tripadvisor Content API**:
  1. `location/search` by name and coordinates (within 1 km), keeping only matches where the name is at least half the same and the place is within about 500 m.
  2. `location/{id}/details` to get `web_url`, then a 302 redirect to that restaurant's Tripadvisor page.

  It's called only on click, so it uses little of the free quota. If `TRIPADVISOR_API_KEY` isn't set, or no reliable match is found, it falls back to a Tripadvisor search.

## 3. Ranking

```
Overall score = (v / (v + m)) × R + (m / (v + m)) × C
```

- R = restaurant rating, v = number of reviews, C = average rating of the current search results
- m defaults to 100 (`RANKING_MIN_VOTES`). The bottom of the list page also has a "Ranking settings" panel where you can try other values; they go into the URL as `?m=`.
- Other sort options: by rating (ties broken by review count), by review count, by distance (asks for the browser's location; if refused, falls back to the overall score).

## 4. Running locally

```powershell
npm install
copy .env.example .env.local   # then fill in GOOGLE_PLACES_API_KEY and the rest
npm run dev                    # http://localhost:3000
```

Enable in Google Cloud Console: **Places API (New)** (server key) and **Maps Embed API** (a separate browser key restricted by referrer).

## 5. Deploying to Vercel

1. Push to GitHub, then Import Project in Vercel (Next.js is detected automatically).
2. In Settings → Environment Variables, fill in the variables from `.env.example`. **Do not** add the `NEXT_PUBLIC_` prefix.
3. Set `SITE_URL` to your production domain (used for canonical and hreflang).

## 6. Cost estimate (please read)

Fetching ratings, open status and photos uses the Places **Enterprise** SKU, so cost grows with traffic:

| Action | API calls |
|---|---|
| One list page load / one change of search conditions | 1 Text Search call per selected cuisine (1 with none selected, at most 4) |
| One "Load more" click | 1 call per sub-query that still has a next page |
| One "Nearest" switch | Same as above |
| One detail page load | 1 Place Details call (with reviews) + 1 Claude call if no manual dishes |
| Each image | 1 Place Photo call (lazy-loaded, only fetched when scrolled into view) |

Changing the sort order or m does not call Google. `/api/search` accepts requests only from your own site's pages, but before launch you should still set Vercel Firewall / Rate Limiting rules for `/api/search` and `/api/photo`, and a budget alert in Google Cloud. `PLACES_CACHE_SECONDS>0` cuts the call count sharply, **but Google's terms restrict caching anything other than place_id**. Read the terms of your own contract before turning it on.

## 7. Signature dishes (Option A + B as built)

- **B, manual**: add entries to `src/content/dishes.ts` keyed by place_id. Put images in `public/dishes/`. Takes priority over AI.
- **A, AI**: when `ANTHROPIC_API_KEY` is set, calls `claude-opus-5-5` (effort: low, structured output) to pick out the 3–5 dishes mentioned most often and most positively. The page labels them "Compiled from Google reviews (AI-generated)". If the model's safety check refuses, the server falls back to another model automatically (`fallbacks: "default"`). To remove that behaviour, delete the `betas` and `fallbacks` lines in `lib/dishes.ts`.
- **Limitation**: the Places API returns at most 5 reviews, so the AI only sees those 5. Results are thin for restaurants with few reviews.
- **Upgrading to Option C (AI generates, an admin approves)**: add a database (such as Vercel Postgres) and a password-protected `/admin` page. The AI writes drafts into a `dishes(place_id, status, …)` table and approved ones are shown. Before doing this, confirm whether **storing AI summaries derived from Google reviews long-term** is allowed under the Google Maps Platform terms. The safest approach: the AI provides candidates only, and the dishes you publish are written and photographed by your editors (which is essentially Option B).

## 8. Compliance checklist (before launch)

- [x] Place data is fetched live; only place_id is stored long-term
- [x] "Powered by Google" attribution on the list page, detail page and footer
- [x] Reviews show the original text, author name (linked to their profile) and "Review from Google", plus a report link
- [x] Photos show author attribution (`authorAttributions`)
- [x] API key stays on the server; images go through a proxy so the key is never exposed
- [ ] Replace the `PoweredByGoogle` text with Google's official "Google Maps" attribution logo asset
- [ ] Add a privacy policy page (location is used only in the browser for distance sorting)
- [ ] Restrict the Embed Key in Google Cloud to your domain only

## 9. Known behaviour

- A missing restaurant URL returns the 404 page content with `noindex`. Because the page streams, the HTTP status is 200 (standard Next.js behaviour for streamed pages).
- Restaurant names in the list come from Google's English names, so the Chinese and English pages share the same URL. On the detail page, the name and opening hours follow the page language.
- `GOOGLE_PLACES_BASE_URL` is only for pointing at a local mock server during testing. Do not set it in production.
