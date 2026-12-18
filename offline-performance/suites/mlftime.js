import { add32, forEachChunk, readWhole } from '../bench/io.js'

/**
 * Decodes the MLF time of 0x5c records as `((i1 << 24) + (i2 << 16) + (i3 << 8) + i4) >> 2`.
 * @typedef {{ count: number, sum: number }} MLFSums
 */

/**
 * @param {Buffer} chunk
 * @param {MLFSums} s
 */
const mlfReadUint8 = (chunk, s) => {
    const n = chunk.length >> 3
    for (let i = 0; i < n; ++i) {
        if (chunk.readUint8(8 * i) === 0x5c) {
            const i1 = chunk.readUint8(8 * i + 1),
                i2 = chunk.readUint8(8 * i + 2),
                i3 = chunk.readUint8(8 * i + 3),
                i4 = chunk.readUint8(8 * i + 4)
            s.count++
            s.sum = add32(s.sum, ((i1 << 24) + (i2 << 16) + (i3 << 8) + i4) >> 2)
        }
    }
}

/**
 * @param {Uint8Array} chunk
 * @param {MLFSums} s
 */
const mlfIndex = (chunk, s) => {
    const n = chunk.length >> 3
    for (let i = 0; i < n; ++i) {
        if (chunk[8 * i] === 0x5c) {
            s.count++
            s.sum = add32(s.sum, ((chunk[8 * i + 1] << 24) + (chunk[8 * i + 2] << 16) + (chunk[8 * i + 3] << 8) + chunk[8 * i + 4]) >> 2)
        }
    }
}

/**
 * Unaligned big-endian read; getInt32 equals the signed sum above.
 * @param {Uint8Array} chunk
 * @param {MLFSums} s
 */
const mlfDataView = (chunk, s) => {
    const view = new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength),
        n = chunk.length >> 3
    for (let i = 0; i < n; ++i) {
        if (chunk[8 * i] === 0x5c) {
            s.count++
            s.sum = add32(s.sum, view.getInt32(8 * i + 1, false) >> 2)
        }
    }
}

/**
 * @param {(chunk: Buffer, s: MLFSums) => void} decode
 * @returns {(context: import('../bench/types.js').Context) => Promise<MLFSums>}
 */
const stream = decode => async ({ edrPath }) => {
    const s = { count: 0, sum: 0 }
    await forEachChunk(edrPath, undefined, chunk => decode(chunk, s))
    return s
}

/**
 * @param {(chunk: Buffer, s: MLFSums) => void} decode
 * @returns {(context: import('../bench/types.js').Context) => Promise<MLFSums>}
 */
const whole = decode => async ({ edrPath }) => {
    const s = { count: 0, sum: 0 }
    decode(await readWhole(edrPath), s)
    return s
}

/** @type {import('../bench/types.js').Suite} */
export default {
    name: 'mlftime',
    description: 'Decode the MLF time of 0x5c records.',
    origin: 'mlftime.js',
    input: 'edr',
    variants: [
        { name: 'stream-readUint8', description: 'createReadStream, Buffer.readUint8', run: stream(mlfReadUint8) },
        { name: 'stream-index', description: 'createReadStream, chunk[k]', run: stream(mlfIndex) },
        { name: 'stream-dataview', description: 'createReadStream, DataView.getInt32 (unaligned)', run: stream(mlfDataView) },
        { name: 'readFile-readUint8', description: 'fs.readFile, Buffer.readUint8', run: whole(mlfReadUint8) },
        { name: 'readFile-index', description: 'fs.readFile, data[k]', run: whole(mlfIndex) }
    ]
}
