import { deepStrictEqual } from 'assert'
import { test } from 'node:test'
import ticks from './ticks.js'

test('linear', () => {
    deepStrictEqual(ticks([0, 1]), [0, 0.5, 1])
    deepStrictEqual(ticks([0.0123, 0.187], 'linear'), [0.05, 0.1, 0.15])
    deepStrictEqual(ticks([-3.7, 41.2]), [0, 20, 40])
})

test('log, powers of 10', () => {
    deepStrictEqual(ticks([3e-7, 1.4], 'log'), [1e-6, 1e-4, 1e-2, 1])
})

test('log, less than 3 powers of 10', () => {
    deepStrictEqual(ticks([0.012, 0.31], 'log'), [0.02, 0.05, 0.1, 0.2])
    deepStrictEqual(ticks([2, 4], 'log'), [2, 3, 4])
})

test('invalid limits', () => {
    deepStrictEqual(ticks([1, 1]), [])
    deepStrictEqual(ticks([1, 0]), [])
    deepStrictEqual(ticks([NaN, 1]), [])
    deepStrictEqual(ticks([Infinity, -Infinity]), [])
    deepStrictEqual(ticks([0, 1], 'log'), [])
    deepStrictEqual(ticks([1, Infinity], 'log'), [])
})
