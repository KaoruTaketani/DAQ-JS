/**
 * At least 3 multiples of the largest step of the form 1, 2 or 5 x 10^n
 * @param {number[]} lim
 * @returns {number[]}
 */
const linearTicks = ([min, max]) => {
    if (!(min < max) || !isFinite(max - min)) return []
    for (let n = Math.ceil(Math.log10(max - min)); ; n--) {
        for (const m of [5, 2, 1]) {
            const step = parseFloat(`${m}e${n}`)
            const first = Math.ceil(min / step)
            const last = Math.floor(max / step)
            if (last - first + 1 >= 3) {
                // toPrecision removes noise such as 0.30000000000000004
                return Array.from({ length: last - first + 1 },
                    (_, i) => parseFloat(((first + i) * step).toPrecision(12)))
            }
        }
    }
}

/**
 * Powers of 10, or 1, 2, 5 x 10^n when the limits contain less than 3 powers of 10
 * @param {number[]} lim
 * @returns {number[]}
 */
const logTicks = ([min, max]) => {
    if (!(min > 0 && min < max) || !isFinite(max)) return []
    const n0 = Math.floor(Math.log10(min))
    const n1 = Math.ceil(Math.log10(max))
    const inside = (/** @type {number} */ v) => v >= min && v <= max
    const exponents = Array.from({ length: n1 - n0 + 1 }, (_, i) => n0 + i)

    const decades = exponents.filter(n => inside(parseFloat(`1e${n}`)))
    if (decades.length >= 3) {
        return linearTicks([decades[0], decades[decades.length - 1]])
            .map(n => parseFloat(`1e${n}`))
    }
    const ticks = exponents
        .flatMap(n => [1, 2, 5].map(m => parseFloat(`${m}e${n}`)))
        .filter(inside)
    return ticks.length >= 3 ? ticks : linearTicks([min, max])
}

/**
 * @param {number[]} lim
 * @param {string} [scale]
 * @returns {number[]} at least 3 round values inside lim, empty if lim is invalid
 */
export default (lim, scale) => scale === 'log' ? logTicks(lim) : linearTicks(lim)
