# JARVIS OS — Project State

- Product source of truth: "JARVIS OS — Master Product Brief & Rapid Build
  Plan" v0.1, dated July 12, 2026 (owner: Farhan Ali).
- Application version: 0.1.0
- Schema version: 1
- Branch: main
- Working tree expectation: clean after each checkpoint commit.

## Checkpoints

| # | Scope | Status | Commit |
|---|-------|--------|--------|
| 1 | Repo, toolchain, shared contracts, config, SQLite migrations + repositories, docs | done | 3e9d539 |
| 2 | Fastify API, orchestration, router, model providers, persistence/streaming tests | done | (this commit) |
| 3 | Visual shell, Canvas sphere, state reducer, activity rail, status indicators | pending | — |
| 4 | Push-to-talk, speech recognition, mic levels, TTS, interruption | pending | — |
| 5 | Mock mail tool, pending action approval, memory save/archive, refresh persistence | pending | — |
| 6 | Browser verification, backup/restore, full test gate, demo guide, final docs | pending | — |

## Tests run

- Checkpoint 1: `npx vitest run tests/unit/server/persistence.test.ts` — 13 passed.
- Checkpoint 2: `npx vitest run tests/unit/server tests/integration` — 5 files,
  46 passed (router categories + fallback + schema rejection, provider
  selection, mock labeling, Anthropic missing-config, context boundaries,
  memory parse, health/bootstrap contracts, secret-leak check, NDJSON order,
  mail approval flow incl. duplicate/conflict/expiry, memories/settings API).
  `npx tsc --noEmit` and `npx eslint .` clean.

## Acceptance criteria

- Verified so far: validated routing for every request; ordered truthful
  activity events; server-recorded single-use approval; migration idempotency;
  no secrets in API responses; honest provider status.
- Unverified: everything client-side (checkpoints 3–6).

## Known limitations

- Local single-owner prototype; no authentication; mock integrations only.
- Real Anthropic model verification pending an owner-supplied API key and
  model names.

## Continuation point

Checkpoint 1 in progress: persistence layer written; run focused persistence
tests, then commit.
