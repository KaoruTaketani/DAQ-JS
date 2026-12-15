import ListenableNumber from "../13/ListenableNumber.js"

export default class extends ListenableNumber {
    constructor(request, parser, response) {
        super()
        this._request
        request.addListener(arg => { this._request = arg })
        response.addListener(arg => {
            if (!arg.has(this._request)) return

            super.assign(parser(arg.get(this._request)))
        })
    }
}
