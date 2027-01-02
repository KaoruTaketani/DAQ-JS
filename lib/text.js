/**
 * MATLAB-like text: txt at the point (x, y).
 *
 *      text(ax, 1.5, 200, 'peak')
 *      text(ax, 0.5, 0.5, 'no data', { units: 'normalized', horizontalAlignment: 'center', color: 'red' })
 *
 * https://jp.mathworks.com/help/matlab/ref/text.html
 *
 * @param {import('./index.js').Axes} axes
 * @param {number} x
 * @param {number} y
 * @param {string} txt
 * @param {import('./index.js').TextOptions} [opts]
 * @returns {string}
 */
export default (
    axes,
    x,
    y,
    txt,
    opts
) => {
    const viewBox = axes.viewBox ?? [0, 0, 560, 420]
    const position = axes.position ?? [0.1300, 0.1100, 0.7750, 0.8150]
    const color = opts?.color ?? 'black'
    const fontSize = opts?.fontSize ?? 14

    const xMinInPixels = viewBox[2] * position[0],
        xMaxInPixels = xMinInPixels + viewBox[2] * position[2],
        yMinInPixels = viewBox[3] * (1 - position[1]),
        yMaxInPixels = yMinInPixels - viewBox[3] * position[3]

    let rx = x
    let ry = y
    // normalized: (0, 0) is the lower left corner of the axes and (1, 1) the upper right one
    if (opts?.units !== 'normalized') {
        rx = ratio(x, axes.xLim, axes.xScale)
        ry = ratio(y, axes.yLim, axes.yScale)
        if (axes.yDir === 'reverse') ry = 1 - ry
    }
    // e.g. a non-positive value on a log scale
    if (!Number.isFinite(rx) || !Number.isFinite(ry)) return ''

    const xInPixels = xMinInPixels + rx * (xMaxInPixels - xMinInPixels)
    const yInPixels = yMinInPixels + ry * (yMaxInPixels - yMinInPixels)

    const textAnchor = { left: 'start', center: 'middle', right: 'end' }[opts?.horizontalAlignment ?? 'left']
    const dominantBaseline = { top: 'text-before-edge', middle: 'central', bottom: 'text-after-edge' }[opts?.verticalAlignment ?? 'middle']

    return `<text x="${xInPixels.toFixed()}" y="${yInPixels.toFixed()}" text-anchor="${textAnchor}" dominant-baseline="${dominantBaseline}" font-size="${fontSize}" fill="${color}">${escape(txt)}</text>`
}

/**
 * @param {number} value
 * @param {number[]} lim
 * @param {string} [scale]
 * @returns {number} 0 at lim[0], 1 at lim[1]
 */
const ratio = (value, lim, scale) => scale === 'log'
    ? (Math.log10(value) - Math.log10(lim[0])) / (Math.log10(lim[1]) - Math.log10(lim[0]))
    : (value - lim[0]) / (lim[1] - lim[0])

/**
 * @param {string} text
 * @returns {string}
 */
const escape = text => text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
