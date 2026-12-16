import type { Locale } from 'vue-i18n'

// Shared shapes between the Vue app, the Tauri bridge and the browser preview
// harness. No side effects live here; anything with behaviour belongs in
// transport.ts.

export interface OpenGameStatus {
    t: keyof typeof OpenGameStatusType,
    data?: object,
}

export enum OpenGameStatusType {
    LoadProfile,
    CreateRuntime,
    LoadPlugin,
    GamePlugin,
    LoadResource,
    LoadParagraph,
    LoadSettings,
    LoadGlobalRecords,
    LoadRecords,
    Loaded,
}

export type TextSize = 'small' | 'medium' | 'large'

export type ScreenMode = 'window' | 'fullscreen'

export interface Settings {
    lang: Locale,
    sub_lang?: Locale,
    bgm_volume: number,
    voice_volume: number,
    video_volume: number,
    /** 0-100; 100 advances instantly. */
    text_speed: number,
    /** 0-100; how long auto-play waits on a line. */
    auto_delay: number,
    text_size: TextSize,
    skip_unread: boolean,
    master_volume: number,
    effects_volume: number,
    screen: ScreenMode,
}

export interface RawContext {
    cur_para: string,
    cur_act: number,
    locals: {
        bg?: string,
        bgm?: string,
        ch_models?: string,
    }
}

export type GameShape = 'vn' | 'chat' | 'chat-vn'

export type Orientation = 'landscape' | 'portrait'

export interface ThemeConfig {
    template?: string,
    preset?: string,
    accent?: string,
    surface?: string,
    text?: string,
    font?: string,
}

export interface ThemePreset {
    id: string,
    name: string,
    description: string,
    accent: string,
    surface: string,
    text: string,
    font: string,
}

export interface TemplateInfo {
    id: string,
    name: string,
    tagline: string,
    description: string,
    shape: GameShape,
    default_modules: string[],
    themes: ThemePreset[],
}

export interface ProjectSpec {
    dir: string,
    template: string,
    title: string,
    author: string,
    base_lang: string,
    theme_preset?: string,
    accent?: string,
    surface?: string,
    text?: string,
    font?: string,
    scripting_lang?: 'momo' | 'yaml' | 'rpy',
}

export interface CreatedProject {
    config_path: string,
    shape: GameShape,
    theme: ThemeConfig,
}

export interface GameInfo {
    title: string,
    author: string,
    shape: GameShape,
    orientation: Orientation,
    modules: string[],
    theme: ThemeConfig,
    props: {
        bg?: string,
    },
}

export interface Action {
    type: keyof typeof ActionType,
    data: undefined | ActionText | Switch[] | CustomVars
}

export enum ActionType {
    Empty,
    Text,
    Switches,
    Custom,
}

export interface ActionText {
    text: ActionLine[],
    ch_key?: string,
    character?: string,
    vars: {
        voice?: string
    }
}

export interface CustomVars {
    video?: string,
}

export interface ActionLine {
    type: keyof typeof ActionLineType,
    data: string
}

export enum ActionLineType {
    Chars,
    Block,
}

export interface Switch {
    text: string,
    enabled: boolean,
}

export interface WaitState {
    event: string,
    since: string,
}

export interface Transform {
    x: number,
    y: number,
    width: number,
    height: number,
    rotation: number,
    anchor_x: number,
    anchor_y: number,
}

export type Fill =
    | { kind: 'solid'; color: string }
    | { kind: 'linear-gradient'; from: string; to: string; angle: number }
    | { kind: 'image'; src: string; fit: string }

export interface Stroke {
    color: string,
    width: number,
}

export type CornerRadius = number | [number, number, number, number]

export interface Shadow {
    color: string,
    x: number,
    y: number,
    blur: number,
}

export interface Appearance {
    fills: Fill[],
    strokes: Stroke[],
    corner_radius: CornerRadius,
    opacity: number,
    shadows: Shadow[],
    blur: number,
}

export interface Layout {
    direction: string,
    gap: number,
    padding: number,
    align: string,
}

export interface Typography {
    font_family: string,
    font_size: number,
    font_weight: number,
    line_height: number,
    letter_spacing: number,
    align: string,
    color: string,
}

export interface Interaction {
    on_click?: string,
    visible_when?: string,
}

export interface SceneNode {
    id: string,
    name: string,
    kind: string,
    component_ref?: string,
    visible: boolean,
    locked: boolean,
    transform: Transform,
    appearance: Appearance,
    layout?: Layout,
    typography?: Typography,
    interaction?: Interaction,
    props: Record<string, unknown>,
    children: SceneNode[],
}

export interface Scene {
    id: string,
    name: string,
    width: number,
    height: number,
    background?: string,
    para?: string,
    nodes: SceneNode[],
}

export interface SceneSummary {
    id: string,
    name: string,
}

export interface ComponentDef {
    id: string,
    name: string,
    category: string,
    node: SceneNode,
}

export interface ComponentSummary {
    id: string,
    name: string,
    category: string,
}

export interface MomoDiagnostic {
    line: number,
    col: number,
    severity: 'error' | 'warning',
    message: string,
}

export interface BlueprintNode {
    id: string,
    kind: string,
    label: string,
    next: string[],
}

export interface MomoCompileResult {
    file: {
        blocks: unknown[],
        diagnostics: MomoDiagnostic[],
    },
    scene: Scene | null,
    yaml: string,
    blueprint: BlueprintNode[],
}

export interface ValidationIssue {
    severity: 'error' | 'warning' | string,
    scope: string,
    message: string,
}

export interface ValidationReport {
    ok: boolean,
    scene_count: number,
    para_count: number,
    asset_count: number,
    issues: ValidationIssue[],
}

export interface ExportSpec {
    platform: string,
    title: string,
    version: string,
    orientation: string,
    output_dir: string,
}

export interface ExportResult {
    ok: boolean,
    output_path: string,
    bytes_written: number,
    files_packed: number,
    report: ValidationReport,
}

/** The calendar's phase of day. */
export type CalendarPhase = 'morning' | 'afternoon' | 'evening' | 'night'

/** A date booked into a future day. */
export interface CalendarBooking {
    date_id: string,
    cast: string,
    day: number,
}

/** The in-game calendar, as the interface reads it. */
export interface CalendarState {
    day: number,
    phase: CalendarPhase,
    weekday: string,
    clock: string,
    booked: CalendarBooking[],
}

/** What one sleep did. */
export interface SleepOutcome {
    calendar: CalendarState,
    started: CalendarBooking[],
    expired: CalendarBooking[],
}

/** Whether the story has handed the player the phone. */
export interface PhoneState {
    unlocked: boolean,
}

/** One engine module as the shell describes it. */
export interface ModuleInfo {
    id: string,
    name: string,
    version: string,
    description: string,
}
