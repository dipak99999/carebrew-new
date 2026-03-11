<!-- FOR AI AGENTS - Human readability is a side effect, not a goal -->
<!-- Managed by agent: keep sections and order; edit content, not structure -->
<!-- Last updated: 2026-03-11 | Last verified: never -->

# AGENTS.md

**Precedence:** the **closest `AGENTS.md`** to the files you're changing wins. Root holds global defaults only.

## Overview
Hospital Management Portal — React + TypeScript SPA (Vite). Handles hospital management portal-facing features within the HealthHub platform.

## Setup & Environment
```bash
cd HOSPITAL-MANAGEMENT-PORTAL/client
npm install
cp .env.example .env   # fill in API base URL
npm run dev            # Vite dev server -> http://localhost:5173
```

## Code Style & Conventions
- TypeScript strict mode — no `any` without justification
- Functional components + hooks only (no class components)
- Follow existing ESLint + Prettier config (`npm run lint`)
- Component files: PascalCase. Util files: camelCase
- Co-locate styles, tests, and types with components in `src/components/`

## Security
- Never store tokens in `localStorage` — use `httpOnly` cookies or in-memory
- Sanitize all user-rendered content (no raw `dangerouslySetInnerHTML`)
- Never commit `.env` — only `.env.example` with placeholder values
- All API calls must go through the central `api/` service layer, not raw `fetch`

## Commands (unverified)
> Source: package.json — CI-sourced commands are most reliable

<!-- AGENTS-GENERATED:START commands -->
| Task | Command | ~Time |
|------|---------|-------|
| Typecheck | bunx tsc --noEmit | ~15s |
| Lint | bun run lint | ~10s |
| Format | bunx prettier --write . | ~5s |
| Test (single) | bunx vitest run | ~2s |
| Test (all) | bun test | ~30s |
| Build | bun run build | ~30s |
<!-- AGENTS-GENERATED:END commands -->

> If commands fail, verify against Makefile/package.json/composer.json or ask user to update.

## Workflow
1. **Before coding**: Read nearest `AGENTS.md` + check Golden Samples for the area you're touching
2. **After each change**: Run the smallest relevant check (lint → typecheck → single test)
3. **Before committing**: Run full test suite if changes affect >2 files or touch shared code
4. **Before claiming done**: Run verification and **show output as evidence** — never say "try again" or "should work now" without proof

## File Map
<!-- AGENTS-GENERATED:START filemap -->
```
src/             → application source code
public/          → public static files
```
<!-- AGENTS-GENERATED:END filemap -->

## Golden Samples (follow these patterns)
<!-- AGENTS-GENERATED:START golden-samples -->
| For | Reference | Key patterns |
|-----|-----------|--------------|
| API route | `src/lib/api/auth.service.ts` |  (interface, async, class) |
| Component | `src/components/dashboard/StatsCard.tsx` |  (interface, class) |
| Reference | `src/main.tsx` | standard patterns |
<!-- AGENTS-GENERATED:END golden-samples -->

## Heuristics (quick decisions)
<!-- AGENTS-GENERATED:START heuristics -->
| When | Do |
|------|-----|
| Adding dependency | Ask first - we minimize deps |
| Unsure about pattern | Check Golden Samples above |
<!-- AGENTS-GENERATED:END heuristics -->

## Boundaries

### Always Do
- Run pre-commit checks before committing
- Add tests for new code paths
- Use conventional commit format: `type(scope): subject`
- **Show test output as evidence before claiming work is complete** — never say "try again" or "should work now" without proof
- For upstream dependency fixes: run **full** test suite, not just affected tests
- Use TypeScript strict mode with proper type annotations

### Ask First
- Adding new dependencies
- Modifying CI/CD configuration
- Changing public API signatures
- Running full e2e test suites
- Repo-wide refactoring or rewrites

### Never Do
- Commit secrets, credentials, or sensitive data
- Modify vendor/, node_modules/, or generated files
- Push directly to main/master branch
- Delete migration files or schema changes
- Commit package-lock.json without package.json changes
- Use any type without justification

## Codebase State
<!-- AGENTS-GENERATED:START codebase-state -->

- Contains deprecated code (grep for @deprecated)
<!-- AGENTS-GENERATED:END codebase-state -->


## PR / Commit Checklist
- [ ] `npm run lint` passes with 0 errors
- [ ] `npx tsc --noEmit` passes
- [ ] `npm run build` succeeds
- [ ] No secrets or `.env` values committed
- [ ] New components have corresponding unit tests

## Examples & Patterns
> Prefer real code in this repo over generic examples.
> See **Golden Samples** section above for files that demonstrate correct patterns.

## When Stuck
- Check `src/AGENTS.md` for component-level guidance
- Run `npm run lint` — ESLint output often pinpoints the issue
- Check root `AGENTS.md` for project-wide conventions
## Index of scoped AGENTS.md
<!-- AGENTS-GENERATED:START scope-index -->
- `./src/AGENTS.md` — Frontend application (TypeScript/React/Vue)
<!-- AGENTS-GENERATED:END scope-index -->

## When instructions conflict
The nearest `AGENTS.md` wins. Explicit user prompts override files.
- For TypeScript/JavaScript patterns, follow project eslint/prettier config
