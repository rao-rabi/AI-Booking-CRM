# Contributing

## Setup

Requires Node 22+ and pnpm. Do not use npm or yarn; the lockfile is `pnpm-lock.yaml`.

```bash
pnpm install                 # also installs the git hooks
cp .env.example .env.local   # then fill in real values
pnpm dev
```

## Commands

| Command | What it does |
|---|---|
| `pnpm check` | Types, lint, unused code and tests. Run before opening a PR |
| `pnpm typecheck` | TypeScript in strict mode |
| `pnpm lint` / `pnpm lint:fix` | ESLint and Prettier: check / fix |
| `pnpm format` | Format everything with Prettier |
| `pnpm knip` | Find unused files, exports and dependencies |
| `pnpm test` / `pnpm test:watch` | Vitest |
| `pnpm build` | Production build |

## Formatting (Prettier)

Set in `.prettierrc.json`. Don't debate style in review: run `pnpm format`.

- 100 columns, 2 spaces, LF line endings
- Single quotes in code, double quotes in JSX
- Semicolons and trailing commas everywhere
- Tailwind classes sorted automatically
- Markdown is formatted by hand

## Linting (ESLint)

Warnings fail the check. On top of the Next.js rules:

- 150 lines per file at most: split before you reach it
- No `any`, unused variables or `console`
- `===` only, and `import type` for types
- Import other features only through their `index.ts`

Fix the cause rather than disabling a rule. If you must disable one, limit it to that line and say why.

## Unused code (Knip)

- Delete what Knip reports instead of ignoring it.
- Add a dependency in the PR that first uses it, not before.
- Add an ignore to `knip.json` only for a confirmed false positive, and explain it in the PR.

## Git hooks (Husky)

| Hook | Runs |
|---|---|
| `pre-commit` | Types, lint, tests |
| `commit-msg` | Commit subject format |
| `pre-push` | Knip, production build |

Don't skip hooks with `--no-verify`.

## Commits and pull requests

- Branch from `main` as `type/short-description`.
- Subject: `type: description`, under 72 characters, imperative.
  Types: `feat`, `fix`, `test`, `refactor`, `chore`, `docs`.
- PR titles follow the same rule. Both are checked by `scripts/check-title.mjs`.
- One idea per commit; each must pass the checks on its own.
- Keep PRs under about 400 changed lines and complete the PR template.

## Continuous integration

Every pull request must pass two GitHub Actions workflows:

- **CI:** types, lint, Knip, tests and the production build.
- **PR title:** the title format above.

Actions are pinned to a commit hash. When updating one, change the hash and its version comment together.

## Releases

[release-please](https://github.com/googleapis/release-please) manages versions, tags and `CHANGELOG.md`.
Never edit those by hand.

1. After a merge to `main`, it opens or updates a release PR if there is something to release.
2. Review the version and changelog in that PR.
3. Merge it when ready. This creates the `vX.Y.Z` tag and the GitHub release.

Until 1.0, the version follows the commits:

| Commit | Version change | In changelog |
|---|---|---|
| `feat:` | Minor: 0.1.0 to 0.2.0 | Yes |
| `fix:` | Patch: 0.1.0 to 0.1.1 | Yes |
| `feat!:` or other breaking change | Minor: 0.1.0 to 0.2.0 | Yes |
| `chore:`, `docs:`, `test:`, `refactor:` | None | No |

The repository setting "Allow GitHub Actions to create and approve pull requests" must be on.
GitHub doesn't run checks on PRs opened by Actions, so close and reopen the release PR to start them.
