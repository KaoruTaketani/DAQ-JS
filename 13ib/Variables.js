import ListenableObject from '../13/ListenableObject.js'
import RemoteNumber from '../13ia/RemoteNumber.js'
import RequestString from '../13ia/RequestString.js'

export default class {
    constructor() {
        this.visaQueue = new ListenableObject()
        this.response = new ListenableObject()
 
        this.channel1Request = new RequestString(this.visaQueue)
        this.channel2Request = new RequestString(this.visaQueue)

        this.channel1Pulse = new RemoteNumber(this.channel1Request, data => parseInt(data.split(' ')[1]), this.response)
        this.channel2Pulse = new RemoteNumber(this.channel2Request, data => parseInt(data.split(' ')[1]), this.response)
    }
}

