import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import { preview_call, use_emitter } from './mock'

// The one seam between the interface and the engine.
//
// Every native call in `commands.ts` goes through `call`, and every event
// subscription goes through `on`. That is deliberate: it means the interface
// can run in two places - inside Tauri, talking to the Rust runtime, or in a
// plain browser talking to the preview harness in `mock.ts`.

export const IN_TAURI: boolean =
    typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window

type EventHandler = (payload: unknown) => void

const handlers = new Map<string, Set<EventHandler>>()

function emit(event: string, payload: unknown): void {
    handlers.get(event)?.forEach((handler) => handler(payload))
}

use_emitter(emit)

/** Call a native command, or its preview stand-in. */
export async function call<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
    if (IN_TAURI) {
        return invoke<T>(cmd, args)
    }
    return preview_call<T>(cmd, args)
}

/** Subscribe to a native event. Resolves to an unsubscribe function. */
export async function on<T>(event: string, handler: (payload: T) => void): Promise<() => void> {
    if (IN_TAURI) {
        return listen<T>(event, (e) => handler(e.payload))
    }
    const wrapped: EventHandler = (payload) => handler(payload as T)
    let set = handlers.get(event)
    if (!set) {
        set = new Set()
        handlers.set(event, set)
    }
    set.add(wrapped)
    return () => {
        handlers.get(event)?.delete(wrapped)
    }
}
