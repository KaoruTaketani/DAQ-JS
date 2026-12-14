import { test } from 'node:test'
import { deepStrictEqual, throws } from 'assert'
import lsim from './lsim.js'
import ss from './ss.js'
import pid from './pid.js'
import isapprox from './isapprox.js'

test('discrete-time model without t', () => {
    // x[k+1] = 0.5 x[k] + u[k], y = x
    const [y, t, x] = lsim(ss([[0.5]], [[1]], [[1]], [[0]], 1), [1, 1, 1])
    deepStrictEqual(y, [0, 1, 1.5])
    deepStrictEqual(t, [0, 1, 2])
    deepStrictEqual(x, [[0], [1], [1.5]])
})

test('initial states', () => {
    const [y] = lsim(ss([[0.5]], [[1]], [[1]], [[0]], 1), [1, 1, 1], [0, 1, 2], [2])
    deepStrictEqual(y, [2, 2, 2])
})

test('step response of a continuous-time model', () => {
    // x' = -x + u, y = x: y(t) = 1 - e^-t, exact at the samples with zoh
    const t = new Array(21).fill(0).map((_, k) => k * 0.1)
    const [y] = lsim(ss([[-1]], [[1]], [[1]], [[0]]), t.map(() => 1), t)
    y.forEach((_y, k) => isapprox(_y + 1, 2 - Math.exp(-t[k]), 12))
})

test('step response of a continuous-time double integrator', () => {
    // x1' = x2, x2' = u, y = x1: y(t) = t^2 / 2 for a unit step, exact at the samples with zoh
    const t = [0, 0.2, 0.4, 0.6, 0.8, 1]
    const [y, , x] = lsim(ss([[0, 1], [0, 0]], [[0], [1]], [[1, 0]], [[0]]), t.map(() => 1), t)
    y.forEach((_y, k) => isapprox(_y + 1, 1 + t[k] ** 2 / 2, 12))
    x.forEach((_x, k) => isapprox(_x[1] + 1, 1 + t[k], 12))
})

test('controllers and static gains', () => {
    deepStrictEqual(lsim(pid(1, 1, 0, 0, 1, { IFormula: 'BackwardEuler' }), [1, 1, 1])[0], [2, 3, 4])
    deepStrictEqual(lsim(3, [1, 2], [0, 0.5])[0], [3, 6])
})

test('errors', () => {
    const discrete = ss([[0.5]], [[1]], [[1]], [[0]], 1)
    const continuous = ss([[-1]], [[1]], [[1]], [[0]])
    throws(() => lsim(continuous, [1, 1])) // no t
    throws(() => lsim(continuous, [1, 1, 1], [0, 0.1, 0.3])) // uneven
    throws(() => lsim(discrete, [1, 1], [0, 0.5])) // spacing differs from Ts
    throws(() => lsim(discrete, [1, 1], [0, 1, 2])) // lengths differ
    throws(() => lsim(discrete, [1, 1], [0, 1], [0, 0])) // x0 size
})
