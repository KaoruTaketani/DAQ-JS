import { strictEqual } from 'assert'
import { test } from 'node:test'
import stairs from './stairs.js'

test('default', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [0, 1], yTick: [0, 1], yTickLabel: ['0', '1']
    }
    strictEqual(
        stairs(ax, [0], new Uint32Array([])),
        '<polyline points="" stroke="black" fill="none" clip-path="url(#axes)" />'
    )
})

test('2 bins using', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [0, 4], yTick: [0, 4], yTickLabel: ['0', '4']
    }
    strictEqual(
        stairs(ax, [0, 0.5, 1], new Uint32Array([2, 4])),
        '<polyline points="73,203 290,203 290,32 507,32" stroke="black" fill="none" clip-path="url(#axes)" />'
    )
})

test('2 bins with overflow', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [0, 1], yTick: [0, 1], yTickLabel: ['0', '1']
    }
    strictEqual(
        stairs(ax, [0, 0.5, 1], new Uint32Array([2, 4])),
        '<polyline points="73,-311 290,-311 290,-995 507,-995" stroke="black" fill="none" clip-path="url(#axes)" />'
    )
})

test('2 bins logscale', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [0.1, 4], yTick: [0.1, 4], yTickLabel: ['0.1', '4'],
        yScale: 'log'
    }
    strictEqual(
        stairs(ax, [0, 0.5, 1], new Uint32Array([2, 4])),
        '<polyline points="73,96 290,96 290,32 507,32" stroke="black" fill="none" clip-path="url(#axes)" />'
    )
})

test('2 bins logscale with zero binCount', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [0.1, 4], yTick: [0.1, 4], yTickLabel: ['0.1', '4'],
        yScale: 'log'
    }
    strictEqual(
        stairs(ax, [0, 0.5, 1], new Uint32Array([2, 0])),
        '<polyline points="73,96 290,96 290,374 507,374" stroke="black" fill="none" clip-path="url(#axes)" />'
    )
})

test('2 bins with horizontal overflow', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [0, 4], yTick: [0, 4], yTickLabel: ['0', '4']
    }
    strictEqual(
        stairs(ax, [-1, 0, 1], new Uint32Array([2, 4])),
        '<polyline points="73,32 507,32" stroke="black" fill="none" clip-path="url(#axes)" />'
    )
})

test('y lim not positive with y scale is log', () => {
    const ax = {
        xLim: [0, 1], xTick: [0, 1], xTickLabel: ['0', '1'],
        yLim: [0, 4], yTick: [0, 4], yTickLabel: ['0', '4'],
        yScale: 'log'
    }
    strictEqual(
        stairs(ax, [-1, 0, 1], new Uint32Array([2, 4])),
        '<text x="290" y="203" text-anchor="middle" dominant-baseline="central" font-size="30" fill="red">y min must be positive</text>'
    )
})

