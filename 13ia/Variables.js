import RemoteNumber from './RemoteNumber.js'
import ListenableObject from '../13/ListenableObject.js'
import RequestString from './RequestString.js'

export default class {
    constructor() {
        this.tcpQueue = new ListenableObject()
        this.response = new ListenableObject()
 
        this.channel1Request = new RequestString(this.tcpQueue)
        this.channel2Request = new RequestString(this.tcpQueue)

        this.channel1Pulse = new RemoteNumber(this.channel1Request, data => parseInt(data.split(' ')[1]), this.response)
        this.channel2Pulse = new RemoteNumber(this.channel2Request, data => parseInt(data.split(' ')[1]), this.response)
    }
}

