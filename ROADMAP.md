# Roadmap

These are candidates for discussion. No release dates, budgets or third-party integrations are approved by this list.

## Reliability first

- Add repeatable fixtures for duplicates, aliases, malformed dates, partial failures, stale caches and read-state migrations. Verify repeated imports create no duplicate notices.
- Review provider coverage and filter unrelated company news. Distinguish announced dates, region availability and listing times. Give previews a verification or expiry rule.
- Test a more robust RSS parser, validate source URLs and measure payload size. Review retention and growth of hourly snapshot commits.
- Evaluate newer GitHub Actions versions after runner deprecation warnings. Preserve the bot's ability to publish snapshots under any future branch rules.

## Collaboration and usability

- Consider separating CSS, data adapters, models, stories, classes and notifications from index.html. Move one area per PR with visual comparisons. Preserve relative URLs and offline behavior.
- Explore favorites, brand following, saved comparisons and side-by-side version changes. Decide whether history should stay local or offer an opt-in account sync.
- Explore an accessible mobile push experience with explicit opt-in, unsubscribe, throttling and deduplication. Existing bell history remains available without push.

## Optional integrations and business ideas

- Test WhatsApp alerts only after choosing a sender, verifying recipients and confirming consent and cost. Never send test traffic to arbitrary numbers.
- Evaluate multilingual AI summaries and natural-language search with official citations, server-side credentials and a spending limit. Avoid paid calls until approved.
- Assess Android and iOS store distribution after web testing. Recheck current store policies and developer fees. No native release has been submitted through this work.
- Consider clearly disclosed instructor advertising, sponsored listings and optional premium alerts. Keep editorial recommendations independent. Teacher onboarding and payments require a separate decision.
