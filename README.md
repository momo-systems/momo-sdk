# Momo SDK

Typed frontend contracts: the generic IPC client and transport, the shared
types, the shape rules, the module UI contract and the extensible preview
mock host.

- **Status:** Phase 2 (slice 2.1.2) — migrated from the archive and tested
- **Owner:** Momo Systems
- **Contract:** `momo.package.json`
- **License:** MIT — see LICENSE and NOTICE.md

## What is in here

| Module | Surface |
|---|---|
| `src/types.ts` | shared shapes: settings, story actions, scenes, components, compile/validation/export, calendar/phone state, `GameShape`, `ModuleInfo` |
| `src/transport.ts` | `call`, `on`, `IN_TAURI` — the one seam to the engine; preview path outside Tauri |
| `src/commands.ts` | generic command wrappers: project/template, scene/component/script, compile/validate/export, settings/locale/volumes, story run control, `modules_list`, calendar, phone, `store_snapshot` |
| `src/mock.ts` | `mockHost` — the browser preview harness plus `register`, `registerModule`, `useEmitter`, `previewCall` |
| `src/formats.ts` | `formatsFor`, `GameFormats`, `PhoneFormat`, `PhonePresentation` |
| `src/modules.ts` | `MomoUiModule`, `NavEntry` |

`src/index.ts` re-exports exactly the surface named in `momo.package.json`:
`MomoUiModule`, `NavEntry`, `GameShape`, `formatsFor`, `call`, `mockHost`
(plus `on`, `IN_TAURI`, the shared types, the format types and the command
wrappers).

## What is deliberately not in here

- **Chat wrappers and chat preview data** (`chat_state`, `invite_accept`,
  `chat_send`, `chat_read`, `chat_follow`, the preview thread fixture) are
  excluded; they land in `momo-chat-layer` (slice 2.3.1), which registers its
  own handlers through `mockHost.register`.
- **Datey** is dropped entirely — Datey is a separate project per
  `docs/adr/0005` / `docs/adr/0007`.

## Build and test

```sh
npm ci
npm run typecheck   # tsc --noEmit
npm run build       # tsc (declarations to dist/)
npm test            # typecheck + node --import tsx --test test/*.test.mjs
```

## Peer dependencies

`vue-i18n ^10.0.1` (the `Locale` type) and `vue-router ^4.4.5` (the
`RouteRecordRaw` type) are peer dependencies: the consuming app owns them.
`@tauri-apps/api` and `@tauri-apps/plugin-os` are runtime dependencies.
`typescript`, `tsx` and `@types/node` are dev dependencies for local
typecheck and tests. No npm publishing; the engine app consumes sibling
sources directly.
