import ElementString from '../13/ElementString.js'
import ListenableObject from '../13/ListenableObject.js'
import ControllableNumber from '../13ga/ControllableNumber.js'
import Variables from '../13ia/Variables.js'

export default class extends Variables {
    constructor() {
        super()

        this.httpServer = new ListenableObject()
        this.requestParams = new ListenableObject()
        this.webSocketPathnames = new ListenableObject()
        this.elementValues = new ListenableObject()

        this.channel1Destination = new ControllableNumber('channel1Destination', this.requestParams)
        this.channel2Destination = new ControllableNumber('channel2Destination', this.requestParams)

        this.pulseMotorTableInnerHTML = new ElementString('/pulseMotorTableInnerHTML', this.elementValues, this.webSocketPathnames)
    }
}

