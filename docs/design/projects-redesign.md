# Projects redesign: handoff brief

This brief covers the redesign of the projects views (`libs/projects/*`). It builds on the merged app layout and theme work: frame, heading with badge and description, `vx-stat` KPI cards, bordered tables, `primaryText` and the status text tokens are all on `develop`.

**Target design:** the "Projects redesign" page of the design canvas, https://claude.ai/artifact/BXUAmKV4ezEQvHXFDpB7hM. It shows nine screens in Pink & Taupe, light and dark, with notes next to each. Where this brief and the canvas differ, the canvas wins on looks and this brief wins on behavior.

Feature specs: `vuestra-docs/platform-docs/services/projects` (projects, workflows, kanban, scrum, attachments). Stay within them; this brief points out the few places where it goes beyond.

## Principles (same as the Account redesign)

1. White page, gray frame; cards white with `border` and a tiny shadow.
2. **Exactly one primary action per view.** Every other action is `variant="outline"`; destructive actions go into a ⋯ menu.
3. Brand color only for emphasis: the primary button, the active nav item and tab, links, selected rows.
4. **Status is quiet.** Soft tags or a colored dot. Only Urgent/High priority and overdue dates get color (`destructiveText`, `warningText`).
5. Existing tokens only. Don't add colors; don't change token values.
6. No invented copy or data. Show what the API has; empty states say what is missing.

## Shared building blocks

Put these in `libs/projects/ui` so all views use them:

| Component | Content |
|---|---|
| `IssueKey` | Issue type icon (`IssueTypeIcon`, 15px, `muted-foreground`, with `aria-label`) + business ID in mono 12.5px `muted-foreground`, no wrap. Links to the issue. |
| `WorkflowStateLabel` | 8px dot + state name. Dot color by `WorkflowStateCategory`: TODO `muted-foreground`, IN_PROGRESS `info`, DONE `success`. Replaces the colored state pills. |
| `IssuePriorityLabel` | Urgent: alert icon + text in `destructiveText`, weight 600. High: up-chevron + text in `warningText`. Normal/Low: plain `muted-foreground` text. |
| `DueDate` | Date, or `—`. When past and the issue isn't done: "{date} · overdue" in `destructiveText`. |
| `PersonAvatar` | 24px round initial avatar with the full name as `aria-label`/tooltip; unassigned is a dashed empty circle labelled "Unassigned". |
| `ProjectStatusTag` | Active: soft success tag with a dot. Inactive/Archived: outline tag. |

Use relative dates for "Updated" (today, yesterday, then "Oct 25") and absolute dates elsewhere.

## Views

Suggested PR split: (1) shared blocks + Projects + Issues, (2) project shell + Overview, (3) Backlog + Sprint + Board, (4) Milestones + Workflow + Issue.

### 1. Projects overview — `projects-overview/`

- Heading "Projects", description "All projects of your organization, their type, status and manager." Primary: **New project**.
- Toolbar: search field (max 420px), segmented control All / Active / Archived, filter chips Type and Manager (dashed pill, `+` icon; filled `secondary` when set).
- Table columns: Project (30px initials tile on `muted`, name as link in `foreground` weight 600, "Created {date}" below in 12px), Type (plain text), Status (`ProjectStatusTag`), Manager ("Not set" muted), Due (project `dueDate` or `—`), and a ⋯ menu with Edit/Delete. **Remove the per-row Delete buttons.**
- Footer inside the card: "1–10 of 110 projects", rows per page, Previous/Next.

### 2. Issues overview — `issues-overview/`

- Heading "Issues", description "Issues across all projects." Primary: **New issue**.
- Toolbar: search, filter chips Project, State, Assignee, Priority, Type; on the right a List / Board segmented control (Board can come later, then leave it out).
- Columns: select checkbox, Key (`IssueKey`), Title (link, `foreground` weight 500, may wrap), State, Priority, Assignee (avatar), Due, Project (outline tag linking to the project), Updated (relative).
- Move Created, Start date and Creator into a **Columns** menu, hidden by default.
- Selected rows use the existing selected style. With a selection, show a bar above the table (secondary fill, primary outline): "{n} selected" · Move to state · Assign · Delete (`destructiveText`).
- Footer: "{n} issues · {m} overdue" and the Columns button.

### 3. Project shell — `view-project/view-project.ts`

- Title is the project name, with `vx-heading-badge`s for type (primary soft tag), status (`ProjectStatusTag`) and "Scrum" (outline) when `scrumEnabled`. Description: "{Type} project in sprints. Created by {creator} on {date}." (drop "in sprints" without Scrum).
- Actions: ⋯ (Delete), Edit (outline), **New issue**. In the Backlog, Sprint, Board, Milestones and Workflow tabs, "New issue" becomes outline because the tab has its own primary (Complete sprint, New milestone, …). Keep the `c` and `d` shortcuts.
- Tabs in this order: Overview (was Details, keep the `details` route), Issues, Board (was Boards), Backlog, Sprint, Milestones, Workflow. Counts as a small muted pill on Issues, Backlog and Milestones.
- **Remove the persistent "Recent Issues" column** (`col-span-3` with `project-issues`). Tab content gets the full width. Recent issues move into the Overview tab.
- Keep the "no workflow assigned" notification.

### 4. Project overview — `project-details.ts`

- KPI row (`vx-stat`, 4 columns): Open issues (TODO + IN_PROGRESS, description e.g. "2 Backlog · 2 Ready for Dev"), Done ("of {total} issues"), Overdue (value in `destructiveText` when > 0, description names the first one), Milestones ("1.2.0 finished · 1.0.0 open").
- Main column: current sprint card (only for Scrum projects with an active sprint: name, Active tag, "Ended yesterday"/"{n} days left" tag, dates, done vs committed estimation bar, Complete sprint as outline here), "Recently updated issues" table (5 rows, link "All issues"), Recent comments.
- Side column (max 320px): About (description with edit icon; Manager, Creator, Created, Updated, Planning as a `dl`; empty manager is a "Set manager" chip), Attachments (spec: attachments on project details; empty state "No attachments. Drop files here or upload (max. 100 MB each)."), Milestones (name + status tag, link "All").
- The Scrum on/off switch stays, inside About next to "Planning" or in the Edit dialog.

### 5. Backlog — `project-backlog.ts`, `backlog-sections.ts`

- Each sprint and the backlog is a card; the header row is on `muted` with a bottom border and collapses the section.
- Active sprint header: chevron, name, Active tag, end tag ("Ended yesterday" error / "{n} days left"), dates, issue count, a 120px progress bar with "{done} / {committed} done" (estimation, per spec), **Complete sprint** (the view's primary) and a ⋯ menu (Edit). Planned sprints get "Start" (outline, disabled with the existing hint while another sprint is active) and ⋯ (Edit, Delete).
- Backlog header: "Backlog", "{n} open issues · {estimation}", Create sprint (outline).
- Rows instead of cards, one line each: drag grip (`muted-foreground`), `IssueKey`, title, `WorkflowStateLabel`, priority, estimate (right-aligned, `—` if none), avatar. Keep the CDK drag & drop and ranking as they are.
- Empty section: "No issues, drag issues here to plan them." in a dashed box. "Add issue to backlog" as a quiet row at the bottom of the backlog card.

### 6. Sprint board — `project-sprint-board.ts`, `sprint-board.ts`

- Sprint card on top: name, Active tag, end tag, dates and goal ("No goal set" when empty), a progress block "Done {done} / {committed}" with bar and "{x} of {y} issues done", **Complete sprint** as primary.
- Toolbar: card filter, Assignee and Type chips (replace the two selects), link "Plan in backlog" on the right.
- Columns as on the Board (below).

### 7. Board — `project-boards.ts`, `vx-board`

- Toolbar: board select (icon + name + chevron), card filter, Assignee and Type chips, then on the right "Swimlanes: …", Edit board and New board (both outline). The primary stays New issue in the heading.
- Columns: `muted` background, radius 12px, padding 10px, gap 8px; header with state dot, name, count, "count / limit" when a WIP limit is set (keep the existing over-limit highlight), and a ghost `+`.
- Cards: radius 10px, padding 10px 12px. Title first (weight 500), then a row with type icon, key, spacer, estimate (clock icon, 12px), priority only when not Normal, avatar only when assigned.
- Empty column: dashed box "No issues".

### 8. Milestones — `project-milestones.ts`

- Toolbar: segmented control "All {n} / Open {n} / Finished {n}" (`closed`), **New milestone** on the right (primary).
- Table: Milestone (icon + name, description below or "No description"), Status (outline "Open" / success "Finished" with check), Issues, Start, Due, ⋯ menu (Edit, Close/Reopen, Delete).
- Timeline card below: when no milestone has dates, show the empty state "No milestone has dates yet." with a link to set dates on the first open milestone. The timeline itself is roadmap scope (#65), leave the card out if that's not planned.

### 9. Workflow — `project-workflow.ts`, `workflow-ui.ts`

- Warning box when no state of the attached workflow has the category DONE: "No state of this workflow is in the category Done." plus "Sprint progress and the backlog treat every issue as open." and an outline button "Set "{last state}" to Done". Use the soft warning tag tokens (`tag-warning-*`).
- Workflow card: name with "Attached" outline tag, "{n} states, in board order", then Change workflow (select) and New workflow (outline). Below, the existing diagram on a dot grid (`radial-gradient` of `border`), nodes as small cards with dot, name and "Start · To do".
- States table: State (dot, name, "Initial state" tag), Category (select; warn-style border + "Should probably be Done" hint for the candidate), Can move to (target states of the outgoing transitions).
- **Beyond the spec:** the docs say existing workflows can't be edited in the UI. The category select and the fix button need an update endpoint for a state's category. If that isn't in the backend yet, show the category as a tag and keep only the warning text.

### 10. Issue — `view-issue/`

- Title: business ID in mono 20px `muted-foreground` + issue title. Badges: type (gray tag with icon) and state (soft tag). Description: "Project {link} · created by {creator} on {date} · updated {date}".
- Actions: ⋯ (Delete), Copy link (outline), **Edit**.
- Main column: Description (edit icon), Child issues (Add), Attachments (Upload), Relationships (table: type, `IssueKey`, title, state, avatar, ⋯ remove; Link issue button), Activity (one card with a segmented control Comments {n} / History / Time logs; comment box with "Ctrl + Enter to send").
- Right panel "Details" (max 330px) as a `dl` with 96px label column: State (select), Priority, Type, Assignee, Creator, Milestone, Sprint, Start date, Due date, Estimate, Time logged.
- **Beyond the spec:** the Sprint row is new (the Scrum spec lists showing the sprint on the issue page as out of scope). Read-only is enough.

## Bugs found while surveying

Fix these in the same series or as separate tickets:

1. **Workflow "Dev" has no DONE state.** Its "Done" state has category To do, so sprint progress shows "0m / 4h 6m" and the backlog lists finished issues. Data fix via API; the warning from step 9 prevents it in future.
2. **Sprint board misses an issue.** Sprint 2 has 3 issues in the backlog view, the board shows 2 (asdf-1.0 in "Backlog" is missing, the column says 0). Check the board's issue query and grouping in `ProjectScrumStore` / `scrum-layout.ts`.
3. **Breadcrumb shows route titles.** "View Project" / "View Issue" instead of the project name and the business ID (`routes.ts`: `projects.viewProject`, `projects.viewIssue`). Set the breadcrumb label from the loaded entity.
4. **Business IDs render as "asdf-8.0"**, in links and URLs too. Probably a numeric counter formatted as a decimal when the ID is built (frontend or backend). Expected "asdf-8".

## Done when

- All nine screens match the canvas in light and dark for all four themes.
- Every view has exactly one default-variant button.
- No hard-coded colors in `libs/projects`.
- Lint and `nx test` pass for the projects libs; existing specs for scrum, kanban and workflow layouts still pass.
