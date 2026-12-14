import { test } from 'node:test'
import { deepStrictEqual } from 'assert'
import pid from './pid.js'

test('default arguments as in matlab', () => {
    deepStrictEqual(pid(2), {
        Kp: 2, Ki: 0, Kd: 0, Tf: 0, Ts: 0,
        IFormula: 'ForwardEuler', DFormula: 'ForwardEuler',
    })
})

test('all arguments', () => {
    deepStrictEqual(pid(1, 2, 3, 4, 0.5, { IFormula: 'Trapezoidal', DFormula: 'BackwardEuler' }), {
        Kp: 1, Ki: 2, Kd: 3, Tf: 4, Ts: 0.5,
        IFormula: 'Trapezoidal', DFormula: 'BackwardEuler',
    })
})
