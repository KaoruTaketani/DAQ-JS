import Operator from '../13/Operator.js'

export default class extends Operator {
    /**
     * @param {import('./Variables.js').default} variables 
     */
    constructor(variables) {
        super()
        this._channel1Pulse
        variables.channel1Pulse.addListener(arg => {
            this._channel1Pulse = arg
            this._operation()
        })
        this._channel1Destination
        variables.channel1Destination.addListener(arg => {
            this._channel1Destination = arg
            this._operation()
        })
        this._channel2Pulse
        variables.channel2Pulse.addListener(arg => {
            this._channel2Pulse = arg
            this._operation()
        })
        this._channel2Destination
        variables.channel2Destination.addListener(arg => {
            this._channel2Destination = arg
            this._operation()
        })
        this._operation = () => {
            const innerHTML = [
                '<thead>',
                '<tr><th>name</th><th>pulse</th><th>destination</th></tr>',
                '</thead>',
                '</body>',
                ['<tr>',
                    `<td>channel1</td>`,
                    `<td align="right">${this._channel1Pulse}</td>`,
                    `<td align="right"><a href="#">${this._channel1Destination}</a></td>`,
                    `</tr>`].join(''),
                [`<tr>`,
                    `<td>channel2</td>`,
                    `<td align="right">${this._channel2Pulse}</td>`,
                    `<td align="right"><a href="#">${this._channel2Destination}</a></td>`,
                    `</tr>`].join(''),
                '</tbody>'
            ].join('')
            variables.pulseMotorTableInnerHTML.assign(innerHTML)
        }
    }
}
