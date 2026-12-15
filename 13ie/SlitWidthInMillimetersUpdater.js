import Operator from '../13/Operator.js'

export default class extends Operator {
    /**
     * @param {import('./Variables.js').default} variables 
     */
    constructor(variables) {
        super()
        this._slitWidthOffsetPulse
        variables.slitWidthOffsetPulse.addListener(arg => { this._slitWidthOffsetPulse = arg })
        this._slitWidthPulsePerUnit
        variables.slitWidthPulsePerUnit.addListener(arg => { this._slitWidthPulsePerUnit = arg })
        this._channel1Pulse
        variables.channel1Pulse.addListener(arg => {
            this._channel1Pulse = arg
            this._operation()
        })
        this._operation = () => {
            variables.slitWidthInMillimeters.assign((this._channel1Pulse - this._slitWidthOffsetPulse) / this._slitWidthPulsePerUnit)
        }
    }
}

