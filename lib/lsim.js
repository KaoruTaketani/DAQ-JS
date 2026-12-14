import ss from './ss.js'
import expm from './expm.js'

/**
 * Simulates the response of a model to an input signal like lsim of matlab:
 *
 *     [y, t, x] = lsim(sys, u, t)
 *     [y, t, x] = lsim(sys, u, t, x0)
 *     [y, t, x] = lsim(sys, u)          discrete time only: t = (0:N-1) Ts
 *
 * u[k] is the input at t[k] and t must be evenly spaced. A discrete-time model
 * needs the spacing of t to equal its Ts. A continuous-time model is
 * discretized with a zero-order hold at t[1] - t[0], so u is held between samples,
 * as the default of matlab. x[k] is the state vector at t[k], x[0] = x0.
 *
 * sys may be a model made by ss.js, a controller made by pid.js, or a number
 * (static gain). Only single-input single-output models are supported.
 * @param {import('./series.js').LTI} sys
 * @param {number[]} u
 * @param {number[]} [t]
 * @param {number[]} [x0] zero by default
 * @returns {[number[], number[], number[][]]} [y, t, x]
 */
export default (sys, u, t, x0) => {
    const model = ss(sys)
    const N = u.length
    const n = model.A.length

    /** @type {number[]} */
    let time
    if (t === undefined || t.length === 0) {
        if (!(model.Ts > 0) && n > 0) {
            throw new Error('lsim needs t for a continuous-time model')
        }
        time = u.map((_, k) => k * model.Ts)
    } else {
        if (t.length !== N) {
            throw new Error(`t has ${t.length} samples but u has ${N}`)
        }
        time = [...t]
    }

    // check even spacing
    const dt = N > 1 ? time[1] - time[0] : model.Ts
    const tolerance = 1e-6 * Math.abs(dt)
    for (let k = 1; k < N; ++k) {
        if (!(Math.abs(time[k] - time[k - 1] - dt) <= tolerance)) {
            throw new Error('t must be evenly spaced')
        }
    }

    /** @type {import('./ss.js').SS} */
    let discrete
    if (n === 0) {
        discrete = model
    } else if (model.Ts > 0) {
        if (N > 1 && Math.abs(dt - model.Ts) > 1e-6 * model.Ts) {
            throw new Error(`the spacing of t (${dt}) must equal Ts (${model.Ts})`)
        }
        discrete = model
    } else {
        if (!(dt > 0)) {
            throw new Error('lsim needs at least two increasing samples of t for a continuous-time model')
        }
        // zero-order hold: expm([A B; 0 0] dt) = [Ad Bd; 0 1]
        const E = expm([
            ...model.A.map((row, i) => [...row, model.B[i][0]].map(v => v * dt)),
            new Array(n + 1).fill(0),
        ])
        discrete = ss(
            E.slice(0, n).map(row => row.slice(0, n)),
            E.slice(0, n).map(row => [row[n]]),
            model.C,
            model.D,
            dt)
    }

    const { A, B, C, D } = discrete
    let state = x0 === undefined ? new Array(n).fill(0) : [...x0]
    if (state.length !== n) {
        throw new Error(`x0 needs ${n} states`)
    }
    /** @type {number[]} */
    const y = []
    /** @type {number[][]} */
    const x = []
    for (let k = 0; k < N; ++k) {
        // y[k] = C x[k] + D u[k], x[k+1] = A x[k] + B u[k]
        x.push(state)
        y.push(C[0].reduce((sum, c, j) => sum + c * state[j], D[0][0] * u[k]))
        state = A.map((row, i) => row.reduce((sum, a, j) => sum + a * state[j], B[i][0] * u[k]))
    }
    return [y, time, x]
}
