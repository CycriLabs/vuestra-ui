# App layout redesign: handoff brief

This brief describes the layout half of the Vuestra redesign. The color half (token values, one brand palette plus one gray per theme, status text colors) is in PR #752 (`feat/role-based-themes`). This branch (`feat/app-layout`) starts from it.

**Target design:** the "Account redesign" page of the design canvas, https://claude.ai/artifact/BXUAmKV4ezEQvHXFDpB7hM. It has four themes in light and dark; the first row is Blue & Slate next to a screenshot of the current page. The account page there is the reference for every value below.

## Principles

1. **The page is the brightest surface.** Content sits on `background` (white in light mode). Cards are white with a `border` hairline and a tiny shadow.
2. **One frame.** The side menu and the top bar share `--sidebar-background` (the theme's gray 50 in light mode) with a hairline toward the page. No drop shadows on the frame.
3. **Brand color only for emphasis:** the one primary action per view, the active nav item, links, nav section labels, KPI tint and chart lines. Everything else is gray.
4. **One primary action per view.** The main action is `variant="default"`; every other action, including icon-only refresh, is `variant="outline"`.
5. **Statuses are soft** (tags with tint or outline). Only critical states use a solid fill.
6. **Tokens only.** Use the semantic tokens and Tailwind palette references; add component tokens where a component needs a new value. Don't hard-code colors, and don't change the token values from PR #752.
7. **No invented copy.** New description lines and subtitles come from data the page has, or stay empty until product text exists.

## Changes, in order

Each step should build and pass tests on its own. Suggested PR split: steps 1 to 3, then 4 and 5, then 6.

### 1. App shell: full-height side menu and a thin top bar

File: `apps/vuestra/src/app/app-shell/app-shell.ts`

- Remove the fixed 64px `app-toolbar` that spans the full width.
- The side menu (`vx-sidebar`) runs the full height. At its top is a brand block: a 32px rounded square in `primary` with the initial, then "Vuestra" (14px, bold). The second line (12px, `muted-foreground`) shows the organization or workspace name if the app has one; otherwise leave it out. Below it, a `border` hairline.
- Inside `vx-sidebar-inset`, above `main`, add a 52px top bar with a bottom hairline, on the frame background. From left to right: the sidebar toggle (32px outline icon button), the breadcrumb (moved here from the heading, see step 3), a flexible spacer, the command bar button (search, `Ctrl K`), the Blog link, and the user menu.
- Keep the skip links and the landmark ids `#app-header`, `#app-navigation` and `#main-content`. Keep the mobile off-canvas behavior of the side menu.

### 2. Nav menu

Files: `libs/components/src/lib/navigation/nav-menu-item/nav-menu-item.ts`, `nav-menu-item.scss`

- Group labels: 11px/16px, weight 600, `letter-spacing: 0.08em`, uppercase, color `primary-text`. Drop the group icons, or keep them at 14px in the same color.
- Items: 14px/20px, padding 7px 10px, radius 8px, color `foreground`. The active item style already comes with PR #752 (secondary tint and primary outline).

### 3. Page heading

Files: `libs/components/src/lib/heading/*`, `libs/components/src/lib/feature-shell-container/feature-shell-container.ts`

- The heading is not a band: no background, no shadow, no border. It sits on the page with 24px top padding; content padding is 24px 28px.
- Title: 28px/36px, weight 700. Add two optional content slots: `vx-heading-badge` (small 12px pill with `muted` fill and `border`, next to the title) and `vx-heading-description` (one line, 14px, `muted-foreground`, under the title).
- Actions stay right-aligned, bottom-aligned with the title block, with an 8px gap.
- Move `vx-breadcrumb` out of the heading into the top bar from step 1. The feature shell can register its breadcrumb the same way it registers the title and actions.
- The optional left column (300px) of the feature shell has no box: no border and no background.

### 4. One primary action per view

`*vxShellActions` is used in 36 files: `grep -rln "vxShellActions" libs apps`. In each, keep the main action as the default variant and set `variant="outline"` on the others, including icon-only buttons. If a view has no clear main action, all actions are outline.

### 5. KPI cards and sections

- **Stat** (`libs/components/src/lib/stat/stat.ts`, used in 12 places): each stat is its own card, laid out in a grid of up to 4 per row with a 12px gap.
  - Card: radius 10px, padding 14px 16px.
  - Fill and border: add component tokens `stat.background` (light `{primary.50}`, dark `color-mix(in oklab, {primary} 12%, {card})`) and `stat.border` (light `{primary.200}`, dark `color-mix(in oklab, {primary} 35%, transparent)`) in `component-tokens.ts`.
  - Label: 11px, uppercase, `letter-spacing: 0.06em`, `muted-foreground`.
  - Value: 24px/32px, weight 700, `tabular-nums`.
  - Description: 12px, `muted-foreground`.
- **Card** (`vx-card`): radius 12px (`radius.xl`), `border`, shadow `0 1px 2px 0 rgb(0 0 0 / 0.05)`.
- **Section header** inside a card: title 16px/24px bold, subtitle 14px `muted-foreground`, actions on the right, padding 16px 20px.
- **Tables:** a bordered container. The header row uses `muted` with 12px, weight 600, `muted-foreground` text (the header fill already comes with #752). Cells have 12px 16px padding and rows have a top hairline. Amounts are right-aligned and `tabular-nums`.

### 6. Account page

Files: `libs/finances/feature/src/lib/finances-shell/account-details/account-details.ts`, `account-valuations`, `libs/finances/feature/src/lib/finances-sidebar/accounts-sidebar.ts`

- **Heading:**
  - Title: the account name.
  - Badge: the account type ("Bank account").
  - Description: "{type} at {institution} in {currency}" when those fields exist.
  - Actions: Add transaction (primary), then Transfer, Add receipt and refresh (outline).
- **Remove the summary chip** (`account-card-mini` above the chart). The heading replaces it.
- **KPI row (4 stats), only from data the page already has:**
  - Balance
  - Last reconciliation: amount, with date and change in the description
  - Opening balance: amount, with date in the description
  - Valuations: count, with a breakdown in the description
- **Balance card:** header "Balance" with subtitle. The date range control moves into the card header on the right. Chart line and area use `primary-text` (area at 8% opacity).
- **Valuations card:** header with a Reconcile button (outline). Then a table with these columns:
  - Date, with a type icon
  - Type: the tag style. Opening balance uses the secondary tint; reconciliation is outlined.
  - Note: `muted-foreground`, "—" when empty
  - Balance
  - Change: `text-success` / `text-destructive`, "—" when empty
  - Actions: edit and delete as ghost icon buttons
- **Accounts list (left column):**
  - Title "Accounts" with outline icon buttons for settings and add.
  - ASSETS and LIABILITIES labels styled like the nav group labels, but in `muted-foreground`.
  - Rows: a 32px icon box with `border` and `card` fill, name in 600, subtitle 12px `muted-foreground`, amount right-aligned.
  - The selected row already gets the soft style from #752.

## Done when

- `npx nx build`, `npm run affected:test`, `npm run all:lint` and `nx format:check` pass.
- Account, Transactions and the finance Dashboard match the canvas in all four themes, light and dark. Switch themes with the theme picker or `AppearanceService`.
- At 390px width the side menu goes off-canvas, the top bar wraps, and wide tables scroll inside their container.
- Keyboard: the skip links still land on navigation and main content, focus rings are visible, and every icon-only button has an `aria-label`.
- No new hard-coded colors: `git diff` shows no new `#hex`, `rgb(` or `oklch(` outside `libs/styles`.

## Notes

- Commit messages follow the repository's commitlint rules (`<type>(<scope>): <subject> (#<ticket>)`); ask which ticket to use.
- The canvas page is static HTML. Treat its measurements as targets and use the repository's components (`vx-button`, `vx-card`, `vx-tag`, `vx-stat`, the table), not its markup.
