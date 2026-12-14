import Operator from '../13/Operator.js'

export default class extends Operator {
    /**
     * @param {import('./Variables.js').default} variables 
     */
    constructor(variables) {
        super()
        this._tcpQueue
        variables.tcpQueue.addListener(arg => { this._tcpQueue = arg })
        this._stopChannel
        variables.stopChannel.addListener(arg => {
            this._stopChannel = arg
            this._operation()
        })
        this._operation = () => {
            this._tcpQueue.push(`stop:${this._stopChannel}`)
        }
    }
}

