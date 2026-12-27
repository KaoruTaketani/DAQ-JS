import { ok, strictEqual } from 'assert'
import { test } from 'node:test'
import legend from './legend.js'

const lim = {
    xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
    yLim: [0, 1], yTick: [0, 1], yTickLabel: ['0', '1']
}
// the axes edges are x = 20, 180 and y = 20, 180 in pixels
const ax = { ...lim, viewBox: [0, 0, 200, 200], position: [0.1, 0.1, 0.8, 0.8] }
// every length in the legend is an integer with this font size
const fontSize = 10

test('line entry', () => {
    strictEqual(
        legend(ax, [{ label: 'abcd' }], { fontSize }),
        '<rect x="116" y="25" width="59" height="24" stroke="black" fill="white" />' +
        '<line x1="121" y1="37" x2="141" y2="37" stroke="black" />' +
        '<text x="146" y="37" dominant-baseline="central" font-size="10">abcd</text>'
    )
})

test('marker entry without line', () => {
    strictEqual(
        legend(ax, [{ label: 'abcd', marker: 'o', lineStyle: 'none', color: 'red' }], { fontSize, box: 'off' }),
        '<circle cx="131" cy="37" r="3.4" stroke="red" fill="none" />' +
        '<text x="146" y="37" dominant-baseline="central" font-size="10">abcd</text>'
    )
})

test('one row per entry, box fits the longest label', () => {
    strictEqual(
        legend(ax, [{ label: 'ab' }, { label: 'abcd', color: 'red' }], { fontSize }),
        '<rect x="116" y="25" width="59" height="38" stroke="black" fill="white" />' +
        '<line x1="121" y1="37" x2="141" y2="37" stroke="black" />' +
        '<text x="146" y="37" dominant-baseline="central" font-size="10">ab</text>' +
        '<line x1="121" y1="51" x2="141" y2="51" stroke="red" />' +
        '<text x="146" y="51" dominant-baseline="central" font-size="10">abcd</text>'
    )
})

test('location', () => {
    const entries = [{ label: 'abcd' }]

    ok(legend(ax, entries, { fontSize, location: 'northeast' }).startsWith('<rect x="116" y="25" '))
    ok(legend(ax, entries, { fontSize, location: 'northwest' }).startsWith('<rect x="25" y="25" '))
    ok(legend(ax, entries, { fontSize, location: 'southeast' }).startsWith('<rect x="116" y="151" '))
    ok(legend(ax, entries, { fontSize, location: 'southwest' }).startsWith('<rect x="25" y="151" '))
})

test('line styles', () => {
    ok(!legend(ax, [{ label: 'a', lineStyle: '-' }]).includes('stroke-dasharray'))
    ok(legend(ax, [{ label: 'a', lineStyle: '--' }]).includes('stroke-dasharray="10 5"'))
    ok(legend(ax, [{ label: 'a', lineStyle: ':' }]).includes('stroke-dasharray="2 3"'))
    ok(legend(ax, [{ label: 'a', lineStyle: '-.' }]).includes('stroke-dasharray="10 3 2 3"'))
})

test('label is escaped, but its width is that of the original text', () => {
    const svg = legend(ax, [{ label: '<&>&' }], { fontSize })

    ok(svg.includes('>&lt;&amp;&gt;&amp;</text>'))
    ok(svg.includes('width="59"')) // same as 'abcd'
})

test('defaults', () => {
    const entries = [{ label: 'abcd' }]

    strictEqual(
        legend(lim, entries),
        legend(
            { ...lim, viewBox: [0, 0, 560, 420], position: [0.13, 0.11, 0.775, 0.815] },
            entries,
            { location: 'northeast', box: 'on', fontSize: 14 }
        )
    )
})

test('no entries', () => {
    strictEqual(legend(ax, []), '')
})
