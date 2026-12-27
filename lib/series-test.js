import { test } from 'node:test'
import { deepStrictEqual, strictEqual, throws } from 'assert'
import ss from './ss.js'
import pid from './pid.js'
import series, { commonTs } from './series.js'
import isapprox from './isapprox.js'
import lsim from './lsim.js'

// different numbers of states and no zeros, so that every term is checked
const sys1 = ss([[2]], [[3]], [[4]], [[5]], 0.1)
const sys2 = ss([[1, 2], [3, 4]], [[6], [7]], [[8, 9]], [[10]], 0.1)

test('states are [x1; x2]', () => {
    deepStrictEqual(series(sys1, sys2), {
        A: [
            [2, 0, 0],
            [6 * 4, 1, 2],
            [7 * 4, 3, 4]
        ],
        B: [[3], [6 * 5], [7 * 5]],
        C: [[10 * 4, 8, 9]],
        D: [[10 * 5]],
        Ts: 0.1
    })
})

test('order of the models decides the order of the states', () => {
    deepStrictEqual(series(sys2, sys1), {
        A: [
            [1, 2, 0],
            [3, 4, 0],
            [3 * 8, 3 * 9, 2]
        ],
        B: [[6], [7], [3 * 10]],
        C: [[5 * 8, 5 * 9, 4]],
        D: [[5 * 10]],
        Ts: 0.1
    })
})

test('static gains', () => {
    deepStrictEqual(series(2, 3), ss(6))
    // a gain before the model scales B and D, a gain after it scales C and D
    deepStrictEqual(series(10, sys1), ss([[2]], [[30]], [[4]], [[50]], 0.1))
    deepStrictEqual(series(sys1, 10), ss([[2]], [[3]], [[40]], [[50]], 0.1))
})

test('pid controller is converted by ss', () => {
    const C = pid(2, 0.5, 0.1, 0.05, 0.1)

    deepStrictEqual(series(C, sys1), series(ss(C), sys1))
    deepStrictEqual(series(sys1, C), series(sys1, ss(C)))
})

test('step response of two continuous-time integrators is t^2 / 2', () => {
    const integrator = ss([[0]], [[1]], [[1]], [[0]])
    const t = [0, 0.5, 1, 1.5, 2]
    const [y] = lsim(series(integrator, integrator), [1, 1, 1, 1, 1], t)

    strictEqual(y.length, t.length)
    y.forEach((_y, k) => isapprox(_y, t[k] ** 2 / 2, 10))
})

test('commonTs', () => {
    const continuous = ss([[-1]], [[1]], [[1]], [[0]])
    const slower = ss([[0.5]], [[1]], [[1]], [[0]], 0.2)

    strictEqual(commonTs(sys1, sys2), 0.1)
    strictEqual(commonTs(ss(2), sys1), 0.1)
    strictEqual(commonTs(sys1, ss(2)), 0.1)
    strictEqual(commonTs(ss(2), ss(3)), 0)
    throws(() => commonTs(sys1, slower), /sample times differ: 0.1 and 0.2/)
    throws(() => commonTs(continuous, sys1), /sample times differ: 0 and 0.1/)
})

test('models with different sample times cannot be connected', () => {
    throws(() => series(sys1, ss([[0.5]], [[1]], [[1]], [[0]], 0.2)), /sample times differ/)
})
