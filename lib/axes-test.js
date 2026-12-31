import { deepStrictEqual, strictEqual } from 'assert'
import { test } from 'node:test'
import axes from './axes.js'

test('default', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [0, 1], yTick: [0, 1], yTickLabel: ['0', '1']
    }
    strictEqual(
        axes(ax),
        [
            [
                '<polyline',
                'data-x-lim="0 1"',
                'data-y-lim="0 1"',
                'data-position="0.13 0.11 0.775 0.815"',
                'points="73,374 507,374 507,32 73,32 73,374"',
                'stroke="black"',
                'fill="none"',
                '/>'
            ].join(' '),
            '<clipPath id="axes">',
            '. <polyline points="73,374 507,374 507,32 73,32 73,374" />',
            '</clipPath>',
            '<text x="73" y="389" text-anchor="middle" dominant-baseline="central" font-size="12" >0</text>',
            '<text x="507" y="389" text-anchor="middle" dominant-baseline="central" font-size="12" >1</text>',
            '<text x="68" y="374" text-anchor="end" dominant-baseline="central" font-size="12" >0</text>',
            '<text x="68" y="32" text-anchor="end" dominant-baseline="central" font-size="12" >1</text>'
        ].join('')
    )
})

test('y scale is log', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [1e-5, 1], yTick: [1e-5, 1], yTickLabel: ['1e-5', '1'],
        yScale: 'log'
    }
    strictEqual(
        axes(ax),
        [
            [
                '<polyline',
                'data-x-lim="0 1"',
                'data-y-lim="0.00001 1"',
                'data-position="0.13 0.11 0.775 0.815"',
                'data-y-scale="log"',
                'points="73,374 507,374 507,32 73,32 73,374"',
                'stroke="black"',
                'fill="none"',
                '/>'
            ].join(' '),
            '<clipPath id="axes">',
            '. <polyline points="73,374 507,374 507,32 73,32 73,374" />',
            '</clipPath>',
            '<text x="73" y="389" text-anchor="middle" dominant-baseline="central" font-size="12" >0</text>',
            '<text x="507" y="389" text-anchor="middle" dominant-baseline="central" font-size="12" >1</text>',
            '<text x="68" y="374" text-anchor="end" dominant-baseline="central" font-size="12" >1e-5</text>',
            '<text x="68" y="32" text-anchor="end" dominant-baseline="central" font-size="12" >1</text>'
        ].join('')
    )
})

test('y scale is log and not all ticks are on the limit', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [1e-5, 1], yTick: [1e-5, 1e-3, 1], yTickLabel: ['1e-5', '1e-3', '1'],
        yScale: 'log'
    }
    strictEqual(
        axes(ax),
        [
            [
                '<polyline',
                'data-x-lim="0 1"',
                'data-y-lim="0.00001 1"',
                'data-position="0.13 0.11 0.775 0.815"',
                'data-y-scale="log"',
                'points="73,374 507,374 507,32 73,32 73,374"',
                'stroke="black"',
                'fill="none"',
                '/>'
            ].join(' '),
            '<clipPath id="axes">',
            '. <polyline points="73,374 507,374 507,32 73,32 73,374" />',
            '</clipPath>',
            '<text x="73" y="389" text-anchor="middle" dominant-baseline="central" font-size="12" >0</text>',
            '<text x="507" y="389" text-anchor="middle" dominant-baseline="central" font-size="12" >1</text>',
            '<text x="68" y="374" text-anchor="end" dominant-baseline="central" font-size="12" >1e-5</text>',
            '<text x="68" y="237" text-anchor="end" dominant-baseline="central" font-size="12" >1e-3</text>',
            '<text x="68" y="32" text-anchor="end" dominant-baseline="central" font-size="12" >1</text>'
        ].join('')
    )
})

test('y dir is reverse', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [0, 1], yTick: [0, 1], yTickLabel: ['0', '1'],
        yDir: 'reverse'
    }
    strictEqual(
        axes(ax),
        [
            [
                '<polyline',
                'data-x-lim="0 1"',
                'data-y-lim="0 1"',
                'data-position="0.13 0.11 0.775 0.815"',
                'data-y-dir="reverse"',
                'points="73,374 507,374 507,32 73,32 73,374"',
                'stroke="black"',
                'fill="none"',
                '/>'
            ].join(' '),
            '<clipPath id="axes">',
            '. <polyline points="73,374 507,374 507,32 73,32 73,374" />',
            '</clipPath>',
            '<text x="73" y="389" text-anchor="middle" dominant-baseline="central" font-size="12" >0</text>',
            '<text x="507" y="389" text-anchor="middle" dominant-baseline="central" font-size="12" >1</text>',
            '<text x="68" y="32" text-anchor="end" dominant-baseline="central" font-size="12" >0</text>',
            '<text x="68" y="374" text-anchor="end" dominant-baseline="central" font-size="12" >1</text>'
        ].join('')
    )
})

test('tick marks are drawn only when tickLength is given', () => {
    const ax = {
        xLim: [0, 1], xTick: [0.5], xTickLabel: ['0.5'],
        yLim: [1e-2, 1], yTick: [1e-1], yTickLabel: ['0.1'],
        yScale: 'log'
    }
    strictEqual(axes(ax).includes('<line'), false)
    deepStrictEqual(
        axes({ ...ax, tickLength: 6 }).match(/<line.*?\/>/g),
        [
            '<line x1="290" y1="374" x2="290" y2="368" stroke="black" />',
            '<line x1="73" y1="203" x2="79" y2="203" stroke="black" />'
        ]
    )
})
