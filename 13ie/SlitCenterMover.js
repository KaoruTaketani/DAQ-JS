import { Socket } from 'net'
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
        this._slitCenterDestination
        variables.slitCenterDestination.addListener(arg => {
            this._slitCenterDestination = arg
            this._operation()
        })
        this._operation = () => {
            if (Number.isNaN(this._slitCenterDestination)) return

            variables.channel2Destination.assign(this._slitCenterDestination * this._slitCenterPulsePerUnit + this._slitCenterOffsetPulse)
        }
    }
}

