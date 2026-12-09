---
name: git-workflow
description: CareNSafe git workflow — branching, pre-commit checks (secrets scan, backend syntax check, frontend lint/build, migration rules), conventional commit messages, and opening pull requests with gh. Use when the user asks to commit, branch, push, open/update a PR, write a commit message, or "ship" changes in this repo.
---

# Git workflow for CareNSafe

Repo root: `carensafe/` (contains `backend/`, `frontend/`, `docker-compose.yml`). Remote `origin` is on GitHub.
Only commit, push or open PRs when the user asks. Never force-push, rewrite published history, or change git config
unless the user explicitly says so.

## 1. Look before acting

```bash
git status --short
git branch --show-current
git remote show origin | sed -n 's/.*HEAD branch: //p'   # the default branch; don't assume "main"
git log --oneline -5
```

If on the default branch, create a branch first (step 2). If there are unrelated changes in the tree, ask which ones
belong in this commit instead of staging everything.

## 2. Branch names

`<type>/<short-kebab-description>`, type one of: `feat`, `fix`, `security`, `refactor`, `chore`, `docs`, `db`
(schema migrations). Examples: `feat/wallet-topup-limits`, `security/otp-atomic-attempts`, `db/order-notes-column`.

```bash
git switch -c feat/short-description
```

## 3. Pre-commit checks (all must pass; report anything skipped)

**Secrets — never commit these.** `.env`, `backend/.env`, `frontend/.env`, keys, tokens, dumps.

```bash
git diff --cached --name-only | grep -E '(^|/)\.env($|\.)' | grep -v '\.env\.example$' && echo "STOP: env file staged"
git diff --cached -U0 | grep -nE '(rzp_(live|test)_[A-Za-z0-9]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|(SECRET|PASSWORD|PASS|TOKEN)=[^ ]{8,})' \
  && echo "STOP: possible secret in the diff"
```

If either prints STOP: unstage the file / value, tell the user, and don't commit. `.env.example` files must contain
only empty values or obvious placeholders.

**Backend** (when `backend/` changed):

```bash
cd backend && npm run check          # syntax-checks every file
npm audit --omit=dev                 # report new advisories; don't auto-fix major versions
```

If the stack is running (`docker compose ps`), rebuild and hit the changed endpoints:
`docker compose up -d --build backend && curl -s localhost:3000/health`.

**Database migrations** (`backend/migrations/*.sql`):
- Never edit a migration that may already be applied anywhere; add `NNN_next_name.sql` instead
  (the runner warns on checksum changes).
- One logical change per file; it runs in a transaction, so it must not contain `CREATE INDEX CONCURRENTLY`.
- Test it: `docker compose up -d --build backend` and check the log for `[Migrations] applied ...`.

**Frontend** (when `frontend/` changed):

```bash
cd frontend && npx eslint <changed files>   # no new errors in touched files (repo has a known baseline)
npm run build
```

(`npm ci` needs `--legacy-peer-deps` until `vite-plugin-pwa` supports Vite 8.)

Don't commit `node_modules/`, `dist/`, or lockfile changes unless dependencies actually changed.

## 4. Commit

Stage explicit paths (`git add backend/src/... frontend/src/...`), not `git add -A`, then review `git diff --cached`.

Conventional Commits, imperative, ≤ 72-character subject, body explains *why* and any follow-up:

```
<type>(<scope>): <subject>

<why this change, what it affects, anything reviewers must know>
```

Types: `feat`, `fix`, `security`, `refactor`, `perf`, `docs`, `chore`, `db`. Scopes: `backend`, `frontend`,
`orders`, `payments`, `auth`, `cart`, `admin`, `docker`, `db`.
Money / payment changes: say in the body how idempotency and transactions are preserved.

Use a heredoc so formatting survives:

```bash
git commit -F - <<'EOF'
fix(orders): reject cancelling a shipped item from the customer side

...
EOF
```

Append the attribution trailer the session instructions specify, if any.

## 5. Push and pull request

```bash
git push -u origin HEAD
gh pr create --base <default-branch> --title "<same style as the commit subject>" --body-file - <<'EOF'
## Summary
- what changed and why

## How it was tested
- commands run and their results (checks above, endpoints hit, screenshots for UI)

## Risks / follow-ups
- migrations, env vars to add, data backfills, anything not done
EOF
```

New env vars: list them in the PR body and in `backend/.env.example` / root `.env.example`.
Report the PR URL to the user. Never merge PRs yourself unless asked.
