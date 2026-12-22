---
name: ui-review
description: Review the UI changes of a branch or PR, or one page of the app, by walking them in a real browser.
disable-model-invocation: true
argument-hint: '[PR number | route like /projects/:slug/details] [base URL, default http://localhost:4200]'
---

Review vuestra-ui by using the running app, the way a reviewer clicking through it would. You build the **plan** here; the `ui-reviewer` subagent drives the browser. The argument picks the **mode**:

- **Branch mode** (no argument or a PR number): review what the branch changes.
- **Route mode** (an argument starting with `/`): review one page as it stands, as if it had just been built.

## 1. Find the served checkout

The review runs against whatever serves the base URL (default `http://localhost:4200`). That server belongs to the developer: use it as it is, and leave it running.

- Find the process: `ss -ltnp 'sport = :<port>'`, then `readlink /proc/<pid>/cwd` is the **served checkout**. A container (`docker-proxy`, such as the docker stack's UI on port 80) has none.
- Branch mode with a PR number: `gh pr view <n> --json headRefName,baseRefName,title,body`. The served checkout's branch (`git -C <checkout> branch --show-current`) must be the PR's head branch.
- Branch mode without one: the branch under review is the served checkout's current branch, against `develop`.
- Route mode: any server will do. Without a served checkout, read code in the repository holding this skill, and note in the brief which build is served (`docker inspect` gives the image and its date).

Done when you know which code is served. In branch mode, when the served checkout is not on the branch under review, or nothing listens on the port, stop and tell the user what to start or check out (`npm start` in the right checkout). Switching branches in a served checkout is the user's call.

## 2. Check the environment

`curl -s <base URL>/config.json` gives `apiUrl` and `auth.iamServer`. Each must answer an HTTP request. Done when the app, the backend and Keycloak all respond; otherwise stop and name the one that is down.

## 3. Write the plan

The plan is a list of **flows**. A flow is one user-visible change or one area of a page: the route where it lives (full URL), what to do there, and what the user should see.

Find routes by following `apps/vuestra/src/app/app.routes.ts` into the library's `feature-shell` or `feature` routes. Some mappings are not obvious from names:

- `/organizations` is the `persons` domain; `/profile` and `/users` are `users`.
- `comments`, `attachments`, `tickets`, `time-logs`, `libs/components` and `libs/pro` have no route of their own. Grep the component's selector (`vx-…`, `vp-…`) to find the pages that host it, and pick the one or two pages where it shows most.
- `apps/horizons` is the component showcase, outside this review.

**Branch mode.** Collect the change from the served checkout: `git diff --name-only origin/<base>...HEAD` plus uncommitted files from `git status --porcelain` (the dev server serves the working tree). Read the diff, and the PR title and body or the linked issue, to learn what the change is meant to do. Done when every changed file is either covered by a flow or listed as **not user-visible** with its reason (spec, data-access without UI effect, build config).

**Route mode.** Resolve the route to its component and read it with the child components its template uses. List every area of the page (cards, tables, stats, header, tabs) and every action it offers (buttons, links, dialogs, switches, uploads). Add flows for the edge cases the page can reach: a record without data (empty states) and an ID that does not exist. Done when every area and action is covered by a flow.

Both modes: flows go through with writes (save, delete, state changes), since the review runs against a throwaway database. A flow that needs data which only exists in certain states (an active sprint, a closed milestone) names the record to use, or says to create one with the `ui-review` prefix. Show the plan to the user in one compact table before dispatching. When the user says the database must stay as it is, tell the reviewer in the brief.

## 4. Dispatch the reviewer

Create the **run directory** `<vuestra-ui root>/ui-reviews/<YYYY-MM-DD-HHMM>-<branch or route slug>/screenshots/`. The vuestra-ui root is the repository holding this skill (three levels above its base directory); `ui-reviews/` is gitignored there.

Dispatch the `ui-reviewer` subagent with: base URL, the mode, branch under review (branch mode), the checkout to read code in and which build is served, the absolute run directory, the purpose of the change or page in two or three sentences, and the plan. If the subagent type is missing, Claude was started outside vuestra-ui: tell the user to run `/add-dir <vuestra-ui path>` or start Claude in vuestra-ui, then dispatch again.

## 5. Write the report

Write `<run directory>/report.md`:

```markdown
# UI review: <branch (PR #n and title, if any) | route>

<date> · <commit short sha or served image and date> · <base URL>

<the purpose of the change or page, two or three sentences>

## Plan

<the table from step 3>

<the reviewer's report, unchanged: Findings, Flows, Not reviewed>

## Not user-visible

<branch mode: the list from step 3>
```

Done when every screenshot the reviewer's report links exists in `screenshots/`. In chat, give the findings as a short ranked list (one line each) and the absolute path of `report.md`. Fixing the findings is a separate request from the user.
