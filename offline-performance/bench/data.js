import { closeSync, existsSync, openSync, statSync, writeSync } from 'fs'

/**
 * Deterministic 32-bit PRNG (mulberry32), so every machine generates the
 * byte-identical input file.
 * @param {number} seed
 * @returns {() => number} uniform in [0, 1)
 */
const mulberry32 = seed => () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/**
 * Writes a synthetic NEUNET event file (8-byte big-endian records) that mimics
 * the composition of a real run (`rpmt_run2.edr`: ~97 % 0x5a neutron events on
 * channels 0/1, and one 0x5b kicker + one 0x5c MLF-time record every ~68
 * neutron events).
 *
 * - 0x5a: [5a, t2, t1, t0, ch, L11..L4, L3..L0|R11..R8, R7..R0], time in 25 ns bins
 * - 0x5b: [5b, 0, 0, 0, 0, k2, k1, k0] kicker counter
 * - 0x5c: [5c, m6, ..., m0] MLF time
 * @param {string} path
 * @param {number} sizeInMegabytes
 * @param {number} [seed]
 */
export const generateEDR = (path, sizeInMegabytes, seed = 20230420) => {
    const random = mulberry32(seed),
        totalRecords = Math.floor(sizeInMegabytes * 1024 * 1024 / 8),
        recordsPerBlock = 64 * 1024,
        block = new Uint8Array(8 * recordsPerBlock),
        fd = openSync(path, 'w')
    let written = 0,
        kicker = 0x1cd367,
        mlf = 0x106d37c6a227,
        time = 0
    try {
        while (written < totalRecords) {
            const n = Math.min(recordsPerBlock, totalRecords - written)
            for (let i = 0; i < n; ++i) {
                const o = 8 * i
                if (random() < 1 / 69) {
                    // kicker, immediately followed by MLF time if there is room
                    kicker++
                    time = 0
                    block.set([0x5b, 0, 0, 0, 0, (kicker >> 16) & 0xff, (kicker >> 8) & 0xff, kicker & 0xff], o)
                    if (i + 1 < n) {
                        ++i
                        mlf += 0x51e99
                        const p = 8 * i
                        block[p] = 0x5c
                        for (let j = 1; j < 8; ++j) block[p + j] = Math.floor(mlf / 2 ** (8 * (7 - j))) & 0xff
                    }
                } else {
                    time = Math.min(time + Math.floor(random() * 4000), 2 ** 24 - 1)
                    const left = 1 + Math.floor(random() * 4095),
                        right = 1 + Math.floor(random() * 4095)
                    block[o] = 0x5a
                    block[o + 1] = (time >> 16) & 0xff
                    block[o + 2] = (time >> 8) & 0xff
                    block[o + 3] = time & 0xff
                    block[o + 4] = random() < 0.5 ? 0 : 1
                    block[o + 5] = left >> 4
                    block[o + 6] = ((left & 0xf) << 4) | (right >> 8)
                    block[o + 7] = right & 0xff
                }
            }
            writeSync(fd, block, 0, 8 * n)
            written += n
        }
    } finally {
        closeSync(fd)
    }
}

/**
 * Generates the synthetic file unless one of the right size already exists.
 * @param {string} path
 * @param {number} sizeInMegabytes
 * @returns {boolean} true when the file was (re)generated
 */
export const ensureEDR = (path, sizeInMegabytes) => {
    const expected = 8 * Math.floor(sizeInMegabytes * 1024 * 1024 / 8)
    if (existsSync(path) && statSync(path).size === expected) return false
    generateEDR(path, sizeInMegabytes)
    return true
}
