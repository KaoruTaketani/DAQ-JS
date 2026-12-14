import ss from './ss.js'
import { commonTs } from './series.js'

/**
 * Closes a feedback loop like feedback of matlab:
 *
 *     sys = feedback(sys1, sys2)         negative feedback
 *     sys = feedback(sys1, sys2, +1)     positive feedback
 *
 *     r -->(+)--> sys1 --+--> y
 *           ^ sign       |
 *           +--- sys2 <--+
 *
 * The states are x = [x1; x2]. sys1 and sys2 may be models made by ss.js,
 * controllers made by pid.js, or numbers (static gains); the usual unity
 * feedback loop of a controller C and a plant G is feedback(series(C, G), 1).
 * @param {import('./series.js').LTI} sys1
 * @param {import('./series.js').LTI} sys2
 * @param {number} [sign] -1 (default) or +1
 * @returns {import('./ss.js').SS}
 */
export default (sys1, sys2, sign = -1) => {
    const s1 = ss(sys1), s2 = ss(sys2)
    const C1 = s1.C[0], C2 = s2.C[0], D1 = s1.D[0][0], D2 = s2.D[0][0]
    // u1 = r + sign (C2 x2 + D2 y), y = C1 x1 + D1 u1
    //   => y = (C1 x1 + sign D1 C2 x2 + D1 r) / E with E = 1 - sign D1 D2
    const E = 1 - sign * D1 * D2
    if (E === 0) {
        throw new Error('feedback loop is algebraic and singular: 1 - sign D1 D2 = 0')
    }
    // y = Cy x + Dy r
    const Cy = [...C1.map(c => c / E), ...C2.map(c => sign * D1 * c / E)]
    const Dy = D1 / E
    // u1 = r + sign C2 x2 + sign D2 y = Cu x + Du r
    const Cu = Cy.map((c, j) => sign * D2 * c + (j >= C1.length ? sign * C2[j - C1.length] : 0))
    const Du = 1 + sign * D2 * Dy
    // x1' = A1 x1 + B1 u1, x2' = A2 x2 + B2 y
    const n1 = s1.A.length, n2 = s2.A.length
    const A = [
        ...s1.A.map((row, i) => [...row, ...new Array(n2).fill(0)].map((a, j) => a + s1.B[i][0] * Cu[j])),
        ...s2.A.map((row, i) => [...new Array(n1).fill(0), ...row].map((a, j) => a + s2.B[i][0] * Cy[j])),
    ]
    const B = [...s1.B.map(row => [row[0] * Du]), ...s2.B.map(row => [row[0] * Dy])]
    return ss(A, B, [Cy], [[Dy]], commonTs(s1, s2))
}
