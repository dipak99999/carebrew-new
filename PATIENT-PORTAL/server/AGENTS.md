<!-- FOR AI AGENTS - Human readability is a side effect, not a goal -->
<!-- Managed by agent: keep sections and order; edit content, not structure -->
<!-- Last updated: 2026-03-11 | Last verified: never -->

# AGENTS.md

**Precedence:** the **closest `AGENTS.md`** to the files you're changing wins. Root holds global defaults only.

## Overview
Patient Portal — NestJS + TypeScript REST API. Handles patient portal-facing features within the HealthHub platform.

## Setup & Environment
```bash
cd PATIENT-PORTAL/server
npm install
cp .env.example .env   # set DB_URL, JWT_SECRET etc.
npm run start:dev      # NestJS hot-reload -> http://localhost:3000
```

## Code Style & Conventions
- TypeScript strict mode — no `any` without explicit justification
- Follow NestJS module/controller/service/dto layering
- DTOs must use `class-validator` decorators for all inputs
- Services handle business logic; controllers handle routing only
- Follow existing ESLint + Prettier config (`npm run lint`)

## Security
- Never commit `.env` — only `.env.example` with placeholder values
- Validate all incoming data with class-validator DTOs
- Use `@Roles()` guard on every protected endpoint
- Never expose raw database errors to API responses
- Hash passwords with bcrypt — never store plain text

## Commands (unverified)
> Source: package.json — CI-sourced commands are most reliable

<!-- AGENTS-GENERATED:START commands -->
| Task | Command | ~Time |
|------|---------|-------|
| Typecheck | npx tsc --noEmit | ~15s |
| Lint | npm run lint | ~10s |
| Format | npm run format | ~5s |
| Test (single) | npx jest | ~2s |
| Test (all) | npm test | ~30s |
| Build | npm run build | ~30s |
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
typechain-types/ → TypeScript modules
artifacts/       → project files
contracts/       → project files
scripts/         → automation scripts
deployments/     → configuration/data
cache/           → project files
```
<!-- AGENTS-GENERATED:END filemap -->

## Golden Samples (follow these patterns)
<!-- AGENTS-GENERATED:START golden-samples -->
| For | Reference | Key patterns |
|-----|-----------|--------------|
| Entrypoint | `src/main.ts` |  (async) |
<!-- AGENTS-GENERATED:END golden-samples -->

## Heuristics (quick decisions)
<!-- AGENTS-GENERATED:START heuristics -->
| When | Do |
|------|-----|
| Adding env var | Add to `.env.example` first |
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
- [ ] `npm test` passes
- [ ] `npm run build` succeeds
- [ ] No secrets or `.env` values committed

## Examples & Patterns
> Prefer real code in this repo over generic examples.
> See **Golden Samples** section above for files that demonstrate correct patterns.

## When Stuck
- Check `src/AGENTS.md` for module-level guidance
- Run `npm run lint` — ESLint output often pinpoints the issue
- Check root `AGENTS.md` for project-wide conventions
## Index of scoped AGENTS.md
<!-- AGENTS-GENERATED:START scope-index -->
- `./src/AGENTS.md` — Backend services (TypeScript/Node.js)
<!-- AGENTS-GENERATED:END scope-index -->

## When instructions conflict
The nearest `AGENTS.md` wins. Explicit user prompts override files.
- For TypeScript/JavaScript patterns, follow project eslint/prettier config
