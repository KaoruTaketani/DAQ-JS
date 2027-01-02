import { ok, strictEqual } from 'assert'
import { test } from 'node:test'
import text from './text.js'

const lim = {
    xLim: [0, 10], xTick: [0, 10], xTickLabel: ['0', '10'],
    yLim: [0, 10], yTick: [0, 10], yTickLabel: ['0', '10']
}
// the axes edges are x = 20, 180 and y = 20, 180 in pixels
const ax = { ...lim, viewBox: [0, 0, 200, 200], position: [0.1, 0.1, 0.8, 0.8] }

test('data units and defaults', () => {
    strictEqual(
        text(ax, 2.5, 2.5, 'abc'),
        '<text x="60" y="140" text-anchor="start" dominant-baseline="central" font-size="14" fill="black">abc</text>'
    )
    strictEqual(
        text(lim, 1, 2, 'abc'),
        text({ ...lim, viewBox: [0, 0, 560, 420], position: [0.13, 0.11, 0.775, 0.815] }, 1, 2, 'abc')
    )
})

test('normalized units ignore limits, scale and direction', () => {
    const opts = { units: /** @type {const} */ ('normalized') }

    ok(text(ax, 0.25, 0.25, 'a', opts).startsWith('<text x="60" y="140" '))
    ok(text({ ...ax, xLim: [-1, 1], xScale: 'log', yDir: 'reverse' }, 0.25, 0.25, 'a', opts).startsWith('<text x="60" y="140" '))
})

test('log scale', () => {
    const log = { ...ax, xLim: [1, 100], yLim: [1, 100], xScale: 'log', yScale: 'log' }

    ok(text(log, 10, 10, 'a').startsWith('<text x="100" y="100" '))
    strictEqual(text(log, 0, 10, 'a'), '')
    strictEqual(text(log, 10, -1, 'a'), '')
})

test('reversed y', () => {
    ok(text({ ...ax, yDir: 'reverse' }, 2.5, 2.5, 'a').startsWith('<text x="60" y="60" '))
})

test('options', () => {
    strictEqual(
        text(ax, 5, 5, 'a', { color: 'red', fontSize: 20, horizontalAlignment: 'center', verticalAlignment: 'top' }),
        '<text x="100" y="100" text-anchor="middle" dominant-baseline="text-before-edge" font-size="20" fill="red">a</text>'
    )
    ok(text(ax, 5, 5, 'a', { horizontalAlignment: 'right', verticalAlignment: 'bottom' })
        .includes('text-anchor="end" dominant-baseline="text-after-edge"'))
})

test('text is escaped', () => {
    ok(text(ax, 5, 5, '<&>').includes('>&lt;&amp;&gt;</text>'))
})
