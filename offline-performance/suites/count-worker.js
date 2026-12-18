import { parentPort, workerData } from 'worker_threads'

/** @type {{ shared: SharedArrayBuffer, start: number, end: number }} */
const { shared, start, end } = workerData,
    bytes = new Uint8Array(shared),
    counts = [0, 0, 0, 0]

// local counters, one message at the end (per-event Atomics.add, as in the old
// count-worker.js, serializes the workers on the shared cache line)
for (let i = start; i < end; ++i) {
    switch (bytes[8 * i]) {
        case 0x5a: counts[0]++; break
        case 0x5b: counts[1]++; break
        case 0x5c: counts[2]++; break
        default: counts[3]++
    }
}
parentPort?.postMessage(counts)
