export default class {
    /**
     * @param {import('./ClientVariables.js').default} variables 
     */
    constructor(variables) {
        /** @type {string} */
        this._extname
        variables.extname.prependListener(arg => { this._extname = arg })
        /** @type {string} */
        this._path
        variables.path.addListener(arg => {
            this._path = arg
            this._operation()
        })
        this._operation = () => {
            fetch(`/files?extname=${encodeURIComponent(this._extname)}&path=${encodeURIComponent(this._path)}`).then(response => {
                if (!response.ok) {
                    document.body.innerHTML = response.statusText
                } else {
                    response.json().then(files => {
                        variables.filesInnerHTML.assign(files.map((/** @type {string}*/file) => `<option>${file}</option>`).join(''))
                    })
                }
            })
        }
    }
}
