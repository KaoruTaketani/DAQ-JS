/**
 * @param {number[]} values
 * @returns {{ min: number, median: number, mean: number, stdev: number, max: number }}
 */
export default values => {
    const sorted = [...values].sort((a, b) => a - b),
        n = sorted.length,
        mean = sorted.reduce((p, c) => p + c, 0) / n,
        median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2,
        stdev = n > 1 ? Math.sqrt(sorted.reduce((p, c) => p + (c - mean) ** 2, 0) / (n - 1)) : 0
    return { min: sorted[0], median, mean, stdev, max: sorted[n - 1] }
}
