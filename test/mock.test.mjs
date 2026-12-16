import test from 'node:test'
import assert from 'node:assert/strict'

import { call, mockHost } from '../src/index.ts'

test('the preview answers dist_port with 0 outside Tauri', async () => {
    assert.equal(await call('dist_port'), 0)
})

test('a registered handler takes the command', async () => {
    mockHost.register({
        demo_echo: (args) => ({ echoed: args ?? null }),
    })
    assert.deepEqual(await call('demo_echo', { a: 1 }), { echoed: { a: 1 } })
})

test('a registered module appears in modules_list', async () => {
    mockHost.registerModule({
        id: 'demo-module',
        name: 'Demo',
        version: '0.1.0',
        description: 'A module registered by a test.',
    })
    const modules = await call('modules_list')
    assert.ok(
        modules.some((info) => info.id === 'demo-module'),
        `modules_list did not include demo-module: ${JSON.stringify(modules)}`,
    )
})

test('an unknown command still rejects with the preview error', async () => {
    await assert.rejects(
        () => call('no_such_command'),
        /The browser preview has no answer for "no_such_command"\./,
    )
})
