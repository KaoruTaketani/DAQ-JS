import axes from '../lib/axes.js'
import scatter from '../lib/scatter.js'
import line from '../lib/line.js'
import legend from '../lib/legend.js'
import xlabel from '../lib/xlabel.js'
import ylabel from '../lib/ylabel.js'
import text from '../lib/text.js'
import ticks from './ticks.js'
import tickLabel from './tickLabel.js'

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

            const xLim = [parseFloat(this._xminValue), parseFloat(this._xmaxValue)]
            const yLim = [parseFloat(this._yminValue), parseFloat(this._ymaxValue)]
            const xTick = ticks(xLim, this._xScale)
            const yTick = ticks(yLim, this._yScale)
            const ax = {
                xLim,
                yLim,
                xTick,
                yTick,
                xTickLabel: xTick.map(tickLabel),
                yTickLabel: yTick.map(tickLabel),
                tickLength: 6,
                xScale: this._xScale,
                yScale: this._yScale
            }
            if (this._xDataset.length !== this._yDataset.length) {
                // the axes are kept because the cursor readout in XYClient.js needs them
                variables.svgInnerHTML.assign([
                    axes(ax),
                    xlabel(ax, this._xlabel),
                    ylabel(ax, this._ylabel),
                    text(
                        ax, 0.5, 0.5,
                        `lengths of x (${this._xDataset.length}) and y (${this._yDataset.length}) differ`,
                        { units: 'normalized', horizontalAlignment: 'center', fontSize: 20, color: 'red' }
                    )
                ].join(''))
                return
            }

            if (!this._fitChecked) {
                variables.svgInnerHTML.assign([
                    axes(ax),
                    xlabel(ax, this._xlabel),
                    ylabel(ax, this._ylabel),
                    scatter(ax, this._xDataset, this._yDataset),
                    line(ax, this._xDataset, this._yDataset)
                ].join(''))
                return
            }

            // data as circles only, the fit as a red line
            variables.svgInnerHTML.assign([
                axes(ax),
                xlabel(ax, this._xlabel),
                ylabel(ax, this._ylabel),
                scatter(ax, this._xDataset, this._yDataset),
                this._yFitDataset
                    ? line(ax, this._xDataset, this._yFitDataset, { color: 'red' })
                    : '',
                legend(ax, [
                    { label: this._ykeyText, marker: 'o', lineStyle: 'none' },
                    this._yFitDataset
                        ? { label: `${this._ykeyText}Fit`, color: 'red' }
                        // text only, to tell that the file has no fit
                        : { label: `no ${this._ykeyText}Fit`, lineStyle: 'none' }
                ])
            ].join(''))
        }
    }
}
