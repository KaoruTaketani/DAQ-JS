import mtimes from './mtimes.js'

/**
 * Matrix exponential like expm of matlab, by scaling and squaring of the Taylor
 * series: e^A = (e^(A / 2^s))^(2^s) with the norm of A / 2^s at most 1/2.
 * @param {number[][]} A square matrix
 * @returns {number[][]}
 */
export default A => {
    const n = A.length
    if (A.some(row => row.length !== n)) {
        throw new Error('expm needs a square matrix')
    }
    if (n === 0) {
        return []
    }
    const norm = Math.max(...A.map(row => row.reduce((sum, a) => sum + Math.abs(a), 0)))
    const s = norm > 0.5 ? Math.ceil(Math.log2(norm / 0.5)) : 0
    const scaled = A.map(row => row.map(a => a / 2 ** s))

    /** @type {number[][]} */
    let E = scaled.map((row, i) => row.map((_, j) => i === j ? 1 : 0))
    let term = E
    for (let k = 1; k <= 30; ++k) {
        term = mtimes(term, scaled).map(row => row.map(t => t / k))
        E = E.map((row, i) => row.map((e, j) => e + term[i][j]))
        if (term.every(row => row.every(t => Math.abs(t) <= Number.EPSILON * 1e-3))) {
            break
        }
    }
    for (let i = 0; i < s; ++i) {
        E = mtimes(E, E)
    }
    return E
}
