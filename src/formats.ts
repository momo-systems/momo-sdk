import type { GameShape, Orientation } from './types'

/**
 * What a game is made of, as two independent primitives.
 *
 * A style of game is a combination, never a name: a pure VN has a stage and no
 * phone, a chat-sim has a phone and no stage, a hybrid has both. Screens read
 * these facts, so a new style is a row in `COMPOSITIONS` and a config value,
 * not a branch inside `PhoneShell`, `PhoneHome` or `Messages`.
 *
 * `shape` stays the input because the runtime and every existing project
 * already speak it; it is the manifest's name for one composition.
 */
/** How the phone is presented. `device` is a framed phone on a canvas. */
export type PhonePresentation = 'none' | 'full-bleed' | 'device'

export interface PhoneFormat {
    presentation: PhonePresentation
    /** The authored size of every phone screen. */
    orientation: Orientation
}

export interface GameFormats {
    /** The VN stage, if the game has one. */
    stage: Orientation | null
    phone: PhoneFormat | null
}

/**
 * The compositions this build knows.
 *
 * `stage` is the VN layer's authored size; `phone` is how the phone is shown
 * and the size its screens are drawn at. `chat-vn` is a landscape stage with a
 * portrait phone - the stage is not portrait. A future `phone-vn` is the same
 * pieces recombined: `{ stage: 'portrait', phone: { presentation: 'device',
 * orientation: 'portrait' } }`.
 */
const COMPOSITIONS: Record<GameShape, GameFormats> = {
    vn: { stage: 'landscape', phone: null },
    chat: { stage: null, phone: { presentation: 'full-bleed', orientation: 'portrait' } },
    'chat-vn': { stage: 'landscape', phone: { presentation: 'device', orientation: 'portrait' } },
}

/**
 * The composition for a shape. A full-bleed phone takes the project's
 * orientation; a device phone keeps the composition's authored size.
 */
export function formatsFor(shape: GameShape, orientation?: Orientation): GameFormats {
    const base = COMPOSITIONS[shape] ?? COMPOSITIONS['chat-vn']
    // A full-bleed phone is the window: its size belongs to the project, so the
    // authored orientation replaces the shape's default. A device phone keeps
    // the composition's size.
    if (base.phone?.presentation === 'full-bleed' && orientation) {
        return { ...base, phone: { ...base.phone, orientation } }
    }
    return base
}
