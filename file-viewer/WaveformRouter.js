import express from 'express';
import { close, open, read } from 'fs';
import { join, resolve, sep } from 'path';
import colon from '../lib/colon.js';

const router = express.Router();

router.get('/waveform', (req, res) => {
    if (!process.env.sigbBasePath
        || typeof req.query.offset !== 'string'
        || typeof req.query.path !== 'string'
        || typeof req.query.fileName !== 'string') {
        res.sendStatus(404)
        return
    }

    const offset = parseInt(req.query.offset)
    if (Number.isNaN(offset) || offset < 0) {
        res.sendStatus(500)
        return
    }

    const filePath = resolve(join(process.env.sigbBasePath, req.query.path, req.query.fileName))
    if (!(filePath + sep).startsWith(resolve(process.env.sigbBasePath) + sep)) {
        res.sendStatus(500)
        return
    }

    const numSamples = 501
    const headerBytes = 1024
    const waveformBytes = 8 * numSamples
    const buffer = Buffer.alloc(waveformBytes)
    const poistionBytes = headerBytes + waveformBytes * offset

    open(filePath, 'r', (err, fd) => {
        if (err) {
            res.sendStatus(500)
            return
        }

        read(fd, buffer, { position: poistionBytes }, (err, _bytesRead, buffer) => {
            close(fd, () => { })
            if (err) {
                res.sendStatus(500)
                return
            }

            // const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength)
            const view = new DataView(buffer.buffer)
            const y = new Array(numSamples)
            for (let j = 0; j < numSamples; ++j) {
                y[j] = view.getFloat64(j * 8)
            }

            res.json({
                x: colon(0, numSamples - 1),
                y: y,
                xlabel: 'rf frequency'
            })
        })
    })
})

export default router;