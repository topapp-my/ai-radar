# System architecture

A static GitHub Pages app with two independent refresh paths. [index.html](index.html) contains the interface, styles, inline JavaScript, seed records, curated stories and embedded artwork. There is no application server, login database or paid inference call in this version.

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

### Browser refresh

- showPage handles #home, #models, #news and #class. merge initializes from saved data or the seed. check runs on load, hourly while open and on returning to a stale tab. Browser timers may pause.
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

[manifest.webmanifest](manifest.webmanifest) uses relative scope and start URL. HTTPS registers the worker, which prefers network for same-origin shell requests and falls back to cached navigation, manifest and icons. External API calls bypass it. Bump shell cache versions carefully and test existing installs. No push subscription or background phone delivery exists.
