import ListenableBoolean from './ListenableBoolean.js'

export default class extends ListenableBoolean {
    /**
     * @param {string} key
     * @param {import('./ListenableObject.js').default<URLSearchParams>} requestParams
     * @param {import('./ListenableObject.js').default<function|undefined>} [batchResolve]
     */
    constructor(key, requestParams, batchResolve) {
        super()
        requestParams.addListener(arg => {
            const value = arg.get(key)

            if (value !== null) {
                super.assign(value === 'true')
                if (this._batchResolve)
                    this._batchResolve()
            }
        })
        /** @type {function|undefined} */
        this._batchResolve
        batchResolve?.addListener(arg => { this._batchResolve = arg })
    }
}
