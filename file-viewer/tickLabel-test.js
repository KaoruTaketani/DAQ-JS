import { deepStrictEqual } from 'assert'
import { test } from 'node:test'
import tickLabel from './tickLabel.js'

test('tickLabel', () => {
    deepStrictEqual(
        [0, 0.05, 1e-4, 1e-6, -20, 1000.25, 2e6].map(tickLabel),
        ['0', '0.05', '0.0001', '1e-6', '-20', '1000.25', '2e+6']
    )
})
