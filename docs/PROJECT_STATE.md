# JARVIS OS — Project State

- Product source of truth: "JARVIS OS — Master Product Brief & Rapid Build
  Plan" v0.1, dated July 12, 2026 (owner: Farhan Ali).
- Application version: 0.1.0
- Schema version: 1
- Branch: main
- Working tree expectation: clean after the Checkpoint 7 commit.

## Checkpoints

| # | Scope | Status | Commit |
|---|-------|--------|--------|
| 1 | Repo, toolchain, shared contracts, config, SQLite migrations + repositories, docs | done | 3e9d539 |
| 2 | Fastify API, orchestration, router, model providers, persistence/streaming tests | done | bf9c67d |
| 3 | Visual shell, Canvas sphere, state reducer, activity rail, status indicators | done | ed2a5ae |
| 4 | Voice pipeline verification (recognition/TTS lifecycle, interruption) + component truthfulness tests | done | 22543db |
| 5 | E2E verification: approval flow, memory persistence across reload, error recovery, responsive layouts | done | 6d96033 |
| 6 | Backup/restore, full test gate, demo guide, final documentation | done | b358ae5 |
| 7 | Local Ollama model provider (`MODEL_PROVIDER=ollama`), request-cancellation fix, docs | done | this commit |

## Final verification gate (all re-run at Checkpoint 7)

| Command | Result |
|---|---|
| `npm run lint` | clean, 0 problems |
| `npm run typecheck` | clean (tsc strict, noEmit) |
| `npm test` | 11 files, **91 passed**, 0 failed, 0 skipped |
| `npm run build` | client (vite) + server bundle (esbuild) succeeded |
| `npm run test:e2e` | **10 passed**, 0 failed — chromium 1440×900 (7 tests), 1024×768 (1), 390×844 smoke (1×2 projects); browser console asserted error-free |

## Checkpoint 7 — Local Ollama provider

- `OllamaModelProvider` behind the existing `ModelProvider` interface:
  browser → Fastify → Ollama `/api/chat` (loopback only, NDJSON stream
  assembled server-side, `think: false`, `num_ctx` 4096, no CLI subprocess,
  no cloud, no keys). Explicit selection via `MODEL_PROVIDER=ollama`; mock
  and anthropic remain; failures are honest normalized errors — never a
  silent fallback to Demo.
- Fixed a latent request-cancellation bug in `/api/assistant/stream`:
  `request.raw.on('close')` fires on normal request completion in modern
  Node, aborting every signal-respecting provider instantly. Abort is now
  driven by socket close (real client disconnect). The mock provider ignores
  the signal, which is why this never surfaced before — it would also have
  broken real Anthropic use.
- Real-hardware verification (owner machine, 2026-07-14): Windows,
  Ryzen 7 3700X, Radeon RX 5700 8 GB, Ollama with `qwen3:8b-q4_K_M` 100% on
  GPU. Direct API smoke test: cold ≈ 18 s (model load), warm ≈ 0.5 s.
  Headless-Chromium check against the production build at 1440×900:
  status strip and System Status show "Local Ollama (qwen3:8b-q4_K_M)", a
  typed prompt produced a real local response attributed
  "Local Ollama · qwen3:8b-q4_K_M" (no Demo/Simulated label), warm
  end-to-end ≈ 1.9 s, browser console error-free.
- Local answer quality is below Claude; the Anthropic provider remains the
  optional higher-quality path.

Backup/restore additionally verified via the real CLI (`npm run backup` /
`npm run restore`) against isolated test directories.

## Acceptance criteria

Verified by automated tests and command runs:
- Launches without source edits (`npm run dev` / `npm run build` + `npm start`).
- Visual structure per brief; sphere driven by real application states.
- Push-to-talk implemented with full typed fallback; speech hooks unit-tested
  against mocked browser APIs (permission denial, silence, interruption,
  synthesis failure keeps text).
- Every request receives a schema-validated route; events are ordered,
  truthful, and emitted only for operations that occurred.
- Mock tools visibly labeled; simulated send completes only via a
  server-recorded single-use decision (duplicates/conflicts 409, expiry 410).
- Conversation, active project, settings, and memory survive reload (e2e).
- Errors are understandable and recoverable (e2e).
- No secret exposed in any API response or committed file; `.env`/`.data`
  gitignored.
- Migration idempotent; archived records never reseeded.
- Backup/restore verified with manifests, checksums, force-gating, and
  pre-restore backups, using isolated test data.

Owner-verified by voice on real hardware (2026-07-14, Chrome on Windows):
microphone capture, accurate live transcription, push-to-talk release
auto-submitting exactly once, audible TTS of a real Local Ollama response,
and Esc interrupting speech back to READY. During this verification two
client fixes were made and confirmed: (1) releasing the mic now submits the
final transcript automatically (it previously only seeded the input box),
with a synchronous in-flight guard that also fixes duplicate submissions
from rapid double-clicks; (2) speech output is hardened against Chrome's
silent-failure modes (resume-before-speak, no unnecessary cancel, and a
watchdog that reports honestly when synthesis never starts).

Pending owner verification (environment cannot exercise these):
- Real Anthropic model responses (`MODEL_PROVIDER=anthropic` +
  `ANTHROPIC_API_KEY` + `FAST_MODEL_NAME`). Mock mode is fully verified;
  Anthropic misconfiguration paths are tested (honest errors, no fallback).

## Known limitations

- Single-owner localhost prototype: no auth, no encryption at rest; decision
  records are a local event history, not an audit trail.
- Browser speech recognition may be network-backed and browser-dependent.
- Deterministic keyword router and keyword memory relevance (by design for
  the MVP; both sit behind interfaces for later model-based replacements).
- Mail/calendar/research/finance are Planned placeholders.

## Continuation point

MVP plus the Checkpoint 7 local Ollama provider are complete. Next phase
(only when the owner asks): Phase 2 — read-only real integrations, improved
memory retrieval, or a model-based router behind the existing `Router`
interface. Remaining owner verification: voice-by-ear per docs/DEMO.md step 2,
and optional real Anthropic mode (now also exercising the fixed cancellation
path).
