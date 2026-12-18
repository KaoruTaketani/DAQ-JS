import { add32, forEachChunk, readWhole } from '../bench/io.js'
import { decodeBigUint64, decodeDataView, decodeIndex, decodeReadUint8, newEventSums } from '../bench/decode.js'

/**
 * @param {(chunk: Buffer, s: import('../bench/decode.js').EventSums) => void} decode
 * @returns {(context: import('../bench/types.js').Context) => Promise<unknown>}
 */
const stream = decode => async ({ edrPath }) => {
    const s = newEventSums()
    await forEachChunk(edrPath, undefined, chunk => decode(chunk, s))
    return s
}

/**
 * @param {(chunk: Buffer, s: import('../bench/decode.js').EventSums) => void} decode
 * @returns {(context: import('../bench/types.js').Context) => Promise<unknown>}
 */
const whole = decode => async ({ edrPath }) => {
    const s = newEventSums()
    decode(await readWhole(edrPath), s)
    return s
}

/** @type {import('../bench/types.js').Suite} */
export default {
    name: 'event',
    description: 'Decode 0x5a neutron events (time, channel, left, right) with different byte-access methods.',
    origin: 'event.js, event-nofunc.js, event-dataview.js, event64.js, table.js, table-dataview.js',
    input: 'edr',
    variants: [
        { name: 'stream-readUint8', description: 'createReadStream, Buffer.readUint8 per byte', run: stream(decodeReadUint8) },
        { name: 'stream-index', description: 'createReadStream, chunk[k] per byte', run: stream(decodeIndex) },
        { name: 'stream-dataview', description: 'createReadStream, two DataView.getUint32 per record', run: stream(decodeDataView) },
        { name: 'stream-biguint64', description: 'createReadStream, one BigUint64Array element per record', run: stream(decodeBigUint64) },
        { name: 'readFile-readUint8', description: 'fs.readFile, Buffer.readUint8 per byte', run: whole(decodeReadUint8) },
        { name: 'readFile-index', description: 'fs.readFile, data[k] per byte', run: whole(decodeIndex) },
        {
            name: 'stream-index-push-objects',
            description: 'createReadStream, chunk[k], and push one {channel, time, left, right} object per event (event.js)',
            run: async ({ edrPath }) => {
                /** @type {{ channel: number, time: number, left: number, right: number }[]} */
                const events = []
                await forEachChunk(edrPath, undefined, chunk => {
                    const n = chunk.length >> 3
                    for (let i = 0; i < n; ++i) {
                        if (chunk[8 * i] === 0x5a) {
                            const i6 = chunk[8 * i + 6]
                            events.push({
                                channel: chunk[8 * i + 4] & 0x7,
                                time: ((chunk[8 * i + 1] << 16) + (chunk[8 * i + 2] << 8) + chunk[8 * i + 3]) * 25,
                                left: (chunk[8 * i + 5] << 4) + (i6 >> 4),
                                right: ((i6 & 0xf) << 8) + chunk[8 * i + 7]
                            })
                        }
                    }
                })
                const s = newEventSums()
                s.events = events.length
                for (const e of events) {
                    s.time = add32(s.time, e.time)
                    s.channel = add32(s.channel, e.channel)
                    s.left = add32(s.left, e.left)
                    s.right = add32(s.right, e.right)
                }
                return s
            }
        }
    ]
}
