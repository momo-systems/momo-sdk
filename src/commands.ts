import type { Locale } from 'vue-i18n'
import { call, on } from './transport'
import type { Action, ActionLine, ActionText, CalendarState, ComponentDef, ComponentSummary, CreatedProject, CustomVars, ExportResult, ExportSpec, GameInfo, ModuleInfo, MomoCompileResult, PhoneState, ProjectSpec, RawContext, Scene, SceneSummary, ScreenMode, Settings, SleepOutcome, Switch, TemplateInfo, ValidationReport, WaitState } from './types'

/** Port of the runtime's asset server. `0` in the browser preview. */
export var DIST_PORT: number = -1

export async function init(): Promise<void> {
    DIST_PORT = await call("dist_port")
}

export function conv_src(path?: string): string | undefined {
    if (path) {
        return decodeURIComponent(`http://127.0.0.1:${DIST_PORT}/fs${path}`)
    }
    return undefined
}

/** Name of the host platform, without pulling the OS plugin into the browser. */
export async function platform_name(): Promise<string> {
    const { IN_TAURI } = await import('./transport')
    if (!IN_TAURI) {
        return 'win32'
    }
    const { platform } = await import('@tauri-apps/plugin-os')
    return platform()
}

/** Subscribe to the runtime's load-progress events. */
export async function on_open_status(handler: (status: import('./types').OpenGameStatus) => void): Promise<() => void> {
    return on('momo://open_status', handler)
}

export function momo_version(): Promise<string> {
    return call("momo_version")
}

export function has_startup_game(): Promise<boolean> {
    return call("has_startup_game")
}

export function templates_list(): Promise<TemplateInfo[]> {
    return call("templates_list")
}

export function pick_project_dir(): Promise<string | null> {
    return call("pick_project_dir")
}

export function create_project(spec: ProjectSpec): Promise<CreatedProject> {
    return call("create_project", { spec })
}

export function scene_list(): Promise<SceneSummary[]> {
    return call("scene_list")
}

export function scene_load(id: string): Promise<Scene> {
    return call("scene_load", { id })
}

export function scene_create(id: string, name: string): Promise<Scene> {
    return call("scene_create", { id, name })
}

export function scene_save(scene: Scene): Promise<Scene> {
    return call("scene_save", { scene })
}

export function scene_delete(id: string): Promise<void> {
    return call("scene_delete", { id })
}

export function scene_undo(current: Scene): Promise<Scene | null> {
    return call("scene_undo", { current })
}

export function scene_redo(current: Scene): Promise<Scene | null> {
    return call("scene_redo", { current })
}

export function scene_to_yaml(scene: Scene): Promise<string> {
    return call("scene_to_yaml", { scene })
}

export function scene_from_yaml(yaml: string): Promise<Scene> {
    return call("scene_from_yaml", { yaml })
}

export function component_list(): Promise<ComponentSummary[]> {
    return call("component_list")
}

export function component_load(id: string): Promise<ComponentDef> {
    return call("component_load", { id })
}

export function component_save(component: ComponentDef): Promise<number> {
    return call("component_save", { component })
}

export function component_delete(id: string): Promise<void> {
    return call("component_delete", { id })
}

export function script_load(para: string, lang: string, format: 'yaml' | 'rpy' | 'momo'): Promise<string> {
    return call("script_load", { para, lang, format })
}

export function script_save(para: string, lang: string, format: 'yaml' | 'rpy' | 'momo', content: string): Promise<void> {
    return call("script_save", { para, lang, format, content })
}

export function momo_compile(source: string): Promise<MomoCompileResult> {
    return call("momo_compile", { source })
}

export function project_validate(): Promise<ValidationReport> {
    return call("project_validate")
}

export function project_export_pack(spec: ExportSpec): Promise<ExportResult> {
    return call("project_export_pack", { spec })
}

export function open_game(): Promise<void> {
    return call("open_game")
}

/** Opens the project at `path` (a project folder or its config.yaml). */
export function open_project(path: string): Promise<void> {
    return call("open_project", { path })
}

/** Restores the engine window (1920x1080, 1280x720 floor) after a project load. */
export function editor_window(): Promise<void> {
    return call("editor_window")
}

export function get_settings(): Promise<Settings> {
    return call("get_settings")
}

export async function set_settings(settings: Settings): Promise<void> {
    await call("set_settings", { settings: settings })
    await save_all()
}

/** Write settings and flush them to disk. */
export async function save_settings(settings: Settings): Promise<void> {
    await set_settings(settings)
}

/**
 * Present the window in the chosen mode.
 *
 * A no-op outside Tauri: the browser preview has no window to resize.
 */
export async function apply_screen_mode(mode: ScreenMode): Promise<void> {
    const { IN_TAURI } = await import('./transport')
    if (!IN_TAURI) {
        return
    }
    const { getCurrentWindow } = await import('@tauri-apps/api/window')
    await getCurrentWindow().setFullscreen(mode === 'fullscreen')
}

export function get_records(): Promise<ActionText[]> {
    return call("get_records")
}

export async function save_record_to(index: number): Promise<void> {
    await call("save_record_to", { index: index })
    await save_all()
}

export async function set_locale(loc: Locale): Promise<void> {
    let settings = await get_settings()
    settings.lang = loc
    await set_settings(settings)
}

export async function set_sub_locale(loc?: Locale): Promise<void> {
    let settings = await get_settings()
    settings.sub_lang = loc
    await set_settings(settings)
}

export async function set_volumes(bgm: number, voice: number, video: number): Promise<void> {
    let settings = await get_settings()
    settings.bgm_volume = bgm
    settings.voice_volume = voice
    settings.video_volume = video
    await set_settings(settings)
}

export function save_all(): Promise<void> {
    return call("save_all")
}

export function avaliable_locale(locales: Locale[]): Promise<Locale[]> {
    return call("avaliable_locale", { locales: locales })
}

export function choose_locale(locales: Locale[]): Promise<Locale | undefined> {
    return call("choose_locale", { locales: locales })
}

export async function info(): Promise<GameInfo> {
    let res = await call<GameInfo | undefined>("info");
    return res ?? { title: "", author: "", shape: "chat-vn", orientation: "portrait", modules: [], theme: {}, props: {} }
}

export function start_new(): Promise<void> {
    return call("start_new", {})
}

export function start_record(index: number): Promise<void> {
    return call("start_record", { index: index })
}

export function next_run(): Promise<boolean> {
    return call("next_run")
}

export function next_back_run(): Promise<boolean> {
    return call("next_back_run")
}

export function story_waiting(): Promise<WaitState | null> {
    return call("story_waiting")
}

export function story_signal(event: string): Promise<boolean> {
    return call("story_signal", { event })
}

export function current_run(): Promise<RawContext | undefined> {
    return call("current_run")
}

export function current_action(): Promise<[Action, Action | undefined] | undefined> {
    return call("current_action")
}

export function current_title(): Promise<string | undefined> {
    return call("current_title")
}

export async function current_visited(): Promise<boolean> {
    return call("current_visited")
}

export function switch_(i: number): Promise<void> {
    return call("switch", { i: i })
}

export function history(): Promise<[Action, Action | undefined][]> {
    return call("history")
}

/** Every module compiled into this build. */
export function modules_list(): Promise<ModuleInfo[]> {
    return call("modules_list")
}

export function calendar_state(): Promise<CalendarState> {
    return call("calendar_state")
}

export function calendar_book(date_id: string, cast: string, day?: number): Promise<CalendarState> {
    return call("calendar_book", { dateId: date_id, cast: cast, day: day })
}

export function calendar_cancel(date_id: string): Promise<CalendarState> {
    return call("calendar_cancel", { dateId: date_id })
}

export function calendar_sleep(): Promise<SleepOutcome> {
    return call("calendar_sleep")
}

export function phone_state(): Promise<PhoneState> {
    return call("phone_state")
}

export function phone_unlock(): Promise<PhoneState> {
    return call("phone_unlock")
}

/** The whole application state of the current save. */
export function store_snapshot(): Promise<unknown> {
    return call("store_snapshot")
}

export function merge_lines(lines: ActionLine[]): string {
    let res = ""
    lines.forEach(s => {
        res += s.data
    })
    return res
}
