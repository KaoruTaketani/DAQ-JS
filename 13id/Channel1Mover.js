import Operator from '../13/Operator.js'

export default class extends Operator {
    /**
     * @param {import('./Variables.js').default} variables 
     */
    constructor(variables) {
        super()
        this._channel1Pulse
        variables.channel1Pulse.addListener(arg => { this._channel1Pulse = arg })
        this._tcpQueue
        variables.tcpQueue.addListener(arg => { this._tcpQueue = arg })
        this._channel1Destination
        variables.channel1Destination.addListener(arg => {
            this._channel1Destination = arg
            this._operation()
        })
        this._operation = () => {
            console.log(`channel1Destination: ${this._channel1Destination}`)
            if (Number.isNaN(this._channel1Destination)) return

            this._tcpQueue.push(`move_to:A:5 2 ${this._channel1Destination}`)
            this._tcpQueue.push(`pulse?:A:5`)
        }
    }
}

