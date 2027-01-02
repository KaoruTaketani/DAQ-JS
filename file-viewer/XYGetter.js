import bounds from '../lib/bounds.js'

export default class {
    /**
     * @param {import('./XYVariables.js').default} variables 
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
        /** @type {boolean} */
        this._keepXlimChecked
        variables.keepXlimChecked.prependListener(arg => { this._keepXlimChecked = arg })
        /** @type {boolean} */
        this._keepYlimChecked
        variables.keepYlimChecked.prependListener(arg => { this._keepYlimChecked = arg })
        /** @type {string} x key of the data drawn last */
        this._xlabel
        variables.xlabel.prependListener(arg => { this._xlabel = arg })
        /** @type {string} y key of the data drawn last */
        this._ylabel
        variables.ylabel.prependListener(arg => { this._ylabel = arg })
        /** @type {string} */
        this._xkeyText
        variables.xkeyText.addListener(arg => {
            this._xkeyText = arg
            this._operation()
        })
        /** @type {string} */
        this._ykeyText
        variables.ykeyText.addListener(arg => {
            this._ykeyText = arg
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
            if (!this._xkeyText) return
            if (!this._ykeyText) return
            if (!this._selectedFileNames) return
            if (this._selectedFileNames.length !== 1) return
            if (!this._selectedFileNames[0].endsWith('.h5')) {
                variables.svgInnerHTML.assign('')
                return
            }

            /** @param {string} ykey */
            const url = ykey => `/xy?xkey=${encodeURIComponent(this._xkeyText)}&ykey=${encodeURIComponent(ykey)}&path=${encodeURIComponent(this._path)}&fileName=${encodeURIComponent(this._selectedFileNames[0])}`
            const fileName = this._selectedFileNames[0]
            const xkeyText = this._xkeyText
            const ykeyText = this._ykeyText

            fetch(url(ykeyText)).then(async response => {
                if (requestId !== this._requestId) return
                if (!response.ok) {
                    variables.divInnerText.assign(`${xkeyText} or ${ykeyText} was not found in ${fileName}`)
                    variables.svgInnerHTML.assign('')
                    return
                }
                const data = await response.json()
                // the fit is fetched always, so that toggling the checkbox only redraws.
                // a missing fit (404) is not an error: the data are drawn alone
                const fitResponse = await fetch(url(`${ykeyText}Fit`))
                /** @type {number[]|undefined} */
                const yFit = fitResponse.ok ? (await fitResponse.json()).y : undefined
                if (requestId !== this._requestId) return

                variables.divInnerText.assign('')
                variables.xDataset.assign(data.x)
                variables.yDataset.assign(data.y)
                variables.yFitDataset.assign(yFit)
                // evaluated before xlabel and ylabel are assigned below.
                // limits of another key are meaningless, so they are not kept
                const keepXlim = this._keepXlimChecked && this._xlabel === xkeyText
                    && this._xminValue && this._xmaxValue
                const keepYlim = this._keepYlimChecked && this._ylabel === ykeyText
                    && this._yminValue && this._ymaxValue
                variables.xlabel.assign(xkeyText)
                variables.ylabel.assign(ykeyText)
                // limits from the data only: the fit can run far off outside the fitted range
                if (!keepXlim) {
                    const xlim = bounds(data.x)
                    variables.xminValue.assign(xlim[0].toString())
                    variables.xmaxValue.assign(xlim[1].toString())
                }
                // kept limits are assigned again, because XYDrawer.js redraws on the assignment
                const ylim = keepYlim
                    ? [this._yminValue, this._ymaxValue]
                    : bounds(data.y).map(y => y.toString())
                variables.yminValue.assign(ylim[0])
                variables.ymaxValue.assign(ylim[1])
            }).catch(() => {
                if (requestId !== this._requestId) return
                variables.divInnerText.assign('failed to get')
                variables.svgInnerHTML.assign('')
            })
        }
    }
}
