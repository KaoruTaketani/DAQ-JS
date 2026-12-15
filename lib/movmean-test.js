import { test } from 'node:test'
import isapprox from './isapprox.js'
import movmean from './movmean.js'

/**
 * @param {number[]} actual
 * @param {number[]} expected
 */
const isapproxArray = (actual, expected) => {
    isapprox(actual.length, expected.length)
    actual.forEach((a, i) => isapprox(a, expected[i]))
}

const A = [4, 8, 6, -1, -2, -3, -1, 3, 4, 5]

test('centered moving average of vector in movmean of matlab', () => {
    isapproxArray(movmean(A, 3), [6.0000, 6.0000, 13 / 3, 1.0000, -2.0000, -2.0000, -1 / 3, 2.0000, 4.0000, 4.5000])
})

test('trailing moving average of vector in movmean of matlab', () => {
    isapproxArray(movmean(A, [2, 0]), [4.0000, 6.0000, 6.0000, 13 / 3, 1.0000, -2.0000, -2.0000, -1 / 3, 2.0000, 4.0000])
})

test('even window length is centered about the element and the previous one', () => {
    isapproxArray(movmean([1, 2, 3, 4, 5], 4), [1.5, 2, 2.5, 3.5, 4])
})

test('window longer than the array', () => {
    isapproxArray(movmean([1, 2, 3], 9), [2, 2, 2])
})
