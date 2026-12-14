import ElementBoolean from '../13/ElementBoolean.js'
import ControllableNumber from '../13ga/ControllableNumber.js'

import Variables from '../13ic/Variables.js'

export default class extends Variables {
    constructor() {
        super()

        this.stopChannel = new ControllableNumber('stopChannel', this.requestParams)

        this.stopButtonDisabled = new ElementBoolean('/stopButtonDisabled', this.elementValues, this.webSocketPathnames)
    }
}

