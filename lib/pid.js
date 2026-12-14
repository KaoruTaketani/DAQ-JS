/**
 * @typedef {'ForwardEuler' | 'BackwardEuler' | 'Trapezoidal'} DiscretizationFormula
 */

/**
 * @typedef {Object} PIDOptions
 * @property {DiscretizationFormula} [IFormula] default 'ForwardEuler', as in matlab
 * @property {DiscretizationFormula} [DFormula] default 'ForwardEuler', as in matlab
 */

/**
 * PID controller in parallel form, as created by pid of matlab:
 *
 *     C = Kp + Ki * IF(z) + Kd / (Tf + DF(z))
 *
 * where IF(z) and DF(z) approximate 1/s by IFormula and DFormula. It only
 * describes the controller; convert it with ss.js to simulate it.
 * @typedef {Object} PID
 * @property {number} Kp
 * @property {number} Ki
 * @property {number} Kd
 * @property {number} Tf
 * @property {number} Ts sample time, 0 means continuous time
 * @property {DiscretizationFormula} IFormula
 * @property {DiscretizationFormula} DFormula
 */

/**
 * Creates a PID controller like pid of matlab:
 *
 *     C = pid(Kp)
 *     C = pid(Kp, Ki)
 *     C = pid(Kp, Ki, Kd)
 *     C = pid(Kp, Ki, Kd, Tf)
 *     C = pid(Kp, Ki, Kd, Tf, Ts)
 *     C = pid(Kp, Ki, Kd, Tf, Ts, { IFormula: 'Trapezoidal', DFormula: 'BackwardEuler' })
 *
 * Ts = 0 (default) means continuous time, as in matlab.
 * @param {number} Kp
 * @param {number} [Ki]
 * @param {number} [Kd]
 * @param {number} [Tf]
 * @param {number} [Ts]
 * @param {PIDOptions} [options]
 * @returns {PID}
 */
export default (Kp, Ki = 0, Kd = 0, Tf = 0, Ts = 0, options = {}) => ({
    Kp,
    Ki,
    Kd,
    Tf,
    Ts,
    IFormula: options.IFormula ?? 'ForwardEuler',
    DFormula: options.DFormula ?? 'ForwardEuler',
})
