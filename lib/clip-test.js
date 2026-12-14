import { test } from 'node:test'
import { deepStrictEqual, strictEqual } from 'assert'
import clip from './clip.js'

test('number', () => {
    strictEqual(clip(-5, 0, 100), 0)
    strictEqual(clip(42, 0, 100), 42)
    strictEqual(clip(150, 0, 100), 100)
    strictEqual(clip(Infinity, 0, 100), 100)
})

test('array, element-wise', () => {
    deepStrictEqual(clip([-3, -1, 0, 2, 5, 8], -2, 4), [-2, -1, 0, 2, 4, 4])
})

test('NaN stays NaN', () => {
    strictEqual(clip(NaN, 0, 1), NaN)
})

test('symmetric limits give a bounded step', () => {
    strictEqual(clip(-0.3, -0.1, 0.1), -0.1)
    strictEqual(clip(0.05, -0.1, 0.1), 0.05)
})
