import ss from './ss.js'

/**
 * @typedef {import('./ss.js').SS | import('./pid.js').PID | number} LTI
 */

/**
 * Sample time of two connected models: models with states must share it, a
 * static gain takes the other's.
 * @param {import('./ss.js').SS} sys1
 * @param {import('./ss.js').SS} sys2
 * @returns {number}
 */
export const commonTs = (sys1, sys2) => {
    if (sys1.A.length === 0) return sys2.Ts
    if (sys2.A.length === 0) return sys1.Ts
    if (sys1.Ts !== sys2.Ts) {
        throw new Error(`sample times differ: ${sys1.Ts} and ${sys2.Ts}`)
    }
    return sys1.Ts
}

/**
 * Connects two models in series like series of matlab, u -> sys1 -> sys2 -> y,
 * which is sys2 * sys1. The states are x = [x1; x2].
 *
 *     sys = series(sys1, sys2)
 *
 * sys1 and sys2 may be models made by ss.js, controllers made by pid.js, or
 * numbers (static gains).
 * @param {LTI} sys1
 * @param {LTI} sys2
 * @returns {import('./ss.js').SS}
 */
export default (sys1, sys2) => {
    const s1 = ss(sys1), s2 = ss(sys2)
    const n2 = s2.A.length
    const C1 = s1.C[0], C2 = s2.C[0], D1 = s1.D[0][0], D2 = s2.D[0][0]
    // x1' = A1 x1 + B1 u
    // x2' = A2 x2 + B2 (C1 x1 + D1 u)
    // y = C2 x2 + D2 (C1 x1 + D1 u)
    const A = [
        ...s1.A.map(row => [...row, ...new Array(n2).fill(0)]),
        ...s2.A.map((row, i) => [...C1.map(c => s2.B[i][0] * c), ...row]),
    ]
    const B = [...s1.B.map(row => [row[0]]), ...s2.B.map(row => [row[0] * D1])]
    const C = [[...C1.map(c => D2 * c), ...C2]]
    const D = [[D2 * D1]]
    return ss(A, B, C, D, commonTs(s1, s2))
}
