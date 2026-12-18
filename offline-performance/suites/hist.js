import { forEachChunk, readWhole } from '../bench/io.js'

/**
 * 10-bin histogram of left / (left + right) for channel 0; bin 10 holds
 * right === 0 and left + right === 0 is skipped (the old scripts produced
 * NaN / out-of-range indices there).
 */
const bins = 11

/**
 * @param {Buffer} chunk
 * @param {number[]} hist
 */
const histReadUint8 = (chunk, hist) => {
    const n = chunk.length >> 3
    for (let i = 0; i < n; ++i) {
        if (chunk.readUint8(8 * i) === 0x5a) {
            const i4 = chunk.readUint8(8 * i + 4),
                i5 = chunk.readUint8(8 * i + 5),
                i6 = chunk.readUint8(8 * i + 6),
                i7 = chunk.readUint8(8 * i + 7),
                channel = i4 & 0x7,
                left = (i5 << 4) + (i6 >> 4),
                right = ((i6 & 0xf) << 8) + i7
            if (channel === 0 && left + right > 0) hist[Math.floor(left / (left + right) * 10)]++
        }
    }
}

/**
 * @param {Uint8Array} chunk
 * @param {number[]} hist
 */
const histIndex = (chunk, hist) => {
    const n = chunk.length >> 3
    for (let i = 0; i < n; ++i) {
        if (chunk[8 * i] === 0x5a) {
            const i4 = chunk[8 * i + 4],
                i5 = chunk[8 * i + 5],
                i6 = chunk[8 * i + 6],
                i7 = chunk[8 * i + 7],
                channel = i4 & 0x7,
                left = (i5 << 4) + (i6 >> 4),
                right = ((i6 & 0xf) << 8) + i7
            if (channel === 0 && left + right > 0) hist[Math.floor(left / (left + right) * 10)]++
        }
    }
}

/**
 * @param {(chunk: Buffer, hist: number[]) => void} fill
 * @param {() => number[]} newHist
 * @returns {(context: import('../bench/types.js').Context) => Promise<number[]>}
 */
const stream = (fill, newHist) => async ({ edrPath }) => {
    const hist = newHist()
    await forEachChunk(edrPath, undefined, chunk => fill(chunk, hist))
    return Array.from(hist)
}

/**
 * @param {(chunk: Buffer, hist: number[]) => void} fill
 * @param {() => number[]} newHist
 * @returns {(context: import('../bench/types.js').Context) => Promise<number[]>}
 */
const whole = (fill, newHist) => async ({ edrPath }) => {
    const hist = newHist()
    fill(await readWhole(edrPath), hist)
    return Array.from(hist)
}

const newArray = () => new Array(bins).fill(0),
    newTyped = () => /** @type {number[]} */ (/** @type {unknown} */ (new Float64Array(bins)))

/** @type {import('../bench/types.js').Suite} */
export default {
    name: 'hist',
    description: 'Fill a left/(left+right) position histogram for channel 0.',
    origin: 'hist.js, hist-nofunc.js',
    input: 'edr',
    variants: [
        { name: 'stream-readUint8', description: 'createReadStream, Buffer.readUint8, Array histogram', run: stream(histReadUint8, newArray) },
        { name: 'stream-index', description: 'createReadStream, chunk[k], Array histogram', run: stream(histIndex, newArray) },
        { name: 'stream-index-float64', description: 'createReadStream, chunk[k], Float64Array histogram', run: stream(histIndex, newTyped) },
        { name: 'readFile-readUint8', description: 'fs.readFile, Buffer.readUint8, Array histogram', run: whole(histReadUint8, newArray) },
        { name: 'readFile-index', description: 'fs.readFile, data[k], Array histogram', run: whole(histIndex, newArray) }
    ]
}
