import bounds from '../lib/bounds.js'

export default class {
    /**
     * @param {import('./HistogramVariables.js').default} variables 
     */
    constructor(variables) {
        /** @type {string} */
        this._path
        variables.path.prependListener(arg => { this._path = arg })
        /** @type {string} */
        this._xminValue
        variables.xminValue.prependListener(arg => { this._xminValue = arg })
        /** @type {string} */
        this._xmaxValue
        variables.xmaxValue.prependListener(arg => { this._xmaxValue = arg })
        /** @type {string} */
        this._yminValue
        variables.yminValue.prependListener(arg => { this._yminValue = arg })
        /** @type {string} */
        this._ymaxValue
        variables.ymaxValue.prependListener(arg => { this._ymaxValue = arg })
        /** @type {string} */
        this._keyText
        variables.keyText.addListener(arg => {
            this._keyText = arg
            this._operation()
        })
        /** @type {string[]} */
        this._selectedFileNames
        variables.selectedFileNames.addListener(arg => {
            this._selectedFileNames = arg
            this._operation()
        })
        /** @type {number} id of the latest request, older responses are dropped */
        this._requestId = 0
        this._operation = () => {
            // any newer run, including one that returns early, invalidates older requests
            const requestId = ++this._requestId
            if (!this._keyText) return
            if (!this._selectedFileNames) return
            if (this._selectedFileNames.length !== 1) return
            if (!this._selectedFileNames[0].endsWith('.h5')) {
                variables.svgInnerHTML.assign('')
                return
            }

            fetch(`/histogram?key=${encodeURIComponent(this._keyText)}&path=${encodeURIComponent(this._path)}&fileName=${encodeURIComponent(this._selectedFileNames[0])}`).then(response => {
                if (requestId !== this._requestId) return
                if (!response.ok) {
                    variables.divInnerText.assign(`${this._keyText} was not found in ${this._selectedFileNames[0]}`)
                    variables.svgInnerHTML.assign('')
                } else {
                    response.json().then(data => {
                        if (requestId !== this._requestId) return
                        variables.divInnerText.assign('')
                        variables.shapeInnerText.assign(`shape: [${data.y.length}]`)
                        variables.xlabel.assign(data.xlabel)
                        variables.xDataset.assign(data.x)
                        variables.yDataset.assign(data.y)
                        const xlim = bounds(data.x)
                        variables.xminValue.assign(xlim[0].toString())
                        variables.xmaxValue.assign(xlim[1].toString())
                        const ylim = bounds(data.y)
                        variables.yminValue.assign(ylim[0].toString())
                        variables.ymaxValue.assign(ylim[1].toString())
                    })
                }
            }).catch(() => {
                if (requestId !== this._requestId) return
                variables.divInnerText.assign('failed to get')
                variables.svgInnerHTML.assign('')
            })
        }
    }
}
