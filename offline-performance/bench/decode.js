import { add32 } from './io.js'

/**
 * Checksums of the decoded neutron (0x5a) events. Accumulating every field
 * keeps V8 from eliminating the decoding as dead code (the old scratch scripts
 * computed `time`, `left`, ... into unused constants) and lets the runner
 * check that all implementations decode the same values.
 * @typedef {{ events: number, time: number, channel: number, left: number, right: number }} EventSums
 */

/** @returns {EventSums} */
export const newEventSums = () => ({ events: 0, time: 0, channel: 0, left: 0, right: 0 })

/**
 * Decodes with Buffer.readUint8 (event.js, hist.js).
 * @param {Buffer} chunk
 * @param {EventSums} s
 */
export const decodeReadUint8 = (chunk, s) => {
    const n = chunk.length >> 3
    for (let i = 0; i < n; ++i) {
        if (chunk.readUint8(8 * i) === 0x5a) {
            const i1 = chunk.readUint8(8 * i + 1),
                i2 = chunk.readUint8(8 * i + 2),
                i3 = chunk.readUint8(8 * i + 3),
                i4 = chunk.readUint8(8 * i + 4),
                i5 = chunk.readUint8(8 * i + 5),
                i6 = chunk.readUint8(8 * i + 6),
                i7 = chunk.readUint8(8 * i + 7)
            s.events++
            s.time = add32(s.time, ((i1 << 16) + (i2 << 8) + i3) * 25) /** time bin is 25 nsec */
            s.channel = add32(s.channel, i4 & 0x7)
            s.left = add32(s.left, (i5 << 4) + (i6 >> 4))
            s.right = add32(s.right, ((i6 & 0xf) << 8) + i7)
        }
    }
}

/**
 * Decodes with typed-array index access (event-nofunc.js, hist-nofunc.js).
 * @param {Uint8Array} chunk
 * @param {EventSums} s
 */
export const decodeIndex = (chunk, s) => {
    const n = chunk.length >> 3
    for (let i = 0; i < n; ++i) {
        if (chunk[8 * i] === 0x5a) {
            const i1 = chunk[8 * i + 1],
                i2 = chunk[8 * i + 2],
                i3 = chunk[8 * i + 3],
                i4 = chunk[8 * i + 4],
                i5 = chunk[8 * i + 5],
                i6 = chunk[8 * i + 6],
                i7 = chunk[8 * i + 7]
            s.events++
            s.time = add32(s.time, ((i1 << 16) + (i2 << 8) + i3) * 25)
            s.channel = add32(s.channel, i4 & 0x7)
            s.left = add32(s.left, (i5 << 4) + (i6 >> 4))
            s.right = add32(s.right, ((i6 & 0xf) << 8) + i7)
        }
    }
}

const mask24 = 2 ** 24 - 1,
    mask12 = 2 ** 12 - 1

/**
 * Decodes two big-endian 32-bit words per record with DataView (event-dataview.js).
 * @param {Uint8Array} chunk
 * @param {EventSums} s
 */
export const decodeDataView = (chunk, s) => {
    const view = new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength),
        n = chunk.length >> 3
    for (let i = 0; i < n; ++i) {
        if (chunk[8 * i] === 0x5a) {
            const hi = view.getUint32(8 * i, false),
                lo = view.getUint32(8 * i + 4, false)
            s.events++
            s.time = add32(s.time, (hi & mask24) * 25)
            s.channel = add32(s.channel, (lo >>> 24) & 0x7)
            s.left = add32(s.left, (lo >>> 12) & mask12)
            s.right = add32(s.right, lo & mask12)
        }
    }
}

/**
 * Decodes one native 64-bit word per record with BigUint64Array (event64.js).
 * The array is little-endian on all supported platforms, so byte k of the
 * record is bits 8k..8k+7. (The old event64.js got this bit mapping wrong;
 * the consistency check now catches that kind of error.)
 * Requires chunk.byteOffset % 8 === 0, which holds for fs.readFile and
 * createReadStream buffers.
 * @param {Uint8Array} chunk
 * @param {EventSums} s
 */
export const decodeBigUint64 = (chunk, s) => {
    const arr = new BigUint64Array(chunk.buffer, chunk.byteOffset, chunk.length >> 3)
    for (let i = 0; i < arr.length; ++i) {
        const v = arr[i]
        if ((v & 0xffn) === 0x5an) {
            const b1 = (v >> 8n) & 0xffn,
                b2 = (v >> 16n) & 0xffn,
                b3 = (v >> 24n) & 0xffn,
                b4 = (v >> 32n) & 0xffn,
                b5 = (v >> 40n) & 0xffn,
                b6 = (v >> 48n) & 0xffn,
                b7 = v >> 56n
            s.events++
            s.time = add32(s.time, Number((b1 << 16n) | (b2 << 8n) | b3) * 25)
            s.channel = add32(s.channel, Number(b4 & 0x7n))
            s.left = add32(s.left, Number((b5 << 4n) | (b6 >> 4n)))
            s.right = add32(s.right, Number(((b6 & 0xfn) << 8n) | b7))
        }
    }
}
