import express from 'express';
import h5wasm from "h5wasm/node";
import { readdirSync } from 'fs';
import { resolve, basename, join, sep } from 'path';
await h5wasm.ready;

const router = express.Router();

router.get('/keys', (req, res) => {
    if (!process.env.hdf5BasePath
        || typeof req.query.path !== 'string'
        || typeof req.query.dataType !== 'string') {
        res.sendStatus(404)
        return
    }

    const basePath = resolve(join(process.env.hdf5BasePath, req.query.path))
    if (!(basePath + sep).startsWith(resolve(process.env.hdf5BasePath) + sep)) {
        res.sendStatus(500)
        return
    }

    const files = readdirSync(basePath, { withFileTypes: true })
    const keys = new Set()
    const startTime = Date.now()

    files.filter(file => file.name.endsWith('.h5'))
        .forEach(file => {
            let f = new h5wasm.File(join(basePath, file.name), "r");
            f.keys().forEach(key => {

                if (req.query.dataType === 'image') {
                    /** @type {import('h5wasm').Dataset|null} */
                    const dataset = /** @type {import('h5wasm').Dataset|null} */(f.get(key))

                    if (dataset && dataset.attrs['_xlabel'] && dataset.attrs['_ylabel']) {
                        keys.add(key)
                    }
                }
                if (req.query.dataType === 'waveform') {
                    /** @type {import('h5wasm').Dataset|null} */
                    const dataset = /** @type {import('h5wasm').Dataset|null} */(f.get(key))

                    if (dataset && dataset.attrs['_xlabel'] && !dataset.attrs['_ylabel']) {
                        keys.add(key)
                    }
                }
                if (req.query.dataType === 'xy') {
                    /** @type {import('h5wasm').Dataset|null} */
                    const dataset = /** @type {import('h5wasm').Dataset|null} */(f.get(key))
                    if (dataset && !dataset.attrs['_xlabel'] && !dataset.attrs['_ylabel']) {
                        keys.add(key)
                    }
                }
            })
            f.close()
        })
    console.log(`${basename(import.meta.url)} elapsedTime: ${Date.now() - startTime}ms`)
    res.json(Array.from(keys).sort())
})

export default router;