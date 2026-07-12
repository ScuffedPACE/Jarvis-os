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
| 1 | Repo, toolchain, shared contracts, config, SQLite migrations + repositories, docs | in progress | — |
| 2 | Fastify API, orchestration, router, model providers, persistence/streaming tests | pending | — |
| 3 | Visual shell, Canvas sphere, state reducer, activity rail, status indicators | pending | — |
| 4 | Push-to-talk, speech recognition, mic levels, TTS, interruption | pending | — |
| 5 | Mock mail tool, pending action approval, memory save/archive, refresh persistence | pending | — |
| 6 | Browser verification, backup/restore, full test gate, demo guide, final docs | pending | — |

## Tests run

- (updated per checkpoint)

## Acceptance criteria

- Verified: (none yet)
- Unverified: all (build in progress)

## Known limitations

- Local single-owner prototype; no authentication; mock integrations only.
- Real Anthropic model verification pending an owner-supplied API key and
  model names.

## Continuation point

Checkpoint 1 in progress: persistence layer written; run focused persistence
tests, then commit.
