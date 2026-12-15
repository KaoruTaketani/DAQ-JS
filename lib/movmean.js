import sum from './sum.js'

/**
 * moving mean as matlab movmean with the default 'Endpoints', 'shrink':
 * near the ends the window is truncated and the mean is taken over the
 * elements that exist
 * @param {number[]} a
 * @param {number|number[]} k window length; if odd, centered on the element,
 *   if even, centered about the element and the previous one
 *   (k / 2 before, k / 2 - 1 after); or [kb, kf]: kb elements before and kf after
 * @returns {number[]}
 */
export default (
    a,
    k
) => {
    const [kb, kf] = Array.isArray(k) ? k : (k % 2 ? [(k - 1) / 2, (k - 1) / 2] : [k / 2, k / 2 - 1])

    return a.map((_, i) => {
        const w = a.slice(Math.max(0, i - kb), Math.min(a.length, i + kf + 1))

        return sum(w) / w.length
    })
}
