# PROJECT_STATE - momo-sdk

**Version:** 0.1.0 (Phase 2, slice 2.1.2 migrated)
**Scope:** Typed frontend contracts for the `momo-systems` workspace: the
generic IPC client and transport (`call`, `on`, `IN_TAURI`), the shared
frontend types, the generic command wrappers, the shape rules
(`formatsFor`), the module UI contract (`MomoUiModule`, `NavEntry`) and the
extensible preview mock host (`mockHost`).
**Authoritative docs:** `README.md`, `momo.package.json`,
`../momo-engine/docs/adr/0007-org-and-repo-composition.md`,
`../momo-engine/docs/production/phase-2-plan.md`.

## What this is

Slice 2.1.2 of Phase 2. `src/` was migrated from the read-only archive
(`D:\01_Projects\momo-engine\bins\momo\src\`):

| Archive source | Migrated to | Notes |
|---|---|---|
| `interop/types.ts` | `src/types.ts` | all shared types; `ModuleInfo` moved here from `interop/index.ts` |
| `interop/transport.ts` | `src/transport.ts` | `IN_TAURI`, `call`, `on`, wired to `mockHost`'s emitter |
| `interop/mock.ts` | `src/mock.ts` | generic preview harness + `mockHost` registry (handlers and module infos) |
| `interop/index.ts` | `src/commands.ts` | generic IPC wrappers only; `ModuleInfo` imported from `./types` |
| `formats.ts` | `src/formats.ts` | `formatsFor` (camelCase); `PhonePresentation`, `PhoneFormat`, `GameFormats` |
| `modules/types.ts` | `src/modules.ts` | `NavEntry`, `MomoUiModule` |

`src/index.ts` exports the manifest surface exactly: `MomoUiModule`,
`NavEntry`, `GameShape`, `formatsFor`, `call`, `mockHost` (plus `on`,
`IN_TAURI`, the shared/format types and the command wrappers), with no
duplicate export names. No `env.d.ts` was created here — Vite/Monaco ambient
declares belong to the consuming apps.

**Intentionally excluded:** the chat wrappers (`chat_state`,
`invite_accept`, `chat_send`, `chat_read`, `chat_follow`) and the chat
preview fixture — owned by `momo-chat-layer` (slice 2.3.1), which registers
its own handlers via `mockHost.register`; and all Datey wrappers/fixture —
Datey is dropped per ADR-0005/0007.

## Verified

| Check | Evidence |
|---|---|
| `npm install` | exit **0** — 37 packages added, `package-lock.json` written |
| `npm ci` | exit **0** — lockfile install clean |
| `npm run typecheck` | exit **0** — `tsc --noEmit` over `src/**/*.ts` (strict, isolatedModules, declaration) |
| `npm run build` | exit **0** — `tsc` emitted declarations to `dist/` (not committed) |
| `npm test` | exit **0** — typecheck + `node --import tsx --test test/*.test.mjs`: **10 tests, 10 pass, 0 fail** (formats 6, mock 4) |
| Test coverage | `formatsFor`: `vn` stage/phone-null, `chat` full-bleed portrait, `chat` landscape override, `chat-vn` device portrait, `chat-vn` ignores orientation, unknown shape falls back to `chat-vn`; `call('dist_port') === 0` in Node, `mockHost.register` routing, `mockHost.registerModule` in `modules_list`, unknown command rejects with the preview error |
| Datey / chat grep | `src/` and `test/` clean: 0 matches for `datey`, `preview_chat`, `chat_state`, `invite_accept`, `chat_send`, `chat_read`, `chat_follow` (the `chat`/`chat-vn` game-shape values and template rows remain — they are core `GameShape`s, not chat-layer content) |
| Manifest | `momo.package.json`: all fields/exports kept; `build.test` = `npm test`, `build.lint` = `null`; 2-space JSON + trailing newline |
| Archive | `D:\01_Projects\momo-engine` untouched — only read during the copy |

## Open

- `momo-chat-layer` (slice 2.3.1) owns the chat command wrappers and the
  chat preview data; it will register them through `mockHost.register`.
- Consumers (`momo-ui-kit`, then the shell/layers and the generated engine
  app) do not exist yet — nothing imports this package yet.
- Not published to npm (by design; the engine app aliases sibling sources).

## Next action

Slice 2.1.3: migrate `momo-ui-kit` (components, theme, tokens, locale,
`MomoButton`, `SplitHandle`, safe `ActionCard`) from the archive.
