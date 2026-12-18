import express from 'express';
import { resolve, join, sep } from 'path';
import h5wasm from "h5wasm/node";
await h5wasm.ready;

const router = express.Router();

router.get('/xy', (req, res) => {
    if (!process.env.hdf5BasePath
        || typeof req.query.xkey !== 'string'
        || typeof req.query.ykey !== 'string'
        || typeof req.query.path !== 'string'
        || typeof req.query.fileName !== 'string') {
        res.sendStatus(404)
        return
    }

    const filePath = resolve(join(process.env.hdf5BasePath, req.query.path, req.query.fileName))
    if (!(filePath + sep).startsWith(resolve(process.env.hdf5BasePath) + sep)) {
        res.sendStatus(500)
        return
    }

    // use mode "r" for reading.  All modes can be found in h5wasm.ACCESS_MODES
    let f = new h5wasm.File(filePath, "r")
    try {
        // not all datasets for the given keys exist
        // because all keys from all files are stored
        const datasetY =/** @type {import('h5wasm').Dataset} */ (f.get(req.query.ykey))
        if (!datasetY) {
            res.sendStatus(404)
            return
        }
        const datasetX =/** @type {import('h5wasm').Dataset} */ (f.get(req.query.xkey))
        if (!datasetX) {
            res.sendStatus(404)
            return
        }
        const y = Array.from(/** @type {Float64Array} */(datasetY.value))
        const x = Array.from(/** @type {Float64Array} */(datasetX.value))

        res.json({
            x: x,
            y: y
        })
    } finally {
        f.close()
    }
})

export default router;