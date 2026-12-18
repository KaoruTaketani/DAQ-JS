export default class {
    /**
     * @param {import('./TableVariables.js').default} variables 
     */
    constructor(variables) {
        /** @type {string} */
        this._path
        variables.path.prependListener(arg => { this._path = arg })
        /** @type {number} */
        this._offset
        variables.offset.addListener(arg => {
            this._offset = arg
            this._operation()
        })
        /** @type {string} */
        this._headerText
        variables.headerText.addListener(arg => {
            this._headerText = arg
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
            if (!this._headerText) return
            if (!this._selectedFileNames) return
            if (this._selectedFileNames.length !== 1) return
            if (!this._selectedFileNames[0].endsWith('.edr')) {
                variables.tableInnerHTML.assign('')
                variables.offsetValue.assign('0')
                return
            }

            fetch(`/table?path=${encodeURIComponent(this._path)}&fileName=${encodeURIComponent(this._selectedFileNames[0])}&offset=${encodeURIComponent(this._offset)}&header=${encodeURIComponent(this._headerText)}`).then(response => {
                if (requestId !== this._requestId) return
                if (!response.ok) {
                    variables.divInnerText.assign('failed to get')
                    variables.tableInnerHTML.assign('')
                    return
                }
                response.text().then(text => {
                    if (requestId !== this._requestId) return
                    variables.tableInnerHTML.assign(text)
                })
            }).catch(() => {
                if (requestId !== this._requestId) return
                variables.divInnerText.assign('failed to get')
                variables.tableInnerHTML.assign('')
            })
        }
    }
}
