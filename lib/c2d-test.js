import { test } from 'node:test'
import { deepStrictEqual, strictEqual, throws } from 'assert'
import c2d from './c2d.js'
import ss from './ss.js'
import pid from './pid.js'
import isapprox from './isapprox.js'

test('zoh of a first-order model', () => {
    // x' = -r x + b u: Ad = e^(-r Ts), Bd = (1 - Ad) b / r
    const r = 0.1, b = 0.4, Ts = 0.5
    const sysd = c2d(ss([[-r]], [[b]], [[1]], [[0]]), Ts)
    isapprox(sysd.A[0][0], Math.exp(-r * Ts), 12)
    isapprox(sysd.B[0][0], (1 - Math.exp(-r * Ts)) * b / r, 12)
    deepStrictEqual([sysd.C, sysd.D, sysd.Ts], [[[1]], [[0]], Ts])
})

test('zoh of a double integrator', () => {
    const Ts = 0.2
    const sysd = c2d(ss([[0, 1], [0, 0]], [[0], [1]], [[1, 0]], [[0]]), Ts, 'zoh')
    isapprox(sysd.A[0][0], 1, 12)
    isapprox(sysd.A[0][1], Ts, 12)
    strictEqual(sysd.A[1][0], 0)
    isapprox(sysd.A[1][1], 1, 12)
    isapprox(sysd.B[0][0], Ts ** 2 / 2, 12)
    isapprox(sysd.B[1][0], Ts, 12)
})

test('zoh keeps the dc gain', () => {
    // -C A^-1 B + D of A = [-1 2; 0 -3], B = [1; 1], C = [1 1], D = 0.5
    const sysc = ss([[-1, 2], [0, -3]], [[1], [1]], [[1, 1]], [[0.5]])
    const dc = 1 + 2 / 3 + 1 / 3 + 0.5
    const { A, B, C, D } = c2d(sysc, 0.3)
    // C (I - A)^-1 B + D
    const det = (1 - A[0][0]) * (1 - A[1][1]) - A[0][1] * A[1][0]
    const x0 = ((1 - A[1][1]) * B[0][0] + A[0][1] * B[1][0]) / det
    const x1 = (A[1][0] * B[0][0] + (1 - A[0][0]) * B[1][0]) / det
    isapprox(C[0][0] * x0 + C[0][1] * x1 + D[0][0], dc, 10)
})

test('static gains, controllers and errors', () => {
    deepStrictEqual(c2d(3, 0.1), { A: [], B: [], C: [[]], D: [[3]], Ts: 0.1 })
    strictEqual(c2d(pid(1, 2), 0.1).Ts, 0.1)
    throws(() => c2d(ss([[0.5]], [[1]], [[1]], [[0]], 0.1), 0.1)) // already discrete
    throws(() => c2d(ss([[-1]], [[1]], [[1]], [[0]]), 0))
    // @ts-expect-error only 'zoh' is supported
    throws(() => c2d(ss([[-1]], [[1]], [[1]], [[0]]), 0.1, 'tustin'))
})
