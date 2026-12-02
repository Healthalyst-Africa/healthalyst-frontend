---
status: accepted
date: 2026-12-02
decision-makers: "@gh-i19n"
---

# 003 Screenshots go to Slack, not git

## Context and problem statement

Every pull request that changed a screen committed its screenshots under
`docs/screenshots/<change-name>/`, and a `Pull request screenshots` workflow
was meant to post them to Slack. The workflow needed a Slack webhook secret
that was never set, so it skipped every time and no screenshot ever reached
Slack. Meanwhile 31 images (3.7 MB) built up in the repository, and they are
rarely looked at once a pull request merges. Screenshots exist for
stakeholders, who are not technical and follow work in Slack, not on GitHub.
Issue #67.

## Decision drivers

- Stakeholders must see every new or changed screen in Slack.
- No screenshots in the repository, remote or local.
- No secrets or workflows that can fail silently.

## Considered options

- Keep committing screenshots and set up the Slack webhook.
- A separate `screenshots` branch that the Slack workflow reads from.
- Claude posts screenshots to Slack directly from a folder outside the
  repository when it opens the pull request.

## Decision outcome

Chosen option: Claude posts screenshots directly. Screenshots are saved in
`${TMPDIR:-/tmp}/okrena-screenshots/<change-name>/`, posted to
`#healthalyst-development-frontend` with a plain-English message and the pull
request link, then deleted. `docs/screenshots/` is ignored, the existing
images are removed, and the workflow is deleted. The rule lives in the
**Screenshots** section of `CLAUDE.md`, which the `ai-native-sdlc` plugin's
`open-pull-request` skill follows.

### Consequences

- Good, because screenshots never enter git, and stakeholders get them in
  Slack with a message written for them.
- Good, because nothing depends on a webhook secret.
- Bad, because posting needs a Claude session with the Slack connector. A
  pull request opened by hand, or without the connector, has its screenshots
  posted by the person instead.
- Neutral: the images removed here remain in git history; rewriting history
  was not worth it for 3.7 MB.

### Confirmation

- `docs/screenshots/` is in `.gitignore`.
- Review flags any image committed to the repository (`REVIEW.md`).
