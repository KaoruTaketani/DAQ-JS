import Operator from '../13/Operator.js'

export default class extends Operator {
    /**
     * @param {import('./Variables.js').default} variables 
     */
    constructor(variables) {
        super()
        this._slitCenterOffsetPulse
        variables.slitCenterOffsetPulse.addListener(arg => { this._slitCenterOffsetPulse = arg })
        this._slitCenterPulsePerUnit
        variables.slitCenterPulsePerUnit.addListener(arg => { this._slitCenterPulsePerUnit = arg })
        this._channel2Pulse
        variables.channel2Pulse.addListener(arg => {
            this._channel2Pulse = arg
            this._operation()
        })
        this._operation = () => {
            variables.slitCenterInMillimeters.assign((this._channel2Pulse - this._slitCenterOffsetPulse) / this._slitCenterPulsePerUnit)
        }
    }
}

