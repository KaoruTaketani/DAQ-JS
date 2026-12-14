import ss from './ss.js'
import expm from './expm.js'

/**
 * Converts a continuous-time model to discrete time like c2d of matlab:
 *
 *     sysd = c2d(sysc, Ts)             zero-order hold
 *     sysd = c2d(sysc, Ts, 'zoh')
 *
 * sysc may be a model made by ss.js, a continuous-time controller made by
 * pid.js, or a number (static gain). The states are those of sysc, as in matlab.
 * @param {import('./series.js').LTI} sysc
 * @param {number} Ts
 * @param {'zoh'} [method]
 * @returns {import('./ss.js').SS}
 */
export default (sysc, Ts, method = 'zoh') => {
    const sys = ss(sysc)
    if (sys.Ts !== 0) {
        throw new Error('c2d needs a continuous-time model, Ts = 0')
    }
    if (!(Ts > 0)) {
        throw new Error('c2d needs a sample time Ts > 0')
    }
    const n = sys.A.length
    if (n === 0) {
        return { ...ss(sys), Ts }
    }
    switch (method) {
        case 'zoh': {
            // expm([A B; 0 0] Ts) = [Ad Bd; 0 1]
            const M = [
                ...sys.A.map((row, i) => [...row, sys.B[i][0]].map(v => v * Ts)),
                new Array(n + 1).fill(0),
            ]
            const E = expm(M)
            return ss(
                E.slice(0, n).map(row => row.slice(0, n)),
                E.slice(0, n).map(row => [row[n]]),
                sys.C.map(row => [...row]),
                sys.D.map(row => [...row]),
                Ts)
        }
        default:
            throw new Error(`unknown method: ${method}`)
    }
}
