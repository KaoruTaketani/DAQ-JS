export default class {
    /**
     * @param {import('./SVGVariables.js').default} variables 
     */
    constructor(variables) {
        /** @type {string} */
        this._path
        variables.path.prependListener(arg => { this._path = arg })
        /** @type {string} */
        this._dataType
        variables.dataType.prependListener(arg => { this._dataType = arg })
        /** @type {string} */
        this._selectInnerHTML
        variables.filesInnerHTML.addListener(arg => {
            this._selectInnerHTML = arg
            this._operation()
        })
        this._operation = () => {
            fetch(`/keys?path=${encodeURIComponent(this._path)}&dataType=${encodeURIComponent(this._dataType)}`).then(response => {
                if (!response.ok) {
                    document.body.innerHTML = response.statusText
                } else {
                    response.json().then(keys => {
                        variables.keysInnerHTML.assign(keys.map((/** @type {string} */key) => `<option>${key}</option>`))
                    })
                }
            })
        }
    }
}
