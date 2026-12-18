import express from 'express';
import { readdirSync } from 'fs';
import { join, resolve, sep } from 'path';

const router = express.Router();
const isDigit = (/** @type {string} */c) => c >= '0' && c <= '9'
const numDigit = (/** @type {string} */c, /** @type {number} */ i) => {
    let j
    for (j = i; j < c.length; j++)
        if (!isDigit(c[j]))
            return j - i
    return j - i
}


router.get('/files', (req, res) => {
    if (!process.env.edrBasePath
        || !process.env.hdf5BasePath
        || !process.env.jsonBasePath
        || !process.env.sigbBasePath
        || !process.env.fcBasePath
        || !process.env.xsfBasePath
        || typeof req.query.path !== 'string'
        || typeof req.query.extname !== 'string') {
        res.sendStatus(404)
        return
    }
    let basePath = ''
    if (req.query.extname === 'edr') basePath = process.env.edrBasePath
    if (req.query.extname === 'h5') basePath = process.env.hdf5BasePath
    if (req.query.extname === 'json') basePath = process.env.jsonBasePath
    if (req.query.extname === 'sigb') basePath = process.env.sigbBasePath
    if (req.query.extname === 'fc') basePath = process.env.fcBasePath
    if (req.query.extname === 'xsf') basePath = process.env.xsfBasePath
    if (basePath === '') {
        res.sendStatus(404)
        return
    }

    const folderPath = resolve(join(basePath, req.query.path))
    if (!(folderPath + sep).startsWith(resolve(basePath) + sep)) {
        res.sendStatus(500)
        return
    }
    const files = readdirSync(folderPath, { withFileTypes: true })
        .map(file => file.isDirectory() ? file.name + '/' : file.name)
        .sort((a, b) => {
            // 1. As long as both characters at a given position are not digits, the alphabetical order is followed.
            // 2. When there are two numbers and the amount of digits is not equal, the number with the least digits is the smallest.
            // 3. If the numbers have the same amount of digits, the alphabetical order is followed.            
            let i
            for (i = 0; i < a.length; i++) {
                // 'b' can be a prefix of 'a'
                if (!b[i]) return 1
                if (isDigit(a[i]) && isDigit(b[i])) {
                    const nda = numDigit(a, i)
                    const ndb = numDigit(b, i)
                    if (nda === ndb) continue
                    return nda > ndb ? 1 : -1
                } else {
                    // Compare alphabetic chars.
                    if (a[i] === b[i]) continue
                    return a[i] > b[i] ? 1 : -1
                }
            }
            return b[i] ? -1 : 0
        })

    if (req.query.path === '/') {
        res.json(files)
    } else {
        res.json(['../'].concat(files))
    }
})

export default router;