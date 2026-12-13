import Operator from '../13/Operator.js'

export default class extends Operator {
    /**
     * @param {import('./Variables.js').default} variables 
     */
    constructor(variables) {
        super()
        this._channel2Pulse
        variables.channel2Pulse.addListener(arg => { this._channel2Pulse = arg })
        this._tcpQueue
        variables.tcpQueue.addListener(arg => { this._tcpQueue = arg })
        this._channel2Destination
        variables.channel2Destination.addListener(arg => {
            this._channel2Destination = arg
            this._operation()
        })
        this._operation = () => {
            console.log(`channel2Destination: ${this._channel2Destination}`)
            if (Number.isNaN(this._channel2Destination)) return

            this._tcpQueue.push(`move_to:A:6 2 ${this._channel2Destination}`)
            this._tcpQueue.push(`pulse?:A:6`)
        }
    }
}

