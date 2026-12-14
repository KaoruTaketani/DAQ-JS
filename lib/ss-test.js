import { test } from 'node:test'
import { deepStrictEqual, strictEqual, throws } from 'assert'
import ss from './ss.js'
import pid from './pid.js'
import isapprox from './isapprox.js'

/**
 * Simulates a discrete-time model over the inputs from zero states:
 * y[k] = C x[k] + D u[k], x[k+1] = A x[k] + B u[k].
 * @param {import('./ss.js').SS} sys
 * @param {number[]} u
 * @returns {number[]}
 */
const run = (sys, u) => {
    let x = sys.A.map(() => 0)
    return u.map(_u => {
        const y = sys.C[0].reduce((sum, c, j) => sum + c * x[j], sys.D[0][0] * _u)
        x = sys.A.map((row, i) => row.reduce((sum, a, j) => sum + a * x[j], sys.B[i][0] * _u))
        return y
    })
}

test('static gain', () => {
    deepStrictEqual(ss(3), { A: [], B: [], C: [[]], D: [[3]], Ts: 0 })
    deepStrictEqual(run(ss(3), [1, 2]), [3, 6])
})

test('sizes are checked', () => {
    throws(() => ss([[1]], [[1]], [[1, 2]], [[0]], 1))
    throws(() => ss([[1]], [[1, 1]], [[1]], [[0]], 1))
})

test('first-order discrete model', () => {
    // x[k+1] = 0.5 x[k] + u[k], y = x
    deepStrictEqual(run(ss([[0.5]], [[1]], [[1]], [[0]], 1), [1, 1, 1]), [0, 1, 1.5])
})

test('continuous-time pid', () => {
    // Kp + Ki / s + Kd s / (Tf s + 1)
    deepStrictEqual(ss(pid(1, 2, 3, 0.5)), {
        A: [[0, 0], [0, -2]], B: [[1], [2]], C: [[2, -6]], D: [[7]], Ts: 0,
    })
})

/** 1/s ≈ (b1 z + b0) / (z - 1) */
const coefficients = {
    ForwardEuler: (/** @type {number} */ Ts) => [0, Ts],
    BackwardEuler: (/** @type {number} */ Ts) => [Ts, 0],
    Trapezoidal: (/** @type {number} */ Ts) => [Ts / 2, Ts / 2],
}

test('discrete-time pid matches its difference equations', () => {
    const errors = [0, 1, 3, -2, 0.5, 4, 4, 0]
    for (const IFormula of /** @type {const} */ (['ForwardEuler', 'BackwardEuler', 'Trapezoidal'])) {
        for (const DFormula of /** @type {const} */ (['ForwardEuler', 'BackwardEuler', 'Trapezoidal'])) {
            const C = pid(1.5, 0.7, 0.3, 0.2, 0.1, { IFormula, DFormula })
            const [ib1, ib0] = coefficients[IFormula](C.Ts)
            const [db1, db0] = coefficients[DFormula](C.Ts)
            // Ki (b1 z + b0) / (z - 1) and Kd (z - 1) / ((Tf + b1) z + (b0 - Tf)), zero initial states
            let i = 0, d = 0, previous = 0
            const expected = errors.map(e => {
                i += C.Ki * (ib1 * e + ib0 * previous)
                d = (C.Kd * (e - previous) - (db0 - C.Tf) * d) / (C.Tf + db1)
                previous = e
                return C.Kp * e + i + d
            })
            run(ss(C), errors).forEach((u, k) => isapprox(u, expected[k], 10))
        }
    }
})

test('improper derivative', () => {
    throws(() => ss(pid(0, 0, 1, 0, 1)))
    throws(() => ss(pid(0, 0, 1)))
    strictEqual(ss(pid(1, 0, 0, 0, 1)).D[0][0], 1)
})
