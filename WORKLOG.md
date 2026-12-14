# Work log

A shared record of every working session, newest first, so both contributors know what was discussed, decided and done, and what is still open. Read the latest entries before starting. Add an entry before ending a session, even if nothing was committed.

Write summaries, not transcripts. Leave out personal details, private messages, credentials and local paths. Product decisions that should last also go into [project memory](PROJECT_MEMORY.md), and shipped changes into the [changelog](CHANGELOG.md).

Template:

```md
## YYYY-MM-DD · <who> (with <tool>)

**Discussed:** ...
**Decided:** ...
**Done:** PRs, commits, what is live
**Not verified:** ...
**Open / next:** ...
```

## 2026-12-14 · karwengxx-sketch (with Claude Code)

**Discussed**

- An SEO and GEO audit of the live site. Search engines and AI tools saw only the page shell, with no per-section addresses, no sitemap and no structured data. The fixes were split into three steps.
- Why deploys could collide: Pages still uses the "Deploy from a branch" source, and only the repository owner (topapp-my) can switch it to GitHub Actions. karwengxx-sketch has write access, not admin.
- A new name. airadar.com and airadar.ai are registered by someone else. Malay names were ruled out; the name should be premium English and contain "AI". Registry (RDAP) checks on 14 December found the .com taken for every AI-prefixed candidate, but these free on both .ai and .my:
  - AI Meridian (recommended: distinctive, premium, easier to trademark)
  - AI Observer (clearest meaning, but a common word)
  - AI Zenith, AI Sightline, AI Lodestar
  - Trademarks were not checked. Nothing was bought.

**Decided**

- Section addresses: English at the root, Chinese under zh/, Malay under ms/. Old #hash links keep redirecting.
- Model pages cover only the three home families (ChatGPT, Claude, DeepSeek).
- The About page states only documented facts and names no operator.
- Step 3 shipped under the current name. The rename comes later as one change.

**Done (all merged into main and live)**

- PR #1 workflow fix, PR #2 automatic model summaries, PR #3 compressed images.
- PR #4, step 1: per-section addresses in three languages, 12 prerendered pages, sitemap, robots.txt, build and deploy workflow.
- PR #5: deploy waits for GitHub's branch build and retries once.
- PR #6, step 2: a page for every ChatGPT, Claude and DeepSeek version, about 100 per language.
- PR #7, step 3: link previews (og.jpg), JSON-LD structured data, About page in three languages, llms.txt. Deploy built 315 pages. The Schema.org validator reported 0 errors and 0 warnings on a model page.

**Done (not merged yet)**

- Started this work log. The rule to read it at the start and add an entry at the end of every session is in AGENTS.md, CLAUDE.md, CONTRIBUTING.md and README (branch docs/worklog).

**Not verified**

- How WhatsApp and Facebook render the link preview.
- Offline reload through the service worker after these changes.

**Open / next**

- Choose the new name (decision expected the evening of 14 December). Then rename "AI Radar" everywhere in one branch: index.html, manifest, build.mjs (shell, About, llms.txt) and docs. Recheck domain availability before buying.
- Buying the domain is done by a person, not by the AI tool. The owner topapp-my must add the custom domain in Pages settings and should switch the Pages source to GitHub Actions.
- After the domain: register the site in Google Search Console and submit the sitemap.
