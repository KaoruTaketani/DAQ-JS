import { createReadStream } from 'fs'
import { readFile } from 'fs/promises'

/**
 * Streams a file and calls `onChunk` for each chunk.
 * @param {string} path
 * @param {number | undefined} highWaterMark undefined = Node's default (64 KiB)
 * @param {(chunk: Buffer) => void} onChunk
 * @returns {Promise<void>}
 */
export const forEachChunk = (path, highWaterMark, onChunk) => new Promise((resolve, reject) => {
    createReadStream(path, highWaterMark === undefined ? {} : { highWaterMark })
        .on('data', chunk => onChunk(/** @type {Buffer} */(chunk)))
        .on('error', reject)
        .on('close', resolve)
})

/**
 * Reads a whole file at once.
 * @param {string} path
 * @returns {Promise<Buffer>}
 */
export const readWhole = path => readFile(path)

/**
 * Adds to a 32-bit wrapping checksum, so checksums stay exact integers on
 * every machine regardless of file size.
 * @param {number} acc
 * @param {number} value
 * @returns {number}
 */
export const add32 = (acc, value) => (acc + value) >>> 0
