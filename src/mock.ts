import type { Action, ActionText, ComponentDef, ModuleInfo, OpenGameStatus, RawContext, Scene, Settings } from './types'

// The browser preview harness.
//
// Vite serves the Vue app without Tauri, which means no Rust, no IPC and no
// game. This module answers the same command names with scripted data so the
// interface can be built, laid out and reviewed in a plain browser. It is a
// development stand-in: anything it answers is fake, and nothing here ships in
// the Tauri build, where `IN_TAURI` is true and these branches never run.
//
// The harness is extensible: a layer registers its own handlers and module
// infos through `mockHost`, and `preview_call` consults the registry before
// its generic switch. Anything layer-specific belongs to that layer, not here.

type Emitter = (event: string, payload: unknown) => void

let emit: Emitter = () => { }

export function use_emitter(fn: Emitter): void {
    emit = fn
}

/** One preview command answer. Sync or async, whatever the layer needs. */
export type MockHandler = (args?: Record<string, unknown>) => unknown | Promise<unknown>

const handlerRegistry = new Map<string, MockHandler>()
const moduleRegistry: ModuleInfo[] = []

/** Register preview answers for a layer's own commands. */
function register(table: Record<string, MockHandler>): void {
    for (const [cmd, handler] of Object.entries(table)) {
        handlerRegistry.set(cmd, handler)
    }
}

/** Add a module to the preview's `modules_list` answer. */
function registerModule(info: ModuleInfo): void {
    moduleRegistry.push({ ...info })
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const default_settings: Settings = {
    lang: 'en',
    bgm_volume: 100,
    voice_volume: 100,
    video_volume: 100,
    text_speed: 70,
    auto_delay: 40,
    text_size: 'medium',
    skip_unread: false,
    master_volume: 100,
    effects_volume: 100,
    screen: 'window',
}

let settings: Settings = { ...default_settings }

// A three-line script so the VN view has something to advance through. The
// real paragraphs come from the game's `paras/` directory once the runtime is
// running.
const SCRIPT: { speaker: string; line: string; choices?: string[] }[] = [
    { speaker: '', line: 'The cafe is quiet this afternoon. Rain taps the awning.' },
    { speaker: 'Mika', line: 'You came. I wasn\'t sure you would.' },
    { speaker: 'You', line: 'I said I would.' },
    {
        speaker: '',
        line: '',
        choices: [
            'Tell her you missed the last train on purpose.',
            'Say nothing and sit beside her.',
            'Ask what she was waiting for.',
        ],
    },
]

let cursor = 0

function action_for(index: number): Action | undefined {
    const line = SCRIPT[index]
    if (line === undefined) {
        return undefined
    }
    if (line.choices) {
        return { type: 'Switches', data: line.choices.map((text) => ({ text, enabled: true })) }
    }
    const text: ActionText = {
        text: [{ type: 'Chars', data: line.line }],
        character: line.speaker,
        vars: {},
    }
    return { type: 'Text', data: text }
}

function context_for(index: number): RawContext {
    return { cur_para: 'start', cur_act: index, locals: {} }
}

async function boot_sequence(): Promise<void> {
    const steps: OpenGameStatus[] = [
        { t: 'LoadProfile' },
        { t: 'CreateRuntime' },
        { t: 'LoadPlugin', data: ['preview', 1, 1] },
        { t: 'GamePlugin' },
        { t: 'LoadResource' },
        { t: 'LoadParagraph' },
        { t: 'LoadSettings' },
        { t: 'LoadGlobalRecords' },
        { t: 'LoadRecords' },
        { t: 'Loaded' },
    ]
    for (const step of steps) {
        await sleep(90)
        emit('momo://open_status', step)
    }
}

const mockScenes = new Map<string, Scene>([
    [
        'start',
        {
            id: 'start',
            name: 'Opening Scene',
            width: 1920,
            height: 1080,
            background: 'linear-gradient(160deg, #2B1B3D 0%, #5b3367 45%, #c8607a 80%, #FFB36B 100%)',
            para: 'start',
            nodes: [
                {
                    id: 'node_sprite',
                    name: 'Mika',
                    kind: 'sprite',
                    visible: true,
                    locked: false,
                    transform: { x: 650, y: 180, width: 620, height: 900, rotation: 0, anchor_x: 0, anchor_y: 0 },
                    appearance: {
                        fills: [{ kind: 'solid', color: 'rgba(255, 246, 239, 0.1)' }],
                        strokes: [{ color: 'rgba(255, 217, 204, 0.55)', width: 2 }],
                        corner_radius: [28, 28, 0, 0],
                        opacity: 1,
                        shadows: [],
                        blur: 0,
                    },
                    props: { character: 'mika' },
                    children: [],
                },
                {
                    id: 'node_dialogue',
                    name: 'Dialogue Box',
                    kind: 'dialogue-box',
                    visible: true,
                    locked: false,
                    transform: { x: 120, y: 702, width: 1680, height: 330, rotation: 0, anchor_x: 0, anchor_y: 0 },
                    appearance: {
                        fills: [{ kind: 'solid', color: '$theme.surface' }],
                        strokes: [{ color: '$theme.accent', width: 4 }],
                        corner_radius: 28,
                        opacity: 1,
                        shadows: [],
                        blur: 0,
                    },
                    typography: {
                        font_family: '$theme.font',
                        font_size: 40,
                        font_weight: 400,
                        line_height: 1.5,
                        letter_spacing: 0,
                        align: 'left',
                        color: '$theme.text',
                    },
                    props: { speaker: 'Mika', text: 'Tap to advance.', showNameplate: true },
                    children: [],
                },
            ],
        },
    ],
])
// `structuredClone` rejects Vue's reactive proxies, and the editor hands the
// mock live scenes/components. A JSON round-trip is the same deep copy for
// these plain data shapes.
function cloneJson<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T
}

function cloneScene(scene: Scene): Scene {
    return cloneJson(scene)
}

const mockScenePast = new Map<string, Scene[]>()
const mockSceneFuture = new Map<string, Scene[]>()
const mockComponents = new Map<string, ComponentDef>([
    [
        'dialogue-box',
        {
            id: 'dialogue-box',
            name: 'Dialogue Box',
            category: 'vn',
            node: {
                id: 'dialogue_box',
                name: 'Dialogue Box',
                kind: 'dialogue-box',
                visible: true,
                locked: false,
                transform: { x: 120, y: 702, width: 1680, height: 330, rotation: 0, anchor_x: 0, anchor_y: 0 },
                appearance: {
                    fills: [{ kind: 'solid', color: '$theme.surface' }],
                    strokes: [{ color: '$theme.accent', width: 4 }],
                    corner_radius: 28,
                    opacity: 1,
                    shadows: [],
                    blur: 8,
                },
                typography: {
                    font_family: '$theme.font',
                    font_size: 40,
                    font_weight: 400,
                    line_height: 1.5,
                    letter_spacing: 0,
                    align: 'left',
                    color: '$theme.text',
                },
                props: { speaker: 'Mika', text: 'Tap to advance.', showNameplate: true },
                children: [],
            },
        },
    ],
])

export async function preview_call<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
    const answer = (value: unknown) => value as T

    // Registered handlers win: a layer's own preview answers run before the
    // generic switch below.
    const registered = handlerRegistry.get(cmd)
    if (registered) {
        return answer(await registered(args))
    }

    switch (cmd) {
        case 'dist_port':
            return answer(0)
        case 'momo_version':
            return answer('momo 0.1.0-preview')
        case 'has_startup_game':
            return answer(false)
        case 'templates_list': {
            const themes = [
                { id: 'warm', name: 'Warm Dusk', description: "The template's dusk plate: coral accent, plum surface, cream text.", accent: '#FF6F6B', surface: '#2B1B3D', text: '#FFF6EF', font: 'Poppins' },
                { id: 'midnight', name: 'Midnight', description: 'Deep indigo night canvas with cool blue accents.', accent: '#5aa0ff', surface: '#14121f', text: '#efeaf2', font: 'Onest' },
                { id: 'sakura', name: 'Sakura', description: 'Soft rose-plum canvas with blossom pink highlights.', accent: '#ffb3d1', surface: '#5a3550', text: '#fff6ef', font: 'Onest' },
                { id: 'ink', name: 'Mono Ink', description: 'Neutral charcoal ink surface with crisp light text.', accent: '#efeaf2', surface: '#1a1a1e', text: '#efeaf2', font: 'Onest' },
            ]
            return answer([
                { id: 'pure-vn', name: 'Visual Novel', tagline: 'Stage, sprites, textbox, save and load menu, sample scene.', description: 'Classic visual novel layout.', shape: 'vn', default_modules: [], themes },
                { id: 'pure-chat', name: 'Chat Sim', tagline: 'Phone UI, contacts, notification sounds, reply choices.', description: 'Phone-first story.', shape: 'chat', default_modules: ['chat'], themes },
                { id: 'chat-vn', name: 'Hybrid', tagline: 'Visual novel with a phone overlay, shared variables and hand-offs.', description: 'VN + phone overlay.', shape: 'chat-vn', default_modules: ['chat'], themes },
                { id: 'blank', name: 'Blank', tagline: 'Empty project, your own structure.', description: 'Empty workspace.', shape: 'chat-vn', default_modules: [], themes },
            ])
        }
        case 'pick_project_dir':
            return answer('D:/MomoProjects/NewStory')
        case 'create_project':
            return answer({
                config_path: 'D:/MomoProjects/NewStory/config.yaml',
                shape: 'chat-vn',
                theme: { template: 'chat-vn', preset: 'momo-plum', accent: '#FF6F6B', surface: '#2B1B3D', text: '#FFF6EF', font: 'Poppins' },
            })
        case 'open_game':
            await boot_sequence()
            return answer(undefined)
        case 'open_project':
            await boot_sequence()
            return answer(undefined)
        case 'editor_window':
            return answer(undefined)
        case 'get_settings':
            return answer({ ...settings })
        case 'set_settings':
            settings = { ...default_settings, ...settings, ...((args?.settings as Partial<Settings>) ?? {}) }
            return answer(undefined)
        case 'save_all':
            return answer(undefined)
        case 'choose_locale':
            return answer('en')
        case 'avaliable_locale':
            return answer(args?.locales ?? ['en'])
        case 'info':
            return answer({
                title: 'Rabbithole',
                author: 'Night Hunter Media',
                shape: 'chat-vn',
                orientation: 'portrait',
                modules: [],
                theme: {
                    template: 'chat-vn',
                    preset: 'momo-plum',
                    accent: '#FF6F6B',
                    surface: '#2B1B3D',
                    text: '#FFF6EF',
                    font: 'Poppins',
                },
                props: {},
            })
        case 'get_records':
            return answer([])
        case 'start_new':
        case 'start_record':
            cursor = 0
            return answer(undefined)
        case 'next_run':
            if (cursor >= SCRIPT.length - 1) {
                return answer(false)
            }
            cursor += 1
            return answer(true)
        case 'next_back_run':
            if (cursor <= 0) {
                return answer(false)
            }
            cursor -= 1
            return answer(true)
        case 'current_run':
            return answer(context_for(cursor))
        case 'current_action':
            return answer([action_for(cursor), undefined])
        case 'current_title':
            return answer('Preview')
        case 'current_visited':
            return answer(true)
        case 'switch':
            cursor = Math.min(cursor + 1, SCRIPT.length - 1)
            return answer(undefined)
        case 'history':
            return answer([])
        case 'modules_list':
            return answer(moduleRegistry.map((info) => ({ ...info })))
        case 'store_snapshot':
            return answer({ version: 1, entries: {} })
        case 'scene_list':
            return answer(Array.from(mockScenes.values()).map((s) => ({ id: s.id, name: s.name })))
        case 'project_validate':
            return answer({
                ok: true,
                scene_count: mockScenes.size,
                para_count: mockScenes.size,
                asset_count: 0,
                issues: [],
            })
        case 'project_export_pack': {
            const spec = args?.spec as { title?: string; output_dir?: string } | undefined
            const slug = (spec?.title || 'momo-game').toLowerCase().replace(/[^a-z0-9]+/g, '-')
            const outDir = spec?.output_dir || 'dist/build'
            return answer({
                ok: true,
                output_path: `${outDir}/${slug}.momopack`,
                bytes_written: 4096,
                files_packed: mockScenes.size + 1,
                report: {
                    ok: true,
                    scene_count: mockScenes.size,
                    para_count: mockScenes.size,
                    asset_count: 0,
                    issues: [],
                },
            })
        }
        case 'scene_load': {
            const s = mockScenes.get(String(args?.id ?? ''))
            if (!s) throw new Error(`Scene "${args?.id}" not found`)
            return answer(structuredClone(s))
        }
        case 'scene_create': {
            const id = String(args?.id ?? 'scene')
            const name = String(args?.name ?? id)
            const s: Scene = { id, name, width: 1920, height: 1080, background: '$theme.surface', para: id, nodes: [] }
            mockScenes.set(id, s)
            return answer(structuredClone(s))
        }
        case 'scene_save': {
            const scene = args?.scene as Scene
            const prev = mockScenes.get(scene.id)
            if (prev) {
                const past = mockScenePast.get(scene.id) ?? []
                past.push(structuredClone(prev))
                mockScenePast.set(scene.id, past)
                mockSceneFuture.set(scene.id, [])
            }
            mockScenes.set(scene.id, cloneScene(scene))
            return answer(cloneScene(scene))
        }
        case 'scene_delete':
            mockScenes.delete(String(args?.id ?? ''))
            return answer(undefined)
        case 'scene_undo': {
            const cur = args?.current as Scene
            const past = mockScenePast.get(cur.id) ?? []
            const prev = past.pop()
            if (!prev) return answer(null)
            const future = mockSceneFuture.get(cur.id) ?? []
            future.push(cloneScene(cur))
            mockSceneFuture.set(cur.id, future)
            mockScenes.set(cur.id, structuredClone(prev))
            return answer(structuredClone(prev))
        }
        case 'scene_redo': {
            const cur = args?.current as Scene
            const future = mockSceneFuture.get(cur.id) ?? []
            const next = future.pop()
            if (!next) return answer(null)
            const past = mockScenePast.get(cur.id) ?? []
            past.push(cloneScene(cur))
            mockScenePast.set(cur.id, past)
            mockScenes.set(cur.id, structuredClone(next))
            return answer(structuredClone(next))
        }
        case 'scene_to_yaml':
            return answer(JSON.stringify(args?.scene ?? {}, null, 2))
        case 'scene_from_yaml':
            return answer(JSON.parse(String(args?.yaml ?? '{}')))
        case 'component_list':
            return answer(Array.from(mockComponents.values()).map((c) => ({ id: c.id, name: c.name, category: c.category })))
        case 'component_load': {
            const c = mockComponents.get(String(args?.id ?? ''))
            if (!c) throw new Error(`Component "${args?.id}" not found`)
            return answer(structuredClone(c))
        }
        case 'component_save': {
            const comp = args?.component as ComponentDef
            mockComponents.set(comp.id, cloneJson(comp))
            let count = 0
            for (const s of mockScenes.values()) {
                for (const n of s.nodes) {
                    if (n.component_ref === comp.id) {
                        n.kind = comp.node.kind
                        n.transform.width = comp.node.transform.width
                        n.transform.height = comp.node.transform.height
                        n.appearance = structuredClone(comp.node.appearance)
                        n.typography = comp.node.typography ? structuredClone(comp.node.typography) : undefined
                        n.layout = comp.node.layout ? structuredClone(comp.node.layout) : undefined
                        n.props = structuredClone(comp.node.props)
                        count++
                    }
                }
            }
            return answer(count)
        }
        case 'component_delete':
            mockComponents.delete(String(args?.id ?? ''))
            return answer(undefined)
        case 'script_load': {
            const para = String(args?.para ?? 'start')
            const format = String(args?.format ?? 'yaml')
            if (format === 'momo') {
                return answer(`# scenes/${para}.momo\nscene ${para}\n  bg $theme.surface with fade 0.4\n\n  show mika happy at right\n  mika: "Welcome to ${para}."\n`)
            }
            if (format === 'rpy') {
                return answer(`label ${para}:\n    "Welcome to ${para}."\n    $ wait_for("messages_opened")\n`)
            }
            return answer(`- tag: ${para}\n  texts:\n    - "Welcome to ${para}."\n    - wait_for: { event: messages_opened }\n`)
        }
        case 'script_save':
            return answer(undefined)
        case 'momo_compile':
            return answer({
                file: { blocks: [], diagnostics: [] },
                scene: null,
                yaml: '',
                blueprint: [],
            })
        case 'story_waiting':
            return answer(null)
        case 'story_signal':
            return answer(false)
        default:
            throw new Error(`The browser preview has no answer for "${cmd}".`)
    }
}

/**
 * The preview harness surface a consuming layer talks to: wire the event
 * emitter, add command handlers and module infos, or call a command directly.
 */
export const mockHost = {
    useEmitter: (fn: Emitter): void => use_emitter(fn),
    register,
    registerModule,
    previewCall: <T>(cmd: string, args?: Record<string, unknown>): Promise<T> => preview_call<T>(cmd, args),
}
