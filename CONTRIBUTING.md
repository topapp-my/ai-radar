# Working together on AI Radar

Each person uses their own GitHub login and accepts repository access before pushing. Never share passwords, access tokens or browser sessions. Each computer needs its own clone. Uncommitted edits and browser data stay on that machine.

## Start a task

After cloning as described in [README](README.md), run

```sh
git remote -v
git status --short --branch
git fetch origin
git log -5 --oneline origin/main
```

Then read the newest entries in [WORKLOG.md](WORKLOG.md) to see what the other contributor did and left open. Add your own entry at the top before you stop work.

If changes are present, identify their owner and save them on the correct branch before switching. For a clean tree and a new task use a unique branch name, for example

```sh
git switch main
git pull --ff-only origin main
git switch -c feature/news-filter
```

Coordinate ownership of functions in index.html. Two people can work in parallel on separate branches. Avoid simultaneous rewrites of the same section.

## Hand off to another computer

Commit only reviewed files and push the branch before changing machines. Example for a UI-only change

```sh
git diff -- index.html
git add -- index.html
git diff --cached --check
git diff --cached --stat
git commit -m "Improve the news category filter"
git push -u origin feature/news-filter
```

On the second computer fetch origin, switch to the same branch and run `git pull --ff-only`. For the first checkout use `git switch --track origin/feature/news-filter`. If histories diverge, inspect both sets of commits and merge intentionally. Preserve both authors' work. Avoid editing the same branch concurrently.

## Verify before merging

- Run the local server. Check 320px and 390px widths plus desktop. Verify no horizontal overflow, header pinning, close buttons and logo navigation.
- Run `node build.mjs` and serve _site. Visit every section in all three languages, refresh each address, open an old #models link, change languages and reopen. Test search, filters, details, sources, previous versions and class links.
- Use an isolated browser profile for notification tests. Check first-load backfill, repeated checks, one new model, read persistence and an unavailable source. Never clear another user's site data.
- Check news ordering, duplicates, stale timestamps and Coming Soon labels. Test Download on mobile and desktop. Test offline reload only after a successful HTTPS visit.
- For sync changes run `node --check sync.mjs`. Copy sync.mjs and updates.json to a temporary directory and run `node sync.mjs` there with network access. Inspect all four timestamps, counts and errors. Verify a failed source retains previous data.
- After a build, open a page with JavaScript off or read its HTML: the section text, title, canonical and hreflang links must be there. Open a few model pages under models/ in each language, check the version list links and the language selector, and check 320px width. Check about/ and llms.txt. Paste a page into a structured data validator, such as the Schema.org validator, after changing setMeta or the page shell.
- Review the diff for credentials, local files and unrelated generated changes. There is no full automated UI suite in this snapshot.

## Release and recovery

Open a pull request into main. Include scope, test results, screenshots for UI edits and remaining risks. Ask the other contributor to review. This is a recommended practice, not an assertion of enforced branch protection. The scheduled bot writes updates.json directly to main, so evaluate its permissions before adding mandatory reviews.

After merge, check [Actions](https://github.com/topapp-my/ai-radar/actions) for the Build and deploy site run and verify the [public site](https://topapp-my.github.io/ai-radar/) in a fresh session. Check news and model timestamps separately. A successful feed run alone does not prove a UI release.

Pages publishes from GitHub Actions. If the build itself fails and blocks releases, an owner can switch Settings → Pages → Source back to Deploy from a branch (main, root). index.html still works alone there, but section addresses such as models/ then show 404 on refresh until the Actions source returns.

If a release breaks the site, revert the specific offending commit through a new PR. For a merge commit verify its parent before reverting. Avoid restoring an entire old tree over newer data or another contributor's edits.
