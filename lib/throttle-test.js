import { strictEqual } from 'assert'
import { test } from 'node:test'
import throttle from './throttle.js'

test('does not call f until delay has elapsed', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    const f = t.mock.fn()
    const throttled = throttle(f, 100)

    t.mock.timers.tick(1000)
    strictEqual(f.mock.callCount(), 0)

    throttled()
    strictEqual(f.mock.callCount(), 0)
    t.mock.timers.tick(99)
    strictEqual(f.mock.callCount(), 0)
    t.mock.timers.tick(1)
    strictEqual(f.mock.callCount(), 1)
})

test('merges calls made during delay into one, without extending delay', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    const f = t.mock.fn()
    const throttled = throttle(f, 100)

    throttled()
    t.mock.timers.tick(50)
    throttled()
    t.mock.timers.tick(49)
    throttled()
    t.mock.timers.tick(1)
    strictEqual(f.mock.callCount(), 1)

    // the ignored calls are not queued
    t.mock.timers.tick(1000)
    strictEqual(f.mock.callCount(), 1)
})

test('can be called again after f has run', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    const f = t.mock.fn()
    const throttled = throttle(f, 100)

    throttled()
    t.mock.timers.tick(100)
    throttled()
    strictEqual(f.mock.callCount(), 1)
    t.mock.timers.tick(100)
    strictEqual(f.mock.callCount(), 2)
})

test('f can call the throttled function again', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    const f = t.mock.fn(() => {
        if (f.mock.callCount() === 0) throttled()
    })
    const throttled = throttle(f, 100)

    throttled()
    t.mock.timers.tick(100)
    strictEqual(f.mock.callCount(), 1)
    t.mock.timers.tick(100)
    strictEqual(f.mock.callCount(), 2)
})

test('throttled functions are independent of each other', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    const f = t.mock.fn()
    const g = t.mock.fn()
    const throttledF = throttle(f, 100)
    const throttledG = throttle(g, 100)

    throttledF()
    t.mock.timers.tick(50)
    throttledG()
    t.mock.timers.tick(50)
    strictEqual(f.mock.callCount(), 1)
    strictEqual(g.mock.callCount(), 0)
    t.mock.timers.tick(50)
    strictEqual(g.mock.callCount(), 1)
})
