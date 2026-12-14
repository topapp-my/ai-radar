# Project memory · 14 December 2026

This public record preserves product decisions and their rationale. Use [architecture](ARCHITECTURE.md) for current behavior and [roadmap](ROADMAP.md) for proposals. The running code and dated source announcements take precedence over old demo copy.

## Origin and scope

The original challenge was a short AI course app presentation. The COILO framework asked for context, objective, inputs, logic and output. The first concept, NEXUS, reconciled daily reports from eight companies. It explored synthetic data, source tracing, approval of corrections, bilingual voice or text tools and draft-only updates. A live prawn-fishing scoreboard was briefly considered. Both ideas were superseded. Their databases, credentials and workflows are outside AI Radar.

The pivot was driven by presentation clarity. Someone choosing an AI tool should see the version, date, strongest use and example without opening many sites. The ambition is broad market coverage. Current coverage depends on selected sources.

## Decisions in order

1. Start with the web. Keep updates in the app. A bell shows previous notifications, newest first, including read entries. No clear button. A request for example rows evolved into a requirement for genuine history. A seven-day sample was sparse, so the backfill expanded to 30 days. Label backfilled discoveries honestly.
2. Make familiar brands easy to find. The home page was simplified to three stacked families. Keep other brands, categories, time filters and alternative ordering in AI Models. Historical model names and counts are examples, never permanent rankings.
3. Show capabilities in plain language. Include strengths, actionable examples, release or listing date, version history and source links. The title and close button must remain reachable even after scrolling through a long history.
4. Replace decorative patterns with brand artwork. Use the D logo, sticky glass header, radio telescope banner and restrained card grid. The logo alone handles home navigation. Remove manual Check Updates and show the last check time. See [design](DESIGN.md).
5. Add AI News. Seedance video duration and possible future upgrades motivated a distinction between shipped features and previews. Use the original source to check version, duration, availability and dates. Do not turn speculation about next month into a launch date.
6. English became the default alongside Chinese and Malay. AI Class evolved from a lesson idea into instructor discovery. Only [David Hooi](https://davidhooi.com/) is currently recommended, with his [LinkedIn](https://www.linkedin.com/in/david-hooi/) and photo. Keep other instructors and ad inventory as Coming Soon. Do not imply sponsorship, invent credentials or enable payments.
7. The website was shared by link and moved to GitHub Pages. The current owner is topapp-my. Use the current URL everywhere. A previous Pages origin does not carry browser history or installed shortcuts to the new one. Share the web address through WhatsApp. Automatic WhatsApp delivery was deferred, with a test sender preferred for any future trial.
8. Mobile delivery uses an installable web app first. Store registration costs were discussed as estimates only. Recheck fees and testing requirements before any purchase. Uploading a native app is a separate project. Keep the mobile 95% width and Download wording.
9. Prioritize low ongoing cost. Catalog requests read metadata. News comes from public feeds. The scheduled task can run while every personal computer is off. A browser must still open to reconcile local notifications. No paid AI credentials are needed.
10. Support two computers and multiple contributors. Git history carries shared code. These guides carry the decisions. Use separate logins and short-lived branches. Branch names suggested in conversation were examples. No shared account or permanent personal branches are required.
11. 14 December 2026: start SEO and GEO with readable pages. Search engines and AI tools saw only the page shell, so every section is now prerendered in each language with its own address: English at the root, Chinese under zh/ and Malay under ms/. Pages publishes from GitHub Actions to allow the build. Separate pages for model versions cover only the three home families, ChatGPT, Claude and DeepSeek, and every version the catalogs list for them. They are small static pages generated from the hourly snapshot, so their content never goes beyond the catalog data and handwritten briefs. The About page states only what the docs record: sources, date meanings, how summaries are made and that the code is public. It names no operator and gives GitHub issues as the way to report mistakes. A custom domain is planned for later; the build takes its address from Pages, so it needs no code change.

## Presentation walkthrough

Ask the audience how they would check whether an AI tool can make a 30-second ad. Open the relevant official story and check its source. Return via the logo, compare three model families and show the bell's dated history. Finish with AI Class and the recommended instructor. Verify the story before presenting because rolling feeds change.

## What to retain

Record future decisions with date, reason, affected feature and status. Keep personal chat, message recipients, local paths and credentials private. Do not infer that an idea shipped just because it was discussed.
