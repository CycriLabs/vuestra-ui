# AGENTS.md

This repo uses `opencode.json` to load the authoritative contribution and coding
guidelines:

- `.github/CONTRIBUTING.md`
- `.github/copilot-instructions.md`

This file intentionally does not duplicate those rules. It only provides
repo-specific pointers and commonly used commands.

## Common Nx Commands

### Development

- `nx serve eam-js` - Start main app dev server
- `nx serve horizons` - Start horizons app dev server
- `nx build eam-js` - Build main app for production

### Testing

- `nx test eam-js` - Run tests for main app
- `nx test <project>` - Run tests for a specific project
- `nx affected:test` - Run tests for affected projects
- `nx run-many --target=test --all` - Run all tests
- `nx run-many --target=test --all --coverage` - Run all tests with coverage

### Lint / Format

- `nx lint` - Run linting for all projects
- `nx format:check` - Check formatting
- `nx format:write` - Auto-format
- `nx workspace-lint` - Validate workspace configuration

## Repo Layout

```
eam-js/
├── apps/
│   ├── eam-js/              # Main app for actual business
│   └── horizons/            # Application serving as a documentation for components defined in @eam-js/components
├── libs/                    # Shared libraries (domain-oriented)
└── .github/                 # GitHub workflows and contribution docs
```

## Review Notes

- Default base branch for diffs is typically `develop` (see `.opencode/agents/review.md`).
