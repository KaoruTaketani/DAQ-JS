import ListenableString from "../13/ListenableString.js"

export default class extends ListenableString {
    constructor(queue) {
        super()
        this._queue
        queue.addListener(arg => { this._queue = arg })
    }
    assign(arg) {
        this._queue.push(arg)
        super.assign(arg)
    }
}
