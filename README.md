# AI Radar

[Open AI Radar](https://topapp-my.github.io/ai-radar/) · [Model directory](https://topapp-my.github.io/ai-radar/models/) · [News](https://topapp-my.github.io/ai-radar/news/) · [AI Class](https://topapp-my.github.io/ai-radar/class/) · [About](https://topapp-my.github.io/ai-radar/about/)

AI Radar helps people choose a model for a job, check what changed and revisit updates they missed. It tracks selected catalogs. A listing date may be later than the vendor's announcement.

## Start with a question

- **Which model should I try?** Home shows three families with version, date, strengths and a practical example. Open version history to compare earlier releases.
- **What else is available?** Search AI Models by name, provider, time or modality. Open the source before relying on a capability.
- **What changed?** AI News separates stories, Coming Soon and model updates. The bell stores model discoveries in this browser. Read entries remain visible.
- **Can I learn from someone?** AI Class features an instructor recommendation and a separate future advertising slot.

English is the default. 简体中文 and Bahasa Melayu are available. Feed excerpts can remain in their original language.

## Install or share

Share the [current site](https://topapp-my.github.io/ai-radar/) directly. Open WhatsApp links in the phone browser. Choose **Download**. On iPhone use Safari → Share → Add to Home Screen. On Android use Chrome → Add to Home screen → Install. This installs a web app. No store package is distributed here.

## Run a local preview

Clone with your own GitHub account. From a terminal with Git and Python 3 installed run

```sh
git clone https://github.com/topapp-my/ai-radar.git
cd ai-radar
python -m http.server 8080 --bind 127.0.0.1
```

On Windows use `py -3` if needed. Open [the local preview](http://127.0.0.1:8080/). No dependency installation or AI key is needed. The preview reads public feeds. Section links such as models/ need the built site: run `node build.mjs` (Node 22 and Chrome; set CHROME_PATH if Chrome is elsewhere), then serve the `_site` folder instead. _site is generated and not committed. Production service worker registration requires HTTPS in this code. Use Node 22 for the optional sync task.

## Project handbook

| Need | Start here |
|---|---|
| Claude Code or Codex | [Claude instructions](CLAUDE.md) · [Shared agent rules](AGENTS.md) |
| Work across two computers | [Contribution and release guide](CONTRIBUTING.md) |
| Understand the system | [Architecture](ARCHITECTURE.md) · [Design](DESIGN.md) |
| See what was done in each session | [Work log](WORKLOG.md) |
| Understand decisions | [Project memory](PROJECT_MEMORY.md) |
| Follow changes | [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md) |

[Check workflow runs](https://github.com/topapp-my/ai-radar/actions). Feed checks are scheduled hourly and may be delayed. Always check the displayed MYT timestamps.
