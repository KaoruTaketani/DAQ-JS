import Operator from '../13/Operator.js'

export default class extends Operator {
    /**
     * @param {import('./Variables.js').default} variables 
     */
    constructor(variables) {
        super()
        this._channel2Destination
        variables.channel2Destination.addListener(arg => { this._channel2Destination = arg })
        this._tcpQueue
        variables.tcpQueue.addListener(arg => { this._tcpQueue = arg })
        this._channel2Destination
        variables.channel2Destination.addListener(arg => { this._channel2Destination = arg })
        this._response
        variables.response.addListener(arg => {
            this._response = arg
            this._operation()
        })
        this._operation = () => {
            if (Number.isNaN(this._channel2Destination)) return
            const value = this._response.get('pulse?:A:6')
            if (value === null) return
            if (value.endsWith('1')) {
                setTimeout(() => {
                    this._tcpQueue.push('pulse?:A:6')
                }, 100)
            } else {
                variables.channel2Destination.assign(Number.NaN)
            }
        }
    }
}

