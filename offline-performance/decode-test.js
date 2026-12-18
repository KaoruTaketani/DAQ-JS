// Unit tests for the record layout and the decoders (replaces the manual byte-order
// checks in table.js / table-dataview.js). Run: node --test offline-performance/
import { deepStrictEqual, strictEqual } from 'assert'
import { mkdtempSync, readFileSync, rmSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'
import test from 'node:test'
import { generateEDR } from './bench/data.js'
import { decodeBigUint64, decodeDataView, decodeIndex, decodeReadUint8, newEventSums } from './bench/decode.js'
import suites from './suites/index.js'

// first neutron record of rpmt_run2.edr: 5a 23 60 80 01 1f 05 f4
const record = Buffer.from([0x5a, 0x23, 0x60, 0x80, 0x01, 0x1f, 0x05, 0xf4]),
    expected = {
        events: 1,
        time: 0x236080 * 25,
        channel: 1,
        left: 0x1f0,
        right: 0x5f4
    },
    // a kicker and an MLF-time record that must be ignored by the decoders
    others = Buffer.from([0x5b, 0, 0, 0, 0, 0x1c, 0xd3, 0x67, 0x5c, 0x00, 0x10, 0x6d, 0x37, 0xc6, 0xa2, 0x27])

/** @type {[string, (chunk: Buffer, s: import('./bench/decode.js').EventSums) => void][]} */
const decoders = [['readUint8', decodeReadUint8], ['index', decodeIndex], ['dataview', decodeDataView], ['biguint64', decodeBigUint64]]

for (const [name, decode] of decoders) {
    test(`${name} decodes a known neutron record`, () => {
        // copy into a fresh 8-byte-aligned buffer, as BigUint64Array needs
        const chunk = Buffer.from(new Uint8Array(Buffer.concat([record, others])))
        const s = newEventSums()
        decode(chunk, s)
        deepStrictEqual(s, expected)
    })
}

test('synthetic data is deterministic and every suite agrees on it', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'offline-performance-')),
        a = join(dir, 'a.edr'),
        b = join(dir, 'b.edr')
    try {
        generateEDR(a, 1)
        generateEDR(b, 1)
        strictEqual(Buffer.compare(readFileSync(a), readFileSync(b)), 0)
        /** @type {import('./bench/types.js').Context} */
        const context = { edrPath: a, edrSizeInBytes: 1024 * 1024, dataDir: dir, ioSizeInMegabytes: 1 }
        for (const suite of suites) {
            const results = []
            for (const variant of suite.variants) results.push([variant.name, JSON.stringify(await variant.run(context))])
            for (const [name, result] of results) strictEqual(result, results[0][1], `${suite.name}/${name} differs from ${results[0][0]}`)
        }
    } finally {
        rmSync(dir, { recursive: true, force: true })
    }
})
