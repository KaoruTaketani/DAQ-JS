import { createWriteStream } from 'fs'
import { open, rm, stat, writeFile } from 'fs/promises'
import { join } from 'path'

/**
 * Every variant writes the same zero-filled buffer of ioSizeInMegabytes to its
 * own file in dataDir, returns the resulting file size and deletes the file.
 * @param {string} name
 * @param {(path: string, buf: Buffer) => Promise<void>} write
 * @returns {(context: import('../bench/types.js').Context) => Promise<number>}
 */
const variant = (name, write) => async ({ dataDir, ioSizeInMegabytes }) => {
    const path = join(dataDir, `write-${name}.tmp`),
        buf = Buffer.alloc(ioSizeInMegabytes * 1024 * 1024)
    try {
        await write(path, buf)
        return (await stat(path)).size
    } finally {
        await rm(path, { force: true })
    }
}

/**
 * Issues all positional writes at once (write-3.js, write-4.js).
 * @param {number} len
 * @returns {(path: string, buf: Buffer) => Promise<void>}
 */
const parallel = len => async (path, buf) => {
    const fh = await open(path, 'w')
    try {
        const writes = []
        for (let offset = 0; offset < buf.length; offset += len) writes.push(fh.write(buf, offset, Math.min(len, buf.length - offset), offset))
        await Promise.all(writes)
    } finally {
        await fh.close()
    }
}

/**
 * @param {string} name
 * @param {string} description
 * @param {(path: string, buf: Buffer) => Promise<void>} write
 * @returns {import('../bench/types.js').Variant}
 */
const v = (name, description, write) => ({ name, description, run: variant(name, write) })

/** @type {import('../bench/types.js').Suite} */
export default {
    name: 'write',
    description: 'Write throughput of a zero-filled buffer (size: --io-size). Includes close but not fsync, so it measures the path into the OS cache.',
    origin: 'write.js, write-2.js, write-3.js, write-4.js, write-5.js, drain.js',
    input: 'write',
    variants: [
        v('writeFile', 'fs.writeFile whole buffer', (path, buf) => writeFile(path, buf)),
        v('single-write', 'one fs.write of the whole buffer', async (path, buf) => {
            const fh = await open(path, 'w')
            try {
                let offset = 0
                while (offset < buf.length) offset += (await fh.write(buf, offset, buf.length - offset, offset)).bytesWritten
            } finally {
                await fh.close()
            }
        }),
        v('parallel-64K', 'all 64 KiB positional writes issued at once', parallel(64 * 1024)),
        v('parallel-1K', 'all 1 KiB positional writes issued at once', parallel(1024)),
        v('sequential-64K', '64 KiB writes awaited one after another', async (path, buf) => {
            const fh = await open(path, 'w'),
                len = 64 * 1024
            try {
                for (let offset = 0; offset < buf.length; offset += len) await fh.write(buf, offset, Math.min(len, buf.length - offset))
            } finally {
                await fh.close()
            }
        }),
        v('writeStream-64K', 'createWriteStream, 64 KiB writes honouring backpressure (drain)', (path, buf) => new Promise((resolve, reject) => {
            const s = createWriteStream(path).on('error', reject).on('close', () => resolve()),
                len = 64 * 1024
            let offset = 0
            const pump = () => {
                while (offset < buf.length) {
                    const ok = s.write(buf.subarray(offset, offset + len))
                    offset += len
                    if (!ok) {
                        s.once('drain', pump)
                        return
                    }
                }
                s.end()
            }
            pump()
        }))
    ]
}
