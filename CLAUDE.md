# Claude Code · AI Radar

@AGENTS.md

Read the shared rules above or open [AGENTS.md](AGENTS.md) explicitly if imports are unavailable. Use [project memory](PROJECT_MEMORY.md) for product decisions and [the release log](CHANGELOG.md) for shipped changes. Follow [the collaboration guide](CONTRIBUTING.md) on every machine.

## First session on another computer

1. Confirm the repository is topapp-my/ai-radar and inspect the working tree. Fetch origin and compare the current branch to origin/main. Preserve local changes.
2. Read the latest entries in [WORKLOG.md](WORKLOG.md), the latest commits and the user's current request. Previous chat sessions are private and do not follow a clone; the work log is how sessions are handed over.
3. Locate the affected functions in [the architecture guide](ARCHITECTURE.md). Check [design](DESIGN.md) before touching UI. Treat [the roadmap](ROADMAP.md) as proposals.
4. Make the requested change, test, inspect the diff and explain any remaining risks. Use a feature branch for collaboration.

## Example handoff

> Continue AI Radar from the latest shared commit. Read the repository instructions, tell me which branch you are on and flag conflicting edits. Work on the requested feature only. Test mobile and desktop and report what is live versus what is local.

Update durable project decisions in the relevant guide. Keep personal details and transcripts out of commits.
