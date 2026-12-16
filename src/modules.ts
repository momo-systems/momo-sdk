import type { RouteRecordRaw } from 'vue-router'

/** One entry a module adds to the shell's navigation. */
export interface NavEntry {
    to: string
    label: string
}

/**
 * The interface half of an engine module.
 *
 * A module contributes screens and navigation; it never edits the shell. The
 * registry in the shell is the only list of what is installed, mirroring the
 * Rust registry in the host's `modules` module.
 */
export interface MomoUiModule {
    /** Must match the Rust module's id. */
    id: string
    /** Human name, shown in the module list. */
    name: string
    /** Optional nav entry. */
    nav?: NavEntry
    /** Routes this module owns. */
    routes?: RouteRecordRaw[]
}
