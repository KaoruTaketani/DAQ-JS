import { Socket } from 'net'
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
        this._slitWidthDestination
        variables.slitWidthDestination.addListener(arg => {
            this._slitWidthDestination = arg
            this._operation()
        })
        this._operation = () => {
            if (Number.isNaN(this._slitWidthDestination)) return

            variables.channel1Destination.assign(this._slitWidthDestination * this._slitWidthPulsePerUnit + this._slitWidthOffsetPulse)
        }
    }
}

