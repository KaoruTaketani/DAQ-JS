import { test } from 'node:test'
import { deepStrictEqual, strictEqual, throws } from 'assert'
import ss from './ss.js'
import pid from './pid.js'
import series from './series.js'
import feedback from './feedback.js'
import isapprox from './isapprox.js'
import lsim from './lsim.js'

test('static gains', () => {
    strictEqual(series(2, 3).D[0][0], 6)
    isapprox(feedback(2, 1).D[0][0], 2 / 3)
    isapprox(feedback(2, 1, +1).D[0][0], -2)
    throws(() => feedback(1, 1, +1)) // singular algebraic loop
})

test('series matches cascaded models', () => {
    const sys1 = ss([[0.5]], [[1]], [[2]], [[1]], 0.1)
    const sys2 = ss([[0.9, 0.1], [0, 0.8]], [[0], [1]], [[1, 0]], [[0.5]], 0.1)
    const u = [1, 0, 2, -1, 3, 0]
    const expected = lsim(sys2, lsim(sys1, u)[0])[0]
    lsim(series(sys1, sys2), u)[0].forEach((y, k) => isapprox(y, expected[k], 10))
    throws(() => series(sys1, ss([[0.5]], [[1]], [[1]], [[0]], 0.2)))
    strictEqual(series(2, sys1).Ts, 0.1)
})

test('unity feedback of a pid controller and a plant matches the loop', () => {
    const C = pid(2, 0.5, 0.1, 0.05, 0.1, { IFormula: 'BackwardEuler', DFormula: 'Trapezoidal' })
    const G = ss([[0.95]], [[0.1]], [[1]], [[0]], 0.1)
    const r = [1, 1, 1, 1, 0, 0, 2, 2, 2, 2]

    const K = ss(C)
    let xc = [0, 0], xg = 0
    const expected = r.map(_r => {
        const y = G.C[0][0] * xg
        const e = _r - y
        const u = K.C[0][0] * xc[0] + K.C[0][1] * xc[1] + K.D[0][0] * e
        xc = K.A.map((row, i) => row[0] * xc[0] + row[1] * xc[1] + K.B[i][0] * e)
        xg = G.A[0][0] * xg + G.B[0][0] * u
        return y
    })
    const T = feedback(series(C, G), 1)
    strictEqual(T.A.length, 3) // [controller states; plant state]
    lsim(T, r)[0].forEach((y, k) => isapprox(y, expected[k], 10))
})

test('dynamic feedback path', () => {
    // sys1: y = x1, x1' = x1 + u1 (integrator); sys2: first-order filter with D = 0
    const sys1 = ss([[1]], [[1]], [[1]], [[0]], 1)
    const sys2 = ss([[0.5]], [[0.5]], [[1]], [[0]], 1)
    const r = [1, 1, 1, 1, 1]
    let x1 = 0, x2 = 0
    const expected = r.map(_r => {
        const y = x1
        const u1 = _r - x2
        x1 = x1 + u1
        x2 = 0.5 * x2 + 0.5 * y
        return y
    })
    lsim(feedback(sys1, sys2), r)[0].forEach((y, k) => isapprox(y, expected[k], 10))
    deepStrictEqual(feedback(sys1, sys2).A, [[1, -1], [0.5, 0.5]])
})
