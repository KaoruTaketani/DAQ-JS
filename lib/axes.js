// import { ok } from 'assert'
/**
 * @param {import('./index.js').Axes} axes
 */
export default (
    axes
) => {
    const viewBox = axes.viewBox ?? [0, 0, 560, 420]
    const position = axes.position ?? [0.1300, 0.1100, 0.7750, 0.8150]

    const xMinInPixels = viewBox[2] * position[0],
        xMaxInPixels = xMinInPixels + viewBox[2] * position[2],
        xLabelInPixels = xMinInPixels - (axes.xTickLabelGapOffset ?? 5),
        yMinInPixels = viewBox[3] * (1 - position[1]),
        yMaxInPixels = yMinInPixels - viewBox[3] * position[3],
        yLabelInPixels = yMinInPixels + (axes.yTickLabelGapOffset ?? 15),
        xMinInData = axes.xLim[0],
        xMaxInData = axes.xLim[1],
        yMinInData = axes.yLim[0],
        yMaxInData = axes.yLim[1],
        tickLength = axes.tickLength ?? 0

    // ok(axes.xTick.length === axes.xTickLabel.length)
    // ok(axes.yTick.length === axes.yTickLabel.length)

    let polyline
    if (axes.yScale === 'log' && axes.xScale === 'log') {
        polyline = [
            `<polyline`,
            `data-x-lim="${axes.xLim.join(' ')}"`,
            `data-y-lim="${axes.yLim.join(' ')}"`,
            `data-position="${position.join(' ')}"`,
            `data-x-scale="log"`,
            `data-y-scale="log"`,
            `points="${xMinInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMinInPixels.toFixed()}"`,
            `stroke="black"`,
            `fill="none"`,
            `/>`,
        ].join(' ')
    } else if (axes.yScale === 'log') {
        polyline = [
            `<polyline`,
            `data-x-lim="${axes.xLim.join(' ')}"`,
            `data-y-lim="${axes.yLim.join(' ')}"`,
            `data-position="${position.join(' ')}"`,
            `data-y-scale="log"`,
            `points="${xMinInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMinInPixels.toFixed()}"`,
            `stroke="black"`,
            `fill="none"`,
            `/>`,
        ].join(' ')
    } else if (axes.xScale === 'log') {
        polyline = [
            `<polyline`,
            `data-x-lim="${axes.xLim.join(' ')}"`,
            `data-y-lim="${axes.yLim.join(' ')}"`,
            `data-position="${position.join(' ')}"`,
            `data-x-scale="log"`,
            `points="${xMinInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMinInPixels.toFixed()}"`,
            `stroke="black"`,
            `fill="none"`,
            `/>`,
        ].join(' ')
    } else {
        if (axes.yDir === 'reverse') {
            polyline = [
                `<polyline`,
                `data-x-lim="${axes.xLim.join(' ')}"`,
                `data-y-lim="${axes.yLim.join(' ')}"`,
                `data-position="${position.join(' ')}"`,
                `data-y-dir="reverse"`,
                `points="${xMinInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMinInPixels.toFixed()}"`,
                `stroke="black"`,
                `fill="none"`,
                `/>`,
            ].join(' ')
        } else {
            polyline = [
                `<polyline`,
                `data-x-lim="${axes.xLim.join(' ')}"`,
                `data-y-lim="${axes.yLim.join(' ')}"`,
                `data-position="${position.join(' ')}"`,
                `points="${xMinInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMinInPixels.toFixed()}"`,
                `stroke="black"`,
                `fill="none"`,
                `/>`,
            ].join(' ')
        }
    }

    const xTexts = axes.xTick.map((x, i) => {
        const r = axes.xScale === 'log'
            ? (Math.log10(x) - Math.log10(xMinInData)) / (Math.log10(xMaxInData) - Math.log10(xMinInData))
            : (x - xMinInData) / (xMaxInData - xMinInData)
        const xTickInPixels = xMinInPixels + r * (xMaxInPixels - xMinInPixels)
        return [`<text`,
            `x="${xTickInPixels.toFixed()}"`,
            `y="${yLabelInPixels.toFixed()}"`,
            `text-anchor="middle"`,
            `dominant-baseline="central"`,
            `font-size="12"`,
            `>${axes.xTickLabel[i]}</text>`
        ].join(' ') + (tickLength
            ? `<line x1="${xTickInPixels.toFixed()}" y1="${yMinInPixels.toFixed()}" x2="${xTickInPixels.toFixed()}" y2="${(yMinInPixels - tickLength).toFixed()}" stroke="black" />`
            : '')
    }).join(''),
        yTexts = axes.yTick.map((y, i) => {
            const r = axes.yScale === 'log'
                ? (Math.log10(y) - Math.log10(yMinInData)) / (Math.log10(yMaxInData) - Math.log10(yMinInData))
                : (y - yMinInData) / (yMaxInData - yMinInData)
            const yTickInPixels = yMinInPixels
                + (axes.yDir === 'reverse' ? 1 - r : r) * (yMaxInPixels - yMinInPixels)

            return [`<text`,
                `x="${xLabelInPixels.toFixed()}"`,
                `y="${yTickInPixels.toFixed()}"`,
                `text-anchor="end"`,
                `dominant-baseline="central"`,
                `font-size="12"`,
                `>${axes.yTickLabel[i]}</text>`
            ].join(' ') + (tickLength
                ? `<line x1="${xMinInPixels.toFixed()}" y1="${yTickInPixels.toFixed()}" x2="${(xMinInPixels + tickLength).toFixed()}" y2="${yTickInPixels.toFixed()}" stroke="black" />`
                : '')
        }).join('')

    return [
        polyline,
        `<clipPath id="axes">`,
        `. <polyline points="${xMinInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMinInPixels.toFixed()} ${xMaxInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMaxInPixels.toFixed()} ${xMinInPixels.toFixed()},${yMinInPixels.toFixed()}" />`,
        `</clipPath>`,
        xTexts,
        yTexts
    ].join('')
}