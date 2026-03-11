<!-- FOR AI AGENTS - Human readability is a side effect, not a goal -->
<!-- Managed by agent: keep sections and order; edit content, not structure -->
<!-- Last updated: 2026-03-11 | Last verified: never -->

# AGENTS.md

**Precedence:** the **closest `AGENTS.md`** to the files you're changing wins. Root holds global defaults only.

## Commands (unverified)
> Source: defaults — CI-sourced commands are most reliable

<!-- AGENTS-GENERATED:START commands -->
| Task | Command | ~Time |
|------|---------|-------|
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
AGENCY-PORTAL/client/       → TypeScript / React (Vite)
AGENCY-PORTAL/server/       → TypeScript / NestJS
DOCTOR-PORTAL/client/       → TypeScript / React (Vite)
DOCTOR-PORTAL/server/       → TypeScript / NestJS
HOSPITAL-ADMIN-PORTAL/client/   → TypeScript / React (Vite)
HOSPITAL-ADMIN-PORTAL/server/   → TypeScript / NestJS
HOSPITAL-MANAGEMENT-PORTAL/client/ → TypeScript / React (Vite)
INSURANCE-PORTAL/client/    → TypeScript / React (Vite)
INSURANCE-PORTAL/server/    → TypeScript / NestJS
PATIENT-PORTAL/client/      → TypeScript / React (Vite)
PATIENT-PORTAL/server/      → TypeScript / NestJS
SUPER-ADMIN-PORTAL/client/  → TypeScript / React (Vite)
SUPER-ADMIN-PORTAL/server/  → TypeScript / NestJS
Website/                    → TypeScript / Next.js
docs/                       → Project documentation (markdown)
```
<!-- AGENTS-GENERATED:END filemap -->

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

## Codebase State
<!-- AGENTS-GENERATED:START codebase-state -->

- Contains deprecated code (grep for @deprecated)
<!-- AGENTS-GENERATED:END codebase-state -->

## Index of scoped AGENTS.md
<!-- AGENTS-GENERATED:START scope-index -->
| Scope | AGENTS.md | Stack |
|-------|-----------|-------|
| Agency Portal — API | `AGENCY-PORTAL/server/AGENTS.md` | TypeScript / NestJS |
| Agency Portal — API src | `AGENCY-PORTAL/server/src/AGENTS.md` | TypeScript / NestJS |
| Agency Portal — UI | `AGENCY-PORTAL/client/AGENTS.md` | TypeScript / React |
| Agency Portal — UI src | `AGENCY-PORTAL/client/src/AGENTS.md` | TypeScript / React |
| Doctor Portal — API | `DOCTOR-PORTAL/server/AGENTS.md` | TypeScript / NestJS |
| Doctor Portal — API src | `DOCTOR-PORTAL/server/src/AGENTS.md` | TypeScript / NestJS |
| Doctor Portal — UI | `DOCTOR-PORTAL/client/AGENTS.md` | TypeScript / React |
| Doctor Portal — UI src | `DOCTOR-PORTAL/client/src/AGENTS.md` | TypeScript / React |
| Hospital Admin Portal — API | `HOSPITAL-ADMIN-PORTAL/server/AGENTS.md` | TypeScript / NestJS |
| Hospital Admin Portal — API src | `HOSPITAL-ADMIN-PORTAL/server/src/AGENTS.md` | TypeScript / NestJS |
| Hospital Admin Portal — UI | `HOSPITAL-ADMIN-PORTAL/client/AGENTS.md` | TypeScript / React |
| Hospital Admin Portal — UI src | `HOSPITAL-ADMIN-PORTAL/client/src/AGENTS.md` | TypeScript / React |
| Hospital Management Portal — UI | `HOSPITAL-MANAGEMENT-PORTAL/client/AGENTS.md` | TypeScript / React |
| Hospital Management Portal — UI src | `HOSPITAL-MANAGEMENT-PORTAL/client/src/AGENTS.md` | TypeScript / React |
| Insurance Portal — API | `INSURANCE-PORTAL/server/AGENTS.md` | TypeScript / NestJS |
| Insurance Portal — API src | `INSURANCE-PORTAL/server/src/AGENTS.md` | TypeScript / NestJS |
| Insurance Portal — UI | `INSURANCE-PORTAL/client/AGENTS.md` | TypeScript / React |
| Insurance Portal — UI src | `INSURANCE-PORTAL/client/src/AGENTS.md` | TypeScript / React |
| Patient Portal — API | `PATIENT-PORTAL/server/AGENTS.md` | TypeScript / NestJS |
| Patient Portal — API src | `PATIENT-PORTAL/server/src/AGENTS.md` | TypeScript / NestJS |
| Patient Portal — UI | `PATIENT-PORTAL/client/AGENTS.md` | TypeScript / React |
| Patient Portal — UI src | `PATIENT-PORTAL/client/src/AGENTS.md` | TypeScript / React |
| Super Admin Portal — API | `SUPER-ADMIN-PORTAL/server/AGENTS.md` | TypeScript / NestJS |
| Super Admin Portal — API src | `SUPER-ADMIN-PORTAL/server/src/AGENTS.md` | TypeScript / NestJS |
| Super Admin Portal — UI | `SUPER-ADMIN-PORTAL/client/AGENTS.md` | TypeScript / React |
| Super Admin Portal — UI src | `SUPER-ADMIN-PORTAL/client/src/AGENTS.md` | TypeScript / React |
| Website | `Website/AGENTS.md` | TypeScript / Next.js |
| Website — app | `Website/app/AGENTS.md` | TypeScript / Next.js |
| Website — components | `Website/components/AGENTS.md` | TypeScript / Next.js |
<!-- AGENTS-GENERATED:END scope-index -->

## When instructions conflict
The nearest `AGENTS.md` wins. Explicit user prompts override files.
