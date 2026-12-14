/**
 * State-space model, as created by ss of matlab:
 *
 *     x' = A x + B u   (continuous time, Ts = 0)
 *     x[k+1] = A x[k] + B u[k]   (discrete time, Ts > 0)
 *     y = C x + D u
 *
 * Only single-input single-output models are supported: for n states A is
 * n x n, B is n x 1, C is 1 x n and D is 1 x 1. A static gain has no states
 * (A and B are [], C is [[]]) and can be combined with models of any Ts.
 * @typedef {Object} SS
 * @property {number[][]} A
 * @property {number[][]} B
 * @property {number[][]} C
 * @property {number[][]} D
 * @property {number} Ts sample time, 0 means continuous time
 */

/**
 * 1/s ≈ (b1 z + b0) / (z - 1)
 * @param {import('./pid.js').DiscretizationFormula} formula
 * @param {number} Ts
 * @returns {[number, number]} [b1, b0]
 */
const integratorCoefficients = (formula, Ts) => {
    switch (formula) {
        case 'ForwardEuler': return [0, Ts]
        case 'BackwardEuler': return [Ts, 0]
        case 'Trapezoidal': return [Ts / 2, Ts / 2]
        default: throw new Error(`unknown formula: ${formula}`)
    }
}

/**
 * States: x = [integrator; derivative filter]. Both states are always present,
 * so the state vector keeps its layout when gains change.
 * @param {import('./pid.js').PID} C
 * @returns {SS}
 */
const fromPID = ({ Kp, Ki, Kd, Tf, Ts, IFormula, DFormula }) => {
    if (Ts === 0) {
        // Kp + Ki / s + Kd s / (Tf s + 1)
        //   integrator: xi' = e, Ki xi
        //   derivative: xd' = (e - xd) / Tf, Kd / Tf (e - xd)
        if (Kd !== 0 && !(Tf > 0)) {
            throw new Error('derivative term is improper: use Tf > 0')
        }
        const g = Kd === 0 ? 0 : Kd / Tf
        const pole = Kd === 0 ? 0 : -1 / Tf
        return {
            A: [[0, 0], [0, pole]],
            B: [[1], [Kd === 0 ? 0 : 1 / Tf]],
            C: [[Ki, -g]],
            D: [[Kp + g]],
            Ts,
        }
    }
    // integrator: Ki (b1 z + b0) / (z - 1) = Ki b1 + Ki (b1 + b0) / (z - 1)
    //   xi[k+1] = xi[k] + e[k], Ki (b1 + b0) xi + Ki b1 e
    const [ib1, ib0] = integratorCoefficients(IFormula, Ts)
    // derivative: Kd / (Tf + (b1 z + b0) / (z - 1)) = g (z - 1) / (z - p)
    //   with g = Kd / (Tf + b1), p = (Tf - b0) / (Tf + b1)
    //   = g + g (p - 1) / (z - p): xd[k+1] = p xd[k] + e[k], g (p - 1) xd + g e
    let g = 0
    let p = 0
    if (Kd !== 0) {
        const [db1, db0] = integratorCoefficients(DFormula, Ts)
        const a1 = Tf + db1
        if (a1 === 0) {
            throw new Error('derivative term is improper: use Tf > 0 or DFormula other than ForwardEuler')
        }
        g = Kd / a1
        p = (Tf - db0) / a1
    }
    return {
        A: [[1, 0], [0, p]],
        B: [[1], [1]],
        C: [[Ki * (ib1 + ib0), g * (p - 1)]],
        D: [[Kp + Ki * ib1 + g]],
        Ts,
    }
}

/**
 * Creates a state-space model like ss of matlab:
 *
 *     sys = ss(A, B, C, D)       continuous time
 *     sys = ss(A, B, C, D, Ts)   discrete time
 *     sys = ss(D)                static gain
 *     sys = ss(pidController)    conversion of a controller made by pid.js
 *     sys = ss(sys)              (a copy of) a state-space model
 * @param {number[][] | number | import('./pid.js').PID | SS} A
 * @param {number[][]} [B]
 * @param {number[][]} [C]
 * @param {number[][]} [D]
 * @param {number} [Ts]
 * @returns {SS}
 */
export default (A, B, C, D, Ts = 0) => {
    if (typeof A === 'number') {
        return { A: [], B: [], C: [[]], D: [[A]], Ts: 0 }
    }
    if (!Array.isArray(A)) {
        if ('Kp' in A) {
            return fromPID(A)
        }
        return { A: A.A.map(row => [...row]), B: A.B.map(row => [...row]), C: A.C.map(row => [...row]), D: A.D.map(row => [...row]), Ts: A.Ts }
    }
    if (B === undefined || C === undefined || D === undefined) {
        throw new Error('ss needs A, B, C and D')
    }
    const n = A.length
    if (A.some(row => row.length !== n) || B.length !== n || B.some(row => row.length !== 1)
        || C.length !== 1 || C[0].length !== n || D.length !== 1 || D[0].length !== 1) {
        throw new Error('only single-input single-output models are supported: A n x n, B n x 1, C 1 x n, D 1 x 1')
    }
    return { A, B, C, D, Ts }
}
