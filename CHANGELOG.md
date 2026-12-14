# AI Radar release history

Dates use Malaysia time for this project record. The initial development was iterative. Only repository-backed releases below have commit references.

## 2026-12-14

- Added the nine-file developer handbook, AI assistant instructions, collaboration guide and product memory. Documentation only.
- Limited the sync workflow so only main publishes snapshots. Previously a pushed feature branch that changed sync.mjs or the workflow could be pushed to main by the bot, skipping review. Manual runs on other branches now test the script without publishing.
- Expanded automatic model summaries. Keyword rules now also cover video and audio output, summaries, multilingual, writing, chat, search, health, speed and cost, aliases that point to the latest version, and variants of an existing model. With the 14 December catalog, models showing "Not specified" fell from about 44% to 11%. Automatic summaries are labelled in all three languages. Handwritten briefs now match names regardless of case and punctuation.
- Recompressed the home banner and instructor photo as WebP. index.html fell from 3.9 MB to 0.78 MB, and the compressed download from about 2.7 MB to 0.44 MB. Brand icons and the seed catalog are unchanged. Re-encoding removed the banner's embedded C2PA provenance record.
- Gave each section its own address in each language (models/, news/, class/, zh/, ms/) and prerendered all 12 pages, so search engines and AI tools can read the content without running JavaScript. Each page has its own title, description, canonical link and language alternates, and a sitemap lists them. Old #models style links still work. Pages now builds and publishes through GitHub Actions, after each push to main and after each hourly sync. The offline worker caches each page under its own address.
- Added a page for every version of ChatGPT, Claude and DeepSeek in each language, about 300 pages under models/<name>/. Each shows the release or listing date, strengths and use case (labelled when automatic), tags, context size, the catalog description, source links and the family's version list, and is listed in the sitemap. The version name on the home cards and a link in the detail window open these pages. Pages are rebuilt with each hourly snapshot, so new versions get a page automatically.
- Added link previews, structured data, an About page and llms.txt. Every page now has Open Graph tags with a banner image for WhatsApp and Facebook, and JSON-LD describing the site and the page; model pages also carry a breadcrumb and the model's provider and release date. About AI Radar, in three languages, explains the data sources, release and listing dates and how summaries are written, and is linked from the home footer. llms.txt summarises the site and lists every model page for AI tools.
- Added WORKLOG.md, a shared session log. Both contributors and their AI tools read the newest entries before starting and add one before stopping. Documentation only.
- Made the site deploy wait for GitHub's own branch build and retry once if they collide. The first deploy after the merge failed this way while the hourly run succeeded. Needed until the Pages source is switched to GitHub Actions, which requires the repository owner.

## 2026-12-13

| Commit | Change |
|---|---|
| 28438cd | Published multilingual AI Radar on GitHub Pages |
| 4a34667 | Added standalone web installation, icons, manifest and offline shell |
| 4ee0d0e | Added official RSS stories and alternate model snapshots |
| 45c38a4 | Scheduled the hourly GitHub Actions refresh |
| 05398a5 | Aligned the mobile header and content at 95% |
| 41402c7 | Resolved the data source using the current Pages owner after the account rename |
| 5b0a118 | Updated the Download action in all three languages |
| c8e7c40 | Applied Download consistently to the mobile prompt |

Recurring snapshot commits are operational updates. Inspect [commit history](https://github.com/topapp-my/ai-radar/commits/main/) for their exact timestamps.

## 2026-12-12 · prototype

Selected AI Radar after exploring other class projects. Iterations introduced the three-family homepage, searchable directory, notification backfill, three languages, news, instructor recommendations and glass navigation. See [project memory](PROJECT_MEMORY.md) for the decisions behind these features.
