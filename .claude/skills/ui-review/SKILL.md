---
name: ui-review
description: Review the UI changes of the current branch or a PR by walking them in a real browser.
disable-model-invocation: true
argument-hint: '[PR number] [base URL, default http://localhost:4200]'
---

Review what a branch changes in vuestra-ui by using the running app, the way a reviewer clicking through it would. You build the **plan** here; the `ui-reviewer` subagent drives the browser.

## 1. Find the served checkout

The review runs against whatever serves the base URL (default `http://localhost:4200`). That server belongs to the developer: use it as it is, and leave it running.

- Find the process: `ss -ltnp 'sport = :<port>'`, then `readlink /proc/<pid>/cwd` is the **served checkout**.
- With a PR number: `gh pr view <n> --json headRefName,baseRefName,title,body`. The served checkout's branch (`git -C <checkout> branch --show-current`) must be the PR's head branch.
- Without one: the branch under review is the served checkout's current branch, against `develop`.

Done when the served checkout is on the branch under review. When it is not, or nothing listens on the port, stop and tell the user what to start or check out (`npm start` in the right checkout). Switching branches in a served checkout is the user's call.

## 2. Check the environment

`curl -s <base URL>/config.json` gives `apiUrl` and `auth.iamServer`. Each must answer an HTTP request. Done when the app, the backend and Keycloak all respond; otherwise stop and name the one that is down.

## 3. Write the plan

Collect the change from the served checkout: `git diff --name-only origin/<base>...HEAD` plus uncommitted files from `git status --porcelain` (the dev server serves the working tree). Read the diff, and the PR title and body or the linked issue, to learn what the change is meant to do.

Turn it into **flows**. A flow is one user-visible change: the route where it lives (full URL), what to do there, and what the user should see. Find the route by following `apps/vuestra/src/app/app.routes.ts` into the library's `feature-shell` or `feature` routes. Some mappings are not obvious from names:

- `/organizations` is the `persons` domain; `/profile` and `/users` are `users`.
- `comments`, `attachments`, `tickets`, `time-logs`, `libs/components` and `libs/pro` have no route of their own. Grep the selector of the changed component (`vx-…`, `vp-…`) to find the pages that host it, and pick the one or two pages where the change shows most.
- `apps/horizons` is the component showcase, outside this review.

Done when every changed file is either covered by a flow or listed as **not user-visible** with its reason (spec, data-access without UI effect, build config). Show the plan to the user in one compact table before dispatching.

## 4. Dispatch the reviewer

Create the **run directory** `<vuestra-ui root>/ui-reviews/<YYYY-MM-DD-HHMM>-<branch slug>/screenshots/`. The vuestra-ui root is the repository holding this skill (three levels above its base directory); `ui-reviews/` is gitignored there.

Dispatch the `ui-reviewer` subagent with: base URL, branch under review, served checkout path, the absolute run directory, the change's purpose in two or three sentences, and the plan. If the subagent type is missing, Claude was started outside vuestra-ui: tell the user to run `/add-dir <vuestra-ui path>` or start Claude in vuestra-ui, then dispatch again.

## 5. Write the report

Write `<run directory>/report.md`:

```markdown
# UI review: <branch> (<PR #n and title, if any>)

<date> · commit <short sha> · <base URL>

<the change's purpose, two or three sentences>

## Plan

<the table from step 3>

<the reviewer's report, unchanged: Findings, Flows, Not reviewed>

## Not user-visible

<the list from step 3>
```

Done when every screenshot the reviewer's report links exists in `screenshots/`. In chat, give the findings as a short ranked list (one line each) and the absolute path of `report.md`. Fixing the findings is a separate request from the user.
