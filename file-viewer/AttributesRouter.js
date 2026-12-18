import express from 'express';
import { close, open, read, readFile, readdirSync } from 'fs';
import h5wasm from "h5wasm/node";
import { resolve, basename, join, sep } from 'path';

const router = express.Router();

router.get('/attributes', (req, res) => {
    if (!process.env.hdf5BasePath
        || !process.env.jsonBasePath
        || !process.env.sigbBasePath
        || typeof req.query.extname !== 'string'
        || typeof req.query.path !== 'string'
        || !['h5', 'json', 'sigb'].includes(req.query.extname)) {
        res.sendStatus(404)
        return
    }

    const basePaths = new Map()
    basePaths.set('h5', process.env.hdf5BasePath)
    basePaths.set('json', process.env.jsonBasePath)
    basePaths.set('sigb', process.env.sigbBasePath)

    const folderPath = resolve(join(basePaths.get(req.query.extname), req.query.path))
    if (!(folderPath + sep).startsWith(resolve(basePaths.get(req.query.extname)) + sep)) {
        res.sendStatus(500)
        return
    }

    const files = readdirSync(folderPath, { withFileTypes: true })
        .filter(file => file.name.endsWith(`.${req.query.extname}`))

    /** @type {Map<string,object>} */
    const attributes = new Map()
    if (req.query.extname === 'h5') {
        h5wasm.ready.then(() => {
            const startTime = Date.now()
            files.forEach(file => {
                const f = new h5wasm.File(join(folderPath, file.name), "r")
                try {
                    const tmp = new Map()
                    Object.keys(f.attrs).forEach(key => {
                        tmp.set(key, f.attrs[key]?.value)
                    })
                    attributes.set(file.name, Object.fromEntries(tmp))
                } finally {
                    f.close()
                }
            })
            res.json(Object.fromEntries(attributes))
            console.log(`${basename(import.meta.url)} extname:${req.query.extname}, elapsedTime: ${Date.now() - startTime}ms`)
        }).catch(() => { res.sendStatus(500) })
    } else if (req.query.extname === 'json') {
        const startTime = Date.now()

        Promise.all(files.map(file => new Promise((resolve, reject) => {
            if (typeof file.name !== 'string') {
                resolve({})
            } else {
                readFile(join(folderPath, file.name), 'utf8', (err, data) => {
                    if (err) {
                        reject(err)
                        return
                    }

                    let tmp
                    try {
                        tmp = JSON.parse(data)
                    } catch (e) {
                        reject(e)
                        return
                    }
                    attributes.set(file.name, tmp)
                    resolve(tmp)
                })
            }
        }))).then(objects => {
            files.forEach((file, i) => { attributes.set(file.name, objects[i]) })
            res.json(Object.fromEntries(attributes))
            console.log(`${basename(import.meta.url)} extname:${req.query.extname}, elapsedTime: ${Date.now() - startTime}ms`)
        }).catch(() => { res.sendStatus(500) })
    } else if (req.query.extname === 'sigb') {
        const startTime = Date.now()

        Promise.all(files.map(file => new Promise((resolve, reject) => {
            if (typeof file.name !== 'string') {
                resolve({})
            } else {
                const filePath = join(folderPath, file.name)
                const buffer = Buffer.alloc(1024)
                open(filePath, 'r', (err, fd) => {
                    if (err) {
                        reject(err)
                        return
                    }

                    read(fd, buffer, (err, _bytesRead, buffer) => {
                        close(fd, () => { })
                        if (err) {
                            reject(err)
                            return
                        }

                        const matrix = buffer.toString().trim().split('\n').map(line => line.split('='))

                        resolve(Object.fromEntries(matrix))
                    })
                })
            }
        }))).then(objects => {
            files.forEach((file, i) => { attributes.set(file.name, objects[i]) })
            res.json(Object.fromEntries(attributes))
            console.log(`${basename(import.meta.url)} extname:${req.query.extname}, elapsedTime: ${Date.now() - startTime}ms`)
        }).catch(() => { res.sendStatus(500) })
    }
})

export default router;