import { forEachChunk, readWhole } from '../bench/io.js'

/**
 * @param {Buffer} chunk
 * @returns {number}
 */
const countIndex = chunk => {
    let count = 0
    const n = chunk.length >> 3
    for (let i = 0; i < n; ++i) if (chunk[8 * i] === 0x5b) count++
    return count
}

/**
 * @param {Buffer} chunk
 * @returns {number}
 */
const countReadUint8 = chunk => {
    let count = 0
    const n = chunk.length >> 3
    for (let i = 0; i < n; ++i) if (chunk.readUint8(8 * i) === 0x5b) count++
    return count
}

/** @type {import('../bench/types.js').Suite} */
export default {
    name: 'kicker',
    description: 'Count 0x5b kicker records: Buffer.readUint8 vs. index access vs. BigInt reads.',
    origin: 'kicker.js, kicker64.js',
    input: 'edr',
    variants: [
        {
            name: 'stream-readUint8',
            description: 'createReadStream, chunk.readUint8(8 * i)',
            run: async ({ edrPath }) => {
                let count = 0
                await forEachChunk(edrPath, undefined, chunk => { count += countReadUint8(chunk) })
                return count
            }
        },
        {
            name: 'stream-index',
            description: 'createReadStream, chunk[8 * i]',
            run: async ({ edrPath }) => {
                let count = 0
                await forEachChunk(edrPath, undefined, chunk => { count += countIndex(chunk) })
                return count
            }
        },
        {
            name: 'readFile-readUint8',
            description: 'fs.readFile, data.readUint8(8 * i)',
            run: async ({ edrPath }) => countReadUint8(await readWhole(edrPath))
        },
        {
            name: 'readFile-index',
            description: 'fs.readFile, data[8 * i]',
            run: async ({ edrPath }) => countIndex(await readWhole(edrPath))
        },
        {
            name: 'stream-readBigUint64BE',
            description: 'createReadStream, chunk.readBigUint64BE(8 * i) >> 56n',
            run: async ({ edrPath }) => {
                let count = 0
                await forEachChunk(edrPath, undefined, chunk => {
                    const n = chunk.length >> 3
                    for (let i = 0; i < n; ++i) if (chunk.readBigUint64BE(8 * i) >> 56n === 0x5bn) count++
                })
                return count
            }
        }
    ]
}
