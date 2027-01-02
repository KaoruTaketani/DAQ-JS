import SVGVariables from './SVGVariables.js'
import ListenableString from '../lib/ListenableString.js'
import ListenableBoolean from '../lib/ListenableBoolean.js'
import ListenableObject from '../lib/ListenableObject.js'

export default class extends SVGVariables {
    constructor() {
        super()

        this.xkeyText = new ListenableString()
        this.ykeyText = new ListenableString()
        // overlay `${ykeyText}Fit` as a line when true
        this.fitChecked = new ListenableBoolean()
        // keep the current xlim when another file is selected
        this.keepXlimChecked = new ListenableBoolean()
        // keep the current ylim when another file is selected
        this.keepYlimChecked = new ListenableBoolean()
        // `${ykeyText}Fit` of the selected file, undefined if the file has none
        /** @type {import('../lib/ListenableObject.js').default<number[]|undefined>} */
        this.yFitDataset = new ListenableObject()
    }
}

