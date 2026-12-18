import bounds from '../lib/bounds.js'

export default class {
    /**
     * @param {import('./ImageVariables.js').default} variables 
     */
    constructor(variables) {
        /** @type {CanvasRenderingContext2D} */
        this._canvasContext
        variables.canvasContext.prependListener(arg => { this._canvasContext = arg })
        /** @type {string} */
        this._path
        variables.path.prependListener(arg => { this._path = arg })
        /** @type {string} */
        this._keyText
        variables.keyText.addListener(arg => {
            this._keyText = arg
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
            if (!this._keyText) return
            if (!this._selectedFileNames) return
            if (this._selectedFileNames.length !== 1) return
            if (!this._selectedFileNames[0].endsWith('.h5')) {
                variables.svgInnerHTML.assign('')
                // see canvas size in  ImageClient.js
                this._canvasContext.clearRect(0, 0, 400, 300)
                variables.canvasDataURL.assign(this._canvasContext.canvas.toDataURL())
                return
            }

            fetch(`/image?path=${encodeURIComponent(this._path)}&fileName=${encodeURIComponent(this._selectedFileNames[0])}&key=${encodeURIComponent(this._keyText)}`).then(response => {
                if (requestId !== this._requestId) return
                if (!response.ok) {
                    variables.divInnerText.assign('raw image was not found')
                    variables.svgInnerHTML.assign('')
                } else {
                    response.json().then(data => {
                        if (requestId !== this._requestId) return
                        variables.divInnerText.assign('')
                        variables.xlabel.assign(data.xlabel)
                        variables.ylabel.assign(data.ylabel)
                        variables.datasetXlim.assign(data.xlim)
                        variables.datasetYlim.assign(data.ylim)
                        variables.xminValue.assign(data.xlim[0].toString())
                        variables.xmaxValue.assign(data.xlim[1].toString())
                        variables.yminValue.assign(data.ylim[0].toString())
                        variables.ymaxValue.assign(data.ylim[1].toString())
                        variables.shapeInnerText.assign(`shape: [${data.shape}]`)
                        // variables.imageSrc.assign(data.imageSrc)
                        const dataset = {
                            shape: data.shape,
                            data: data.data
                        }
                        variables.dataset.assign(dataset)
                        const clim = bounds(dataset.data)
                        variables.cminValue.assign(clim[0].toString())
                        variables.cmaxValue.assign(clim[1].toString())
                        // variables.divInnerText.assign(`width: ${data.shape[1]}, height: ${data.shape[0]}`)
                    })
                }
            }).catch(() => {
                if (requestId !== this._requestId) return
                variables.divInnerText.assign('failed to get')
                variables.svgInnerHTML.assign('')
            })
        }
    }
}

