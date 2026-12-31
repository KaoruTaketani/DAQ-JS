/**
 * Exponential notation if it shortens a long label, so that it does not overlap the ylabel
 * @param {number} v
 * @returns {string}
 */
export default v => {
    const plain = v.toString()
    const exponential = v.toExponential()
    return plain.length > 6 && exponential.length < plain.length ? exponential : plain
}
