/**
 * @param {number} n
 * @returns {number[]}
 */
export default (
    n
) => {
    // made from integer indices, so that rounding does not change the length
    return new Array(n).fill(0).map((_, i) => 2 * i / n)
}
