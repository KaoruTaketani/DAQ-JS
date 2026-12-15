import ListenableNumber from '../13/ListenableNumber.js'
import ControllableNumber from '../13ga/ControllableNumber.js'
import Variables from '../13id/Variables.js'

export default class extends Variables {
    constructor() {
        super()

        this.slitCenterInMillimeters = new ListenableNumber()
        this.slitWidthInMillimeters = new ListenableNumber()

        this.slitWidthDestination = new ControllableNumber('slitWidthDestination', this.requestParams)
        this.slitCenterDestination = new ControllableNumber('slitCenterDestination', this.requestParams)
    }
}


