/**
 * MATLAB-like legend: one row per entry, an icon (line sample and/or marker) followed by the label,
 * placed inside a corner of the axes.
 *
 * Unlike MATLAB, plotted objects are SVG strings without handles,
 * so each entry describes the style of the object it stands for:
 *
 *      legend(ax, [
 *          { label: 'reflectivity', marker: 'o', lineStyle: 'none' },
 *          { label: 'reflectivityFit', color: 'red' }
 *      ], { location: 'northeast' })
 *
 * https://jp.mathworks.com/help/matlab/ref/legend.html
 *
 * @param {import('./index.js').Axes} axes
 * @param {import('./index.js').LegendEntry[]} entries
 * @param {import('./index.js').LegendOptions} [opts]
 * @returns {string}
 */
export default (
    axes,
    entries,
    opts
) => {
    if (entries.length === 0) return ''

    const viewBox = axes.viewBox ?? [0, 0, 560, 420]
    const position = axes.position ?? [0.1300, 0.1100, 0.7750, 0.8150]
    const location = opts?.location ?? 'northeast'
    const box = opts?.box ?? 'on'
    const fontSize = opts?.fontSize ?? 14

    const xMinInPixels = viewBox[2] * position[0],
        xMaxInPixels = xMinInPixels + viewBox[2] * position[2],
        yMinInPixels = viewBox[3] * (1 - position[1]),
        yMaxInPixels = yMinInPixels - viewBox[3] * position[3]

    // text cannot be measured in a string, so its width is estimated from the number of characters
    const charWidth = 0.6 * fontSize,
        rowHeight = 1.4 * fontSize,
        padding = 0.5 * fontSize,
        iconWidth = 2 * fontSize,
        gap = 0.5 * fontSize,
        offset = 0.5 * fontSize, // between the legend and the axes edges
        labelWidth = Math.max(...entries.map(entry => entry.label.length)) * charWidth,
        width = padding + iconWidth + gap + labelWidth + padding,
        height = padding + entries.length * rowHeight + padding

    const left = location.endsWith('west')
        ? xMinInPixels + offset
        : xMaxInPixels - offset - width
    // note that yMaxInPixels is the top edge in pixels
    const top = location.startsWith('south')
        ? yMinInPixels - offset - height
        : yMaxInPixels + offset

    /** @type {Object<string, string>} */
    const dashArrays = { '--': '10 5', ':': '2 3', '-.': '10 3 2 3' }

    const rows = entries.map((entry, i) => {
        const color = entry.color ?? 'black'
        const lineStyle = entry.lineStyle ?? '-'
        const yCenter = top + padding + (i + 0.5) * rowHeight
        const x0 = left + padding
        const x1 = x0 + iconWidth
        return [
            lineStyle === 'none'
                ? ''
                : `<line x1="${x0.toFixed()}" y1="${yCenter.toFixed()}" x2="${x1.toFixed()}" y2="${yCenter.toFixed()}" stroke="${color}"${dashArrays[lineStyle] ? ` stroke-dasharray="${dashArrays[lineStyle]}"` : ''} />`,
            entry.marker === 'o'
                ? `<circle cx="${(0.5 * (x0 + x1)).toFixed()}" cy="${yCenter.toFixed()}" r="3.4" stroke="${color}" fill="none" />`
                : '',
            `<text x="${(x1 + gap).toFixed()}" y="${yCenter.toFixed()}" dominant-baseline="central" font-size="${fontSize}">${escape(entry.label)}</text>`
        ].join('')
    })

    return [
        box === 'off'
            ? ''
            : `<rect x="${left.toFixed()}" y="${top.toFixed()}" width="${width.toFixed()}" height="${height.toFixed()}" stroke="black" fill="white" />`,
        ...rows
    ].join('')
}

/**
 * @param {string} text
 * @returns {string}
 */
const escape = text => text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
