import axes from '../lib/axes.js'
import xlabel from '../lib/xlabel.js'
import ylabel from '../lib/ylabel.js'
import deg2rad from '../lib/deg2rad.js'
import line from '../lib/line.js'
import xline from '../lib/xline.js'
import linspace from '../lib/linspace.js'

export default class {
    /**
     * @param {import('./QLimVariables.js').default} variables 
     */
    constructor(variables) {
        /** @type {string} */
        this._tofMaxInMilliseconds
        variables.tofMaxInMilliseconds.addListener(arg => {
            this._tofMaxInMilliseconds = arg
            this._operation()
        })
        /** @type {string} */
        this._tofMinInMilliseconds
        variables.tofMinInMilliseconds.addListener(arg => {
            this._tofMinInMilliseconds = arg
            this._operation()
        })
        /** @type {string} */
        this._cameraLengthInMeters
        variables.cameraLengthInMeters.addListener(arg => {
            this._cameraLengthInMeters = arg
            this._operation()
        })
        /** @type {string} */
        this._moderatorToSampleDistanceInMeters
        variables.moderatorToSampleDistanceInMeters.addListener(arg => {
            this._moderatorToSampleDistanceInMeters = arg
            this._operation()
        })
        /** @type {string} */
        this._incidentAngleInDegrees
        variables.incidentAngleInDegrees.addListener(arg => {
            this._incidentAngleInDegrees = arg
            this._operation()
        })
        /** @type {string} */
        this._qmaxInReciprocalAngstroms
        variables.qmaxInReciprocalAngstroms.addListener(arg => {
            this._qmaxInReciprocalAngstroms = arg
            this._operation()
        })
        /** @type {string} */
        this._qminInReciprocalAngstroms
        variables.qminInReciprocalAngstroms.addListener(arg => {
            this._qminInReciprocalAngstroms = arg
            this._operation()
        })
        /** @type {string} */
        this._filmScatteringLengthDensityInSquaredReciprocalAngstroms
        variables.filmScatteringLengthDensityInSquaredReciprocalAngstroms.addListener(arg => {
            this._filmScatteringLengthDensityInSquaredReciprocalAngstroms = arg
            this._operation()
        })
        /** @type {string} */
        this._substrateScatteringLengthDensityInSquaredReciprocalAngstroms
        variables.substrateScatteringLengthDensityInSquaredReciprocalAngstroms.addListener(arg => {
            this._substrateScatteringLengthDensityInSquaredReciprocalAngstroms = arg
            this._operation()
        })
        /** @type {string} */
        this._filmThicknessInAngstroms
        variables.filmThicknessInAngstroms.addListener(arg => {
            this._filmThicknessInAngstroms = arg
            this._operation()
        })
        this._operation = () => {
            if (!this._tofMaxInMilliseconds) return
            if (!this._tofMinInMilliseconds) return
            if (!this._cameraLengthInMeters) return
            if (!this._moderatorToSampleDistanceInMeters) return
            if (!this._incidentAngleInDegrees) return
            if (!this._qminInReciprocalAngstroms) return
            if (!this._qmaxInReciprocalAngstroms) return
            if (!this._filmScatteringLengthDensityInSquaredReciprocalAngstroms) return
            if (!this._substrateScatteringLengthDensityInSquaredReciprocalAngstroms) return
            if (!this._filmThicknessInAngstroms) return

            const t2 = parseFloat(this._tofMaxInMilliseconds),
                t1 = parseFloat(this._tofMinInMilliseconds),
                l2 = parseFloat(this._cameraLengthInMeters),
                l1 = parseFloat(this._moderatorToSampleDistanceInMeters),
                thetaDeg = parseFloat(this._incidentAngleInDegrees),
                qmin = parseFloat(this._qminInReciprocalAngstroms),
                qmax = parseFloat(this._qmaxInReciprocalAngstroms),
                beta1 = parseFloat(this._filmScatteringLengthDensityInSquaredReciprocalAngstroms),
                beta2 = parseFloat(this._substrateScatteringLengthDensityInSquaredReciprocalAngstroms),
                thickness = parseFloat(this._filmThicknessInAngstroms)

            if (Number.isNaN(l1) ||
                Number.isNaN(l2) ||
                Number.isNaN(t1) ||
                Number.isNaN(t2) ||
                Number.isNaN(qmin) ||
                Number.isNaN(qmax) ||
                Number.isNaN(beta1) ||
                Number.isNaN(beta2) ||
                Number.isNaN(thickness) ||
                Number.isNaN(thetaDeg)) {
                console.log('parse failed')
                return
            }
            const k1 = this.wavenumber((l1 + l2) / t1)
            const k2 = this.wavenumber((l1 + l2) / t2)
            const q1 = 2 * k1 * Math.sin(deg2rad(thetaDeg))
            const q2 = 2 * k2 * Math.sin(deg2rad(thetaDeg))
            /** @type { import('../../DAQ-JS/lib/index.js').Axes } */
            const ax1 = {
                xLim: [qmin, qmax],
                yLim: [1e-5, 1.1],
                xTick: [qmin, qmax],
                yTick: [1e-5, 1e-4, 1e-3, 1e-2, 1e-1, 1],
                xTickLabel: [qmin, qmax].map(q => q.toFixed(2)),
                yTickLabel: ['1e-5', '1e-4', '1e-3', '1e-2', '1e-1', '1'],
                yScale: 'log'
            }
            const q = linspace(qmin, qmax, 1000)
            const r = q.map(q => this.reflectivity(q, beta1, beta2, thickness))
            variables.reflectivitySVGInnerHTML.assign([
                axes(ax1),
                xline(ax1, q1),
                xline(ax1, q2),
                line(ax1, q, r),
                xlabel(ax1, 'scattering vector (1/Å)')
            ].join(''))

            const v1 = this.potential(beta1)
            const v2 = this.potential(beta2)

            /** @type { import('../../DAQ-JS/lib/index.js').Axes } */
            const ax2 = {
                xLim: [-100, 1000],
                yLim: [0, 300],
                xTick: [-100, 1000],
                yTick: [0, 300],
                xTickLabel: [-100, 1000].map(q => q.toFixed()),
                yTickLabel: ['0', '300']
            }

            variables.potentialSVGInnerHTML.assign([
                axes(ax2),
                line(ax2,
                    [-100, 0, 0, thickness, thickness, 1000],
                    [0, 0, v1, v1, v2, v2]),
                xlabel(ax2, 'normal coordinate (Å)'),
                ylabel(ax2, 'potential (neV)')
            ].join(''))
        }
    }
    /**
     * @param {number} velocityInMetersPerMilliseconds 
     * @returns {number}
     */
    wavenumber(velocityInMetersPerMilliseconds) {
        // unit is 1/Å
        // see @NeutronWavenumberByVelocity
        return 1.588 * velocityInMetersPerMilliseconds
    }
    /**
     * @param {number} betaInSquaredReciprocalAngstroms 
     * @returns {number}
     */
    potential(betaInSquaredReciprocalAngstroms) {
        // unit is neV
        // see @NeutronWavenumberByVelocity
        return 2.604e7 * betaInSquaredReciprocalAngstroms
    }
    /**
     * Scattering vector inside a medium, Q_i = sqrt(Q^2 - 16 pi beta).
     * Below the critical edge it is purely imaginary (evanescent wave).
     * @param {number} qInReciprocalAngstroms scattering vector in vacuum, 2 k sin(theta)
     * @param {number} scatteringLengthDensityInSquaredReciprocalAngstroms
     * @return {[number, number]} [real, imaginary] in 1/Å
     */
    qi(qInReciprocalAngstroms, scatteringLengthDensityInSquaredReciprocalAngstroms) {
        // see @NeutronNormalWavenumber: k_i^2 = k^2 - 4 pi beta with k = Q / 2
        const q0 = qInReciprocalAngstroms
        const beta = scatteringLengthDensityInSquaredReciprocalAngstroms
        const q2 = q0 ** 2 - 16 * Math.PI * beta
        return q2 >= 0 ? [Math.sqrt(q2), 0] : [0, Math.sqrt(-q2)]
    }
    /**
     * Reflectivity of a single film on a substrate (vacuum | film | substrate).
     * r = (r01 + r12 e^{i Q1 d}) / (1 + r01 r12 e^{i Q1 d}), r_ij = (Q_i - Q_j) / (Q_i + Q_j)
     * @param {number} qInReciprocalAngstroms
     * @param {number} filmScatteringLengthDensityInSquaredReciprocalAngstroms
     * @param {number} substrateScatteringLengthDensityInSquaredReciprocalAngstroms
     * @param {number} filmThicknessInAngstroms
     * @returns {number}
     */
    reflectivity(qInReciprocalAngstroms, filmScatteringLengthDensityInSquaredReciprocalAngstroms, substrateScatteringLengthDensityInSquaredReciprocalAngstroms, filmThicknessInAngstroms) {
        // see @FilmOnSubstrateNeutronReflectivity
        const d = filmThicknessInAngstroms
        /** @type {[number, number]} */
        const q0 = [qInReciprocalAngstroms, 0]
        const q1 = this.qi(qInReciprocalAngstroms, filmScatteringLengthDensityInSquaredReciprocalAngstroms)
        const q2 = this.qi(qInReciprocalAngstroms, substrateScatteringLengthDensityInSquaredReciprocalAngstroms)

        /** @type {(a: [number, number], b: [number, number]) => [number, number]} */
        const add = (a, b) => [a[0] + b[0], a[1] + b[1]]
        /** @type {(a: [number, number], b: [number, number]) => [number, number]} */
        const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
        /** @type {(a: [number, number], b: [number, number]) => [number, number]} */
        const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
        /** @type {(a: [number, number], b: [number, number]) => [number, number]} */
        const div = (a, b) => {
            const den = b[0] ** 2 + b[1] ** 2
            return [(a[0] * b[0] + a[1] * b[1]) / den, (a[1] * b[0] - a[0] * b[1]) / den]
        }

        const r01 = div(sub(q0, q1), add(q0, q1))
        const r12 = div(sub(q1, q2), add(q1, q2))
        // phase factor e^{i Q1 d}, Q1 = a + i b -> e^{-b d} (cos(a d) + i sin(a d))
        const damping = Math.exp(-q1[1] * d)
        /** @type {[number, number]} */
        const phase = [damping * Math.cos(q1[0] * d), damping * Math.sin(q1[0] * d)]
        const r12p = mul(r12, phase)
        const r = div(add(r01, r12p), add([1, 0], mul(r01, r12p)))
        return r[0] ** 2 + r[1] ** 2
    }
}
