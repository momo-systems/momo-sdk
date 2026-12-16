import test from 'node:test'
import assert from 'node:assert/strict'

import { formatsFor } from '../src/formats.ts'

test('vn has a landscape stage and no phone', () => {
    const formats = formatsFor('vn')
    assert.equal(formats.stage, 'landscape')
    assert.equal(formats.phone, null)
})

test('chat has no stage and a full-bleed portrait phone', () => {
    const formats = formatsFor('chat')
    assert.equal(formats.stage, null)
    assert.deepEqual(formats.phone, { presentation: 'full-bleed', orientation: 'portrait' })
})

test('chat takes the project orientation for a full-bleed phone', () => {
    const formats = formatsFor('chat', 'landscape')
    assert.equal(formats.stage, null)
    assert.deepEqual(formats.phone, { presentation: 'full-bleed', orientation: 'landscape' })
})

test('chat-vn keeps a landscape stage and a device portrait phone', () => {
    const formats = formatsFor('chat-vn')
    assert.equal(formats.stage, 'landscape')
    assert.deepEqual(formats.phone, { presentation: 'device', orientation: 'portrait' })
})

test('chat-vn ignores an orientation argument', () => {
    const formats = formatsFor('chat-vn', 'landscape')
    assert.equal(formats.stage, 'landscape')
    assert.deepEqual(formats.phone, { presentation: 'device', orientation: 'portrait' })
})

test('an unknown shape falls back to chat-vn', () => {
    const formats = formatsFor('no-such-shape')
    assert.equal(formats.stage, 'landscape')
    assert.deepEqual(formats.phone, { presentation: 'device', orientation: 'portrait' })
})
