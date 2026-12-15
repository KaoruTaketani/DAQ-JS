import Operator from '../13/Operator.js'

export default class extends Operator {
    /**
     * @param {import('./Variables.js').default} variables 
     */
    constructor(variables) {
        super()
        this._slitCenterInMillimeters
        variables.slitCenterInMillimeters.addListener(arg => {
            this._slitCenterInMillimeters = arg
            this._operation()
        })
        this._slitCenterDestination
        variables.slitCenterDestination.addListener(arg => {
            this._slitCenterDestination = arg
            this._operation()
        })
        this._slitWidthInMillimeters
        variables.slitWidthInMillimeters.addListener(arg => {
            this._slitWidthInMillimeters = arg
            this._operation()
        })
        this._slitWidthDestination
        variables.slitWidthDestination.addListener(arg => {
            this._slitWidthDestination = arg
            this._operation()
        })
        this._operation = () => {
            const innerHTML = [
                '<thead>',
                '<tr><th>key</th><th>value</th><th>destination</th><th>unit</th></tr>',
                '</thead>',
                '</body>',
                ['<tr>',
                    `<td>Center</td>`,
                    `<td align="right">${this._slitCenterInMillimeters}</td>`,
                    `<td align="right"><a href="#">${this._slitCenterDestination}</a></td>`,
                    `<td>mm</td>`,
                    `</tr>`].join(''),
                [`<tr>`,
                    `<td>Width</td>`,
                    `<td align="right">${this._slitWidthInMillimeters}</td>`,
                    `<td align="right"><a href="#">${this._slitWidthDestination}</a></td>`,
                    `<td>mm</td>`,
                    `</tr>`].join(''),
                '</tbody>'
            ].join('')
            variables.slitTableInnerHTML.assign(innerHTML)
        }
    }
}
