import { statSync, openSync, readSync, closeSync } from 'fs'
import { Worker } from 'worker_threads'
import { availableParallelism } from 'os'
import partition from '../../lib/partition.js'
import { forEachChunk, readWhole } from '../bench/io.js'

/**
 * Counts headers with a switch, the reference implementation.
 * @param {Uint8Array} chunk
 * @param {number[]} counts [0x5a, 0x5b, 0x5c, other]
 */
const countSwitch = (chunk, counts) => {
    const n = chunk.length >> 3
    for (let i = 0; i < n; ++i) {
        switch (chunk[8 * i]) {
            case 0x5a: counts[0]++; break
            case 0x5b: counts[1]++; break
            case 0x5c: counts[2]++; break
            default: counts[3]++
        }
    }
}

/**
 * @param {number | undefined} highWaterMark
 * @returns {(context: import('../bench/types.js').Context) => Promise<number[]>}
 */
const stream = highWaterMark => async ({ edrPath }) => {
    const counts = [0, 0, 0, 0]
    await forEachChunk(edrPath, highWaterMark, chunk => countSwitch(chunk, counts))
    return counts
}

/** @type {import('../bench/types.js').Suite} */
export default {
    name: 'count',
    description: 'Count records by header byte (0x5a neutron / 0x5b kicker / 0x5c MLF time / other).',
    origin: 'count.js, count-watermark.js, count-bit.js, count-parallel.js, count-worker.js',
    input: 'edr',
    variants: [
        {
            name: 'stream-64K-switch',
            description: 'createReadStream (default 64 KiB chunks), switch on header',
            run: stream(undefined)
        },
        {
            name: 'stream-1M-switch',
            description: 'createReadStream highWaterMark 1 MiB',
            run: stream(1024 * 1024)
        },
        {
            name: 'stream-16M-switch',
            description: 'createReadStream highWaterMark 16 MiB',
            run: stream(16 * 1024 * 1024)
        },
        {
            name: 'readFile-switch',
            description: 'fs.readFile whole file, switch on header',
            run: async ({ edrPath }) => {
                const counts = [0, 0, 0, 0]
                countSwitch(await readWhole(edrPath), counts)
                return counts
            }
        },
        {
            name: 'stream-64K-2bit',
            description: 'createReadStream, classify by the two low bits only (valid while only 0x5a/5b/5c occur)',
            run: async ({ edrPath }) => {
                const counts = [0, 0, 0, 0]
                await forEachChunk(edrPath, undefined, chunk => {
                    const n = chunk.length >> 3
                    for (let i = 0; i < n; ++i) {
                        const h = chunk[8 * i]
                        if (h & 0b1) {
                            if (h & 0b10) counts[1]++
                            else counts[3]++
                        } else {
                            if (h & 0b10) counts[0]++
                            else counts[2]++
                        }
                    }
                })
                return counts
            }
        },
        {
            name: 'workers-shared',
            description: 'read into a SharedArrayBuffer, availableParallelism() worker threads count disjoint ranges (worker start-up included)',
            run: async ({ edrPath }) => {
                const size = statSync(edrPath).size,
                    shared = new SharedArrayBuffer(size),
                    bytes = new Uint8Array(shared),
                    fd = openSync(edrPath, 'r')
                try {
                    let offset = 0
                    while (offset < size) offset += readSync(fd, bytes, offset, size - offset, offset)
                } finally {
                    closeSync(fd)
                }
                const records = size >> 3,
                    n = Math.min(availableParallelism(), records - 1),
                    partial = await Promise.all(new Array(n).fill(0).map((_, index) => {
                        const [start, end] = partition(records, n, index)
                        return new Promise((resolve, reject) => {
                            new Worker(new URL('./count-worker.js', import.meta.url), { workerData: { shared, start, end } })
                                .once('message', resolve)
                                .once('error', reject)
                        })
                    }))
                return /** @type {number[][]} */ (partial).reduce((p, c) => p.map((v, i) => v + c[i]), [0, 0, 0, 0])
            }
        }
    ]
}
