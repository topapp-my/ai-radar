# System architecture

A static GitHub Pages app with two independent refresh paths and a prerendering build step. [index.html](index.html) contains the interface, styles, inline JavaScript, seed records, curated stories and embedded artwork. There is no application server, login database or paid inference call in this version.

## Data paths

| Source | Snapshot key | Purpose |
|---|---|---|
| [OpenAI RSS](https://openai.com/news/rss.xml) | feeds[0] | Official stories |
| [Google AI RSS](https://blog.google/technology/ai/rss/) | feeds[1] | Official stories |
| [OpenRouter](https://openrouter.ai/api/v1/models) | feeds[2] | Model listings |
| [Models.dev](https://models.dev/api.json) | feeds[3] | Selected providers with release dates |

Browser model indexes 0 and 1 correspond to snapshot indexes 2 and 3. Keep this offset when editing fallback logic.

### Scheduled refresh

[radar.yml](.github/workflows/radar.yml) runs [sync.mjs](sync.mjs) on Node 22 in a standard Ubuntu runner. Cron targets minute 23 of each hour. Manual dispatch and pushes to main that change the script or workflow also trigger it. The job has contents write access and serializes runs under radar-sync. Only runs on main publish updates.json. A manual run on a feature branch executes sync.mjs as a test and pushes nothing. Pushes to feature branches do not trigger it.

The script loads [updates.json](updates.json), requests the four sources concurrently with 30-second timeouts, replaces successful slices and writes the combined snapshot. It rejects model feeds below 40 normalized records. On individual failure it sets a failing exit code but the publishing step can still commit successful sources. Review each source timestamp even when a commit exists.

RSS parsing uses string matching. Only same-origin links with nonfuture dates within 90 days qualify. Each source contributes up to 30 entries with up to 320 description characters. Recent entries within 14 days matching phrases such as “coming soon” or “will launch” receive a preview flag. This heuristic can miss announcements or flag a story about a later rollout. There is no automatic verification of launch dates.

### Pages, languages and the build

Each section has a real address in each language. English sits at the root, Chinese under zh/ and Malay under ms/: `/`, `models/`, `news/`, `class/`, `zh/`, `zh/models/` and so on, 12 pages in all. parsePath reads the section and language from the address and the site root R from what is left, so the same code works under /ai-radar/ and on a future custom domain. pathFor builds relative links from the current page. go switches sections with history.pushState without reloading; popstate restores them. legacyHash rewrites old links such as #models to models/ so shared links keep working. The language comes from the address. The selector saves radarLang and opens the same section in the new language. An English address redirects a visitor who saved Chinese or Malay before; crawlers have no saved choice and get English. setMeta sets the title, description, canonical link and hreflang alternates for each section and language, the link preview tags (Open Graph and a large Twitter card using og.jpg) and a JSON-LD graph with the WebSite and the section as WebPage or CollectionPage. headMeta and headLink update existing tags rather than adding duplicates.

[build.mjs](build.mjs) needs Node and Chrome, no packages. It serves the repository locally, opens every section in every language in headless Chrome with ?prerender=1 and saves the resulting HTML in _site/. In prerender mode the page reads the local updates.json instead of the live catalogs, skips check, the unread count and the service worker, empties the sections that are not shown and marks the document with data-prerendered. The build stops if a page lacks that mark or its main content. It keeps the first copy of each repeated embedded logo outside the script and replaces later copies with a 1-pixel placeholder, which the app redraws on load. It then writes a page for every version of the three home families at models/<slug>/ in each language, about 100 versions and 300 pages. For these it opens each language once with ?prerender=1&export=models: exportModels collects family, explain, dates, tags, context, the catalog description and https source links, already translated, into a JSON script element. slugOf turns the model name into the address, so a renamed catalog entry gets a new address; the build stops on an empty or duplicate slug. Model pages are small static pages, about 55 KB each, rather than copies of the app. They reuse the site's styles without embedded images, the same header and the app's detail window look, link every version of the family, and carry their own title, description, canonical and hreflang links. They run no app code: the language selector saves radarLang and opens the same model in that language. In the app, modelPath links the home card version name and the detail window of a family version to its page. parsePath treats models/<slug>/ as the directory if the app ever runs there. All static pages share one shell in build.mjs with the same head tags as setMeta. Model pages add a BreadcrumbList and describe the model as a CreativeWork created by its provider; datePublished is given only for a Models.dev release date, never for a listing date. The build also writes about/ in each language: what the site does, data sources, how to read dates and how summaries are written, from the about text in build.mjs. Keep that text to facts recorded in these docs. The home footer links to it. The build then copies og.jpg, the manifest, worker, icons and snapshot, and writes sitemap.xml with hreflang alternates for all pages, robots.txt and llms.txt, an English summary for AI tools with the main pages and every model page with its date and strengths. Like robots.txt, llms.txt is read at a domain root, so it takes full effect with a custom domain. SITE_URL sets the public address used in canonical links and the sitemap. GitHub only reads robots.txt at a domain root, so it takes effect once the site has its own domain.

[deploy.yml](.github/workflows/deploy.yml) builds and publishes _site to Pages on pushes to main (except updates.json alone) and on manual dispatch. The Pages source should be GitHub Actions. As of 14 December 2026 the repository still uses the branch source, which only the owner can change. GitHub then also publishes the plain repository on every push to main, and the two can collide. deploy.yml therefore waits for a queued or running branch build, deploys after it and retries once a minute later if a deployment is still in progress. If the branch build still lands last, section addresses show 404 on refresh until the next hourly deploy. radar.yml calls it after each hourly sync, because a commit made by the bot does not start other workflows. Every deploy therefore carries the newest snapshot in the prerendered text.

### Browser refresh

- showPage shows the section that currentPage reads from the address, updates the nav links and aria-current and calls setMeta. merge initializes from saved data or the seed. check runs on load, hourly while open and on returning to a stale tab. Browser timers may pause.
- check requests the model endpoints directly with 18-second timeouts. bulletin requests the main branch snapshot from raw.githubusercontent.com using the Pages owner, with topapp-my as fallback. Local preview therefore reads the hosted snapshot, not local updates.json.
- A failed direct model request can use a newer corresponding snapshot. Otherwise the previous data remains. Last updated uses the older of the two model check times in MYT. It is not a release date.
- normalize in both files maps aliases, strips selected punctuation, filters unsupported entries and builds provider/model keys. model.i = 0 means OpenRouter listing, 1 means Models.dev release. merge keeps source records and favors a release date on a match. Aliases and coding tags are approximate.
- family, spotlight, explain and versions choose the featured rows and examples. explain first uses a handwritten entry in briefs, matched by curatedBrief on the model name with case, spaces, dots, hyphens and underscores ignored. Otherwise it applies traitRules, keyword rules over the catalog description plus output tags. It shows up to four strengths, and the first two matching rules supply the use case, so specific rules come first. autoNote labels these automatic summaries in the home card and detail modal. New rule labels need Chinese, English and Malay entries at the front of vocabulary so longer phrases are translated before shorter words. choose filters the directory. detail displays the underlying record. applyBulletin merges curated and fetched stories, compares URLs without trailing slashes and sorts by date. newsPage and article render original excerpts. No generative summarizer runs.
- classPage, teacherInfo and adInfo serve curated content. pinBar controls sticky navigation. installRadar uses a pending browser install prompt where available and otherwise opens platform instructions.

## Persistence and offline behavior

| Location | Contents |
|---|---|
| localStorage radarV1 | Model feeds, checked times, baseline, seen keys, history, read flags and archiveMonth1 |
| localStorage radarLang | 0 Chinese, 1 English, 2 Malay |
| localStorage newsCache | Cached stories and RSS check times |
| Cache Storage | Shell managed by [sw.js](sw.js) |

The first catalog establishes a baseline. A one-time 30-day backfill checks normalized display names and marks entries archive. Later unseen model keys create local unread records at discovery time. readOne preserves records. There is no cloud notification account. Different devices, profiles and origins have separate histories. Clearing site data can erase them.

[manifest.webmanifest](manifest.webmanifest) uses relative scope and start URL. HTTPS registers the worker at the site root. It prefers the network for page visits and the shell files, caches each page under its own address and offline falls back to that page or else the home page, whose app shows the right section. External API calls bypass it. Bump shell cache versions carefully and test existing installs. No push subscription or background phone delivery exists.
