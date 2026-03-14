# AnythingLLM Sovereign Desktop (Tauri)

This wrapper runs the upstream `server` + `collector` locally and opens AnythingLLM in a native Tauri window.

## Defaults baked in

- Runtime: `Tauri`
- Mode default: `desktop`
- Mode switching: `restart-on-toggle`
- Data persistence: shared local app-data directory via `STORAGE_DIR`
- Telemetry: disabled by default (`DISABLE_TELEMETRY=true`)
- App URL: `http://127.0.0.1:3001`

## Prerequisites

- Node.js 18+
- Rust toolchain
- Tauri system prerequisites for your OS

## First-time setup

1. Install desktop wrapper dependencies:
   - `cd desktop-tauri`
   - `npm install`
2. Prepare core AnythingLLM runtime assets:
   - `npm run prepare:core`

The prepare step will:

- install missing dependencies for `server`, `collector`, and `frontend`
- build `frontend`
- sync `frontend/dist` into `server/public` for production server hosting
- create minimal local `.env` files if they do not already exist

## Run

- Development app run: `npm run tauri:dev`
- Build installer artifacts: `npm run tauri:build`

## Runtime controls

Use the native app menu:

- `Mode -> Switch to Desktop Mode`
- `Mode -> Switch to Web Mode`
- `Open in Browser`
- `Restart App`

If you launch in `web` mode, the app shows a local launcher page and opens AnythingLLM in your browser on demand.

## Optional environment overrides

- `ANYTHINGLLM_CORE_DIR`: Absolute path to the AnythingLLM source root.
- `ANYTHINGLLM_NODE_BIN`: Node executable (default: `node`).
- `ANYTHINGLLM_JWT_SECRET`
- `ANYTHINGLLM_SIG_KEY`
- `ANYTHINGLLM_SIG_SALT`

