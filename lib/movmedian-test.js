import { test } from 'node:test'
import isapprox from './isapprox.js'
import movmedian from './movmedian.js'

/**
 * @param {number[]} actual
 * @param {number[]} expected
 */
const isapproxArray = (actual, expected) => {
    isapprox(actual.length, expected.length)
    actual.forEach((a, i) => isapprox(a, expected[i]))
}

const A = [4, 8, 6, -1, -2, -3, -1, 3, 4, 5]

test('centered moving median of vector in movmedian of matlab', () => {
    isapproxArray(movmedian(A, 3), [6, 6, 6, -1, -2, -2, -1, 3, 4, 4.5])
})

test('trailing moving median of vector in movmedian of matlab', () => {
    isapproxArray(movmedian(A, [2, 0]), [4, 6, 6, 6, -1, -2, -2, -1, 3, 4])
})

test('even window length is centered about the element and the previous one', () => {
    isapproxArray(movmedian([1, 2, 3, 4, 5], 4), [1.5, 2, 2.5, 3.5, 4])
})

test('single-element spike is removed', () => {
    isapproxArray(movmedian([1, 1, 1, 100, 1, 1, 1], 3), [1, 1, 1, 1, 1, 1, 1])
})
