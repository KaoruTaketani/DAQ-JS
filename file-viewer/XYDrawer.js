import axes from '../lib/axes.js'
import scatter from '../lib/scatter.js'
import line from '../lib/line.js'

export default class {
    /**
     * @param {import('./XYVariables.js').default} variables 
     */
    constructor(variables) {
        /** @type {string} */
        this._xlabel
        variables.xlabel.prependListener(arg => { this._xlabel = arg })
        /** @type {string} */
        this._ylabel
        variables.ylabel.prependListener(arg => { this._ylabel = arg })
        /** @type {string} */
        this._xkeyText
        variables.xkeyText.prependListener(arg => { this._xkeyText = arg })
        /** @type {string} */
        this._ykeyText
        variables.ykeyText.prependListener(arg => { this._ykeyText = arg })
        /** @type {number[]} */
        this._xDataset
        variables.xDataset.prependListener(arg => { this._xDataset = arg })
        /** @type {number[]} */
        this._yDataset
        variables.yDataset.prependListener(arg => { this._yDataset = arg })
        /** @type {number[]|undefined} */
        this._yFitDataset
        variables.yFitDataset.prependListener(arg => { this._yFitDataset = arg })
        /** @type {boolean} */
        this._fitChecked
        variables.fitChecked.addListener(arg => {
            this._fitChecked = arg
            this._operation()
        })
        /** @type {string} */
        this._xScale
        variables.xScale.addListener(arg => {
            this._xScale = arg
            this._operation()
        })
        /** @type {string} */
        this._yScale
        variables.yScale.addListener(arg => {
            this._yScale = arg
            this._operation()
        })
        /** @type {string} */
        this._xminValue
        variables.xminValue.addListener(arg => {
            this._xminValue = arg
            this._operation()
        })
        /** @type {string} */
        this._xmaxValue
        variables.xmaxValue.addListener(arg => {
            this._xmaxValue = arg
            this._operation()
        })
        /** @type {string} */
        this._yminValue
        variables.yminValue.addListener(arg => {
            this._yminValue = arg
            this._operation()
        })
        /** @type {string} */
        this._ymaxValue
        variables.ymaxValue.addListener(arg => {
            this._ymaxValue = arg
            this._operation()
        })
        this._operation = () => {
            if (!this._xminValue) return
            if (!this._xmaxValue) return
            if (!this._yminValue) return
            if (!this._ymaxValue) return

            const ax = {
                xLim: [parseFloat(this._xminValue), parseFloat(this._xmaxValue)],
                yLim: [parseFloat(this._yminValue), parseFloat(this._ymaxValue)],
                xTick: [parseFloat(this._xminValue), parseFloat(this._xmaxValue)],
                yTick: [parseFloat(this._yminValue), parseFloat(this._ymaxValue)],
                xTickLabel: [this._xminValue, this._xmaxValue],
                yTickLabel: [this._yminValue, this._ymaxValue],
                xScale: this._xScale,
                yScale: this._yScale
            }
            if (!this._fitChecked) {
                variables.svgInnerHTML.assign([
                    axes(ax),
                    scatter(ax, this._xDataset, this._yDataset),
                    line(ax, this._xDataset, this._yDataset)
                ].join(''))
                return
            }

            // data as circles only, the fit as a red line, and a legend at the top right of the axes
            // (viewBox 560 x 420, axes position [0.13, 0.11, 0.775, 0.815] as the defaults of axes.js)
            const legendX = 560 * (0.13 + 0.775) - 8
            const legendY = 420 * (1 - 0.11 - 0.815) + 20
            variables.svgInnerHTML.assign([
                axes(ax),
                scatter(ax, this._xDataset, this._yDataset),
                this._yFitDataset
                    ? line(ax, this._xDataset, this._yFitDataset, { color: 'red' })
                    : '',
                `<circle cx="${legendX - 4}" cy="${legendY - 5}" r="3.4" stroke="black" fill="none" />`,
                `<text x="${legendX - 14}" y="${legendY}" text-anchor="end" font-size="14">${this._ykeyText}</text>`,
                this._yFitDataset
                    ? `<line x1="${legendX - 10}" y1="${legendY + 13}" x2="${legendX}" y2="${legendY + 13}" stroke="red" />`
                    + `<text x="${legendX - 14}" y="${legendY + 18}" text-anchor="end" font-size="14">${this._ykeyText}Fit</text>`
                    : `<text x="${legendX - 14}" y="${legendY + 18}" text-anchor="end" font-size="14" fill="red">no ${this._ykeyText}Fit</text>`
            ].join(''))
        }
    }
}
