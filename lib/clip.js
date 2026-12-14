/**
 * Clips values to a range like clip of matlab:
 *
 *     B = clip(A, lower, upper)
 *
 * Values below lower become lower, values above upper become upper, and NaN
 * stays NaN. A may be a number or an array of numbers (clipped element-wise).
 * @overload
 * @param {number} A
 * @param {number} lower
 * @param {number} upper
 * @returns {number}
 */
/**
 * @overload
 * @param {number[]} A
 * @param {number} lower
 * @param {number} upper
 * @returns {number[]}
 */
/**
 * @param {number | number[]} A
 * @param {number} lower
 * @param {number} upper
 * @returns {number | number[]}
 */
export default function clip(A, lower, upper) {
    if (Array.isArray(A)) {
        return A.map(a => Math.min(upper, Math.max(lower, a)))
    }
    return Math.min(upper, Math.max(lower, A))
}
