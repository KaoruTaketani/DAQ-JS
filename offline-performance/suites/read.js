import { forEachChunk, readWhole } from '../bench/io.js'

/**
 * @param {number | undefined} highWaterMark
 * @returns {(context: import('../bench/types.js').Context) => Promise<number>}
 */
const stream = highWaterMark => async ({ edrPath }) => {
    let bytes = 0
    await forEachChunk(edrPath, highWaterMark, chunk => { bytes += chunk.length })
    return bytes
}

/** @type {import('../bench/types.js').Suite} */
export default {
    name: 'read',
    description: 'Raw read throughput (no processing) of the event file. The file is in the OS page cache after the warm-up read.',
    origin: 'read.js, read-2.js, read-3.js, read-4.js, read-5.js',
    input: 'edr',
    variants: [
        { name: 'readFile', description: 'fs.readFile', run: async ({ edrPath }) => (await readWhole(edrPath)).length },
        { name: 'stream-1K', description: 'createReadStream highWaterMark 1 KiB', run: stream(1024) },
        { name: 'stream-64K', description: 'createReadStream default (64 KiB)', run: stream(undefined) },
        { name: 'stream-1M', description: 'createReadStream highWaterMark 1 MiB', run: stream(1024 * 1024) },
        { name: 'stream-256M', description: 'createReadStream highWaterMark 256 MiB', run: stream(256 * 1024 * 1024) }
    ]
}
