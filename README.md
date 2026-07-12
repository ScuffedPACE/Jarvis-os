# JARVIS OS — Experience MVP (v0.1.0)

A voice-first personal AI command center prototype for Farhan Ali: a dark,
cinematic desktop interface with an animated neural sphere, push-to-talk voice
input, spoken responses, deterministic request routing, an honest activity
feed, SQLite-backed memory, and one simulated mail workflow gated behind a
server-recorded approval.

**This is a local, single-owner prototype.** There is no authentication, no
encryption at rest, and no real external integration. It binds to 127.0.0.1
and is not safe to host on a network.

## Prerequisites

- Node.js **24 LTS** (`node --version` should print v24.x)
- npm 10+
- A Chromium-based browser (Chrome/Edge) for the full voice experience —
  speech recognition support varies by browser and may use a network
  recognition service; typed input always works everywhere.

## Installation

```sh
npm install
```

## Configuration

Copy `.env.example` to `.env` and adjust. Everything has a working default —
with no `.env` at all, the app runs in **mock mode** with the Demo Provider.

| Variable | Default | Meaning |
|---|---|---|
| `JARVIS_DATA_DIR` | `.data` | Where the SQLite database lives (gitignored). |
| `HOST` / `PORT` | `127.0.0.1` / `8787` | API server binding. Keep it local. |
| `MODEL_PROVIDER` | `mock` | `mock` (no key needed) or `anthropic`. |
| `ANTHROPIC_API_KEY` | — | Server-side only. Required for `anthropic` mode. |
| `FAST_MODEL_NAME` | — | Claude model for fast responses (required for `anthropic`). |
| `DEEP_MODEL_NAME` | — | Claude model for deep reasoning (falls back to fast). |
| `MODEL_TIMEOUT_MS` | `45000` | Model request timeout. |

### Mock vs Anthropic mode

- **Mock mode** (default): every model response comes from the clearly-labeled
  Demo Provider. The full experience — routing, activity feed, approvals,
  memory, voice — works end to end with zero configuration and zero cost.
- **Anthropic mode**: set `MODEL_PROVIDER=anthropic`, `ANTHROPIC_API_KEY`, and
  `FAST_MODEL_NAME` (plus optionally `DEEP_MODEL_NAME`). Missing configuration
  produces an honest error — the app never silently falls back to mock, and
  the UI never claims Claude is connected when it isn't. The API key stays on
  the server, is never logged, and never reaches the browser.

## Development

```sh
npm run dev
```

Starts the Fastify API (127.0.0.1:8787) and the Vite client
(http://127.0.0.1:5173, proxying `/api`). Open http://127.0.0.1:5173.

## Production build

```sh
npm run build   # builds the client and bundles the server into dist/
npm start       # serves the built client + API from http://127.0.0.1:8787
```

## Tests

```sh
npm run lint        # eslint
npm run typecheck   # tsc --noEmit (strict)
npm test            # vitest unit + integration (isolated temp data dirs)
npm run test:e2e    # builds, then Playwright (Chromium) against .data-e2e
```

Automated tests never call a paid external model and never touch the
operational `.data` directory.

## Backup and restore

Stop the server first.

```sh
npm run backup -- --output <directory>
npm run restore -- --input <directory> [--force]
```

Backups use SQLite's online backup API and include a manifest (app version,
schema version, creation time, table counts, checksum). Restore validates the
manifest and checksum, rejects unsupported schema versions, refuses to replace
an existing store without `--force`, and takes a pre-restore backup before
replacing anything.

## Voice and browser limitations

- **Push-to-talk only** — the microphone is never activated automatically.
  Hold the mic button (or focus it and hold Space/Enter) to talk.
- Speech recognition uses the browser's Web Speech API. In Chrome this is a
  network-backed service (not local) and is unavailable in some browsers —
  the UI feature-detects and reports this honestly; typing always works.
- Spoken responses use `speechSynthesis`; the speaking animation follows real
  start/boundary/end events (browsers expose no TTS audio stream, so no
  amplitude is faked). Auto-speak can be toggled in the status strip.
- Press **Esc** (or Stop) at any time to interrupt listening, thinking, or
  speaking.

## Security limitations (read before extending)

- Single owner, localhost, no authentication — decision records are a local
  event history, not a production audit trail.
- Mail is simulated: approving records `simulated_completed`; nothing is sent.
- Secrets live only in `.env` (gitignored). Never add credentials to the
  client or commit them.

## Documentation

- `docs/ARCHITECTURE.md` — components, contracts, state machine, boundaries
- `docs/DEMO.md` — the three-minute demo script
- `docs/PROJECT_STATE.md` — build state, checkpoints, verification status
