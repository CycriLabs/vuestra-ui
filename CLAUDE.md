# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm start                          # Start vuestra app (alias: nx serve vuestra)
npm run start:horizons             # Start horizons app

# Testing
npm run affected:test              # Run tests for affected projects (preferred)
npx nx test <project>             # Run tests for one project, e.g. nx test persons-data-access
npm run all:test                   # Run all tests
npm run all:test:coverage          # All tests with coverage

# Linting & formatting
npm run all:lint                   # Lint all projects
nx format:write                    # Auto-format
nx format:check                    # Check formatting

# Build
npx nx build                       # Build vuestra (dev)
npx nx build --prod                # Production build
```

To run a **single test file**, use the project name + a filter:

```bash
npx nx test persons-data-access --testNamePattern="PersonsClient"
```

## Architecture

This is an **Nx monorepo** with Angular 21 using zoneless change detection and standalone components throughout.

### Apps

- `apps/vuestra` — main Vuestra business application (HR, CR, projects, finances, documents)
- `apps/horizons` — component documentation/showcase app

### Library Structure

All feature code lives in `libs/` organized by domain. Each domain follows a **hexagonal layering pattern**:

```
libs/<domain>/
  api/            # DTOs, API endpoint constants (no HTTP calls)
  data-access/    # HTTP clients (use RequestBuilder), query keys, repositories
  feature/        # Feature smart components, routes, dialogs
  feature-shell/  # Route shell components + routes.ts
  shared/         # Domain-internal shared types/utils
  ui/             # Presentational (dumb) components for the domain
```

Shared cross-domain libraries:

- `libs/core/*` — auth (angular-oauth2-oidc), http (RequestBuilder), i18n (transloco), logging, common (CoreFacade, AppTitleStrategy, DataRoutes), environment-config, processes, time
- `libs/components/*` — generic UI components (dialog, toast, etc.) imported via `@vuestra/components/<name>`, selector prefix `vx`
- `libs/pro/*` — enterprise components (board, canvas, floor editor, ink, PDF annotator/editor, text editor) imported via `@vuestra/pro/<name>`, selector prefix `vp`
- `libs/utilities/inject` and `libs/utilities/rxjs` — utility helpers

### Key Patterns

**HTTP / data access**: All HTTP calls go through `RequestBuilder` from `@vuestra/core/http`. Clients are `@Injectable({ providedIn: 'root' })` services that inject `RequestBuilder` and expose typed Observables. Query key factories (e.g. `PERSONS_KEYS`) are co-located in the client file.

**State**: Components use Angular signals (`signal`, `computed`). For server state, `@tanstack/angular-query` is used (injected via `injectQuery`).

**Routing**: All routes use lazy loading via `loadChildren`/`loadComponent`. Feature-shells own their sub-routes. `AuthGuard` from `@vuestra/core/auth` protects authenticated routes.

**i18n**: transloco (`@jsverse/transloco`). Translation files are loaded via `I18nLoader`. Templates use the `transloco` pipe or structural directive.

**Testing**: Vitest + `@analogjs/vitest-angular` with jsdom. Every lib has a `vite.config.mts`. Tests use globals (`describe`, `it`, `expect`) — no import needed.

### Import Aliases

All libraries are imported via `@vuestra/<domain>/<layer>`, never by relative path across library boundaries. Aliases are defined in `tsconfig.base.json`.

## Angular Rules (from copilot-instructions)

- **No `standalone: true`** in decorators — standalone is the default in Angular v20+.
- Use `input()` / `output()` functions, not `@Input`/`@Output` decorators.
- Use `host: {}` object in `@Component`/`@Directive` — not `@HostBinding`/`@HostListener`.
- Use `inject()` for DI, not constructor injection.
- Use `@if`, `@for`, `@switch` control flow — not `*ngIf`/`*ngFor`/`*ngSwitch`.
- Use `class` bindings — not `ngClass`. Use `style` bindings — not `ngStyle`.
- Do NOT write arrow functions in templates.
- Reactive forms over template-driven.
- `NgOptimizedImage` for static images (not inline base64).

## Commit Format

Commits are enforced by commitlint (conventional commits + custom scope + ticket rule):

```
<type>(<scope>): <subject> (#<ticket-number>)
```

Valid scopes: `*`, `vuestra`, `horizons`, `access`, `agent-sessions`, `attachments`, `batches`, `blog`, `charts`, `comments`, `components`, `core`, `dashboard`, `documents`, `finances`, `notes`, `persons`, `pro`, `projects`, `settings`, `styles`, `tickets`, `users`, `utilities`.

Example: `feat(projects): add milestone filter to project list (#42)`

## Adding New Nx Projects

```bash
# New application
npx nx g @nx/angular:application apps/my-app --style=css --tags=type:app --e2eTestRunner=none

# New library (follow domain/layer structure)
npx nx g @nx/angular:library --name=<domain>-<layer> --directory=libs/<domain>/<layer> --importPath=@vuestra/<domain>/<layer> --tags=type:<layer>

# Move existing library
npx nx g @nx/workspace:move --project <old-name> --destination libs/<domain>/<layer> --importPath=@vuestra/<domain>/<layer> --newProjectName=<new-name>
```
