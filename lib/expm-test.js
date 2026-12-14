import { test } from 'node:test'
import { deepStrictEqual, throws } from 'assert'
import expm from './expm.js'
import isapprox from './isapprox.js'

test('diagonal matrix', () => {
    const E = expm([[1, 0], [0, -2]])
    isapprox(E[0][0], Math.E, 12)
    isapprox(E[1][1], Math.exp(-2), 12)
    deepStrictEqual([E[0][1], E[1][0]], [0, 0])
})

test('nilpotent matrix', () => {
    deepStrictEqual(expm([[0, 1], [0, 0]]), [[1, 1], [0, 1]])
})

test('rotation', () => {
    const t = 3
    const E = expm([[0, -t], [t, 0]])
    isapprox(E[0][0], Math.cos(t), 12)
    isapprox(E[0][1], -Math.sin(t), 12)
    isapprox(E[1][0], Math.sin(t), 12)
    isapprox(E[1][1], Math.cos(t), 12)
})

test('large norm', () => {
    isapprox(expm([[-20]])[0][0], Math.exp(-20), 10)
    isapprox(expm([[20]])[0][0], Math.exp(20), 10)
})

test('empty and non-square', () => {
    deepStrictEqual(expm([]), [])
    throws(() => expm([[1, 2]]))
})
