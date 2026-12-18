/**
 * Child-process entry used by bench.js: runs ONE variant once in a fresh
 * process (cold JIT, no interference from other variants) and prints
 * `{"ms": ..., "result": ...}` as the last stdout line.
 *
 *     node run-variant.js <suite> <variant> '<context JSON>'
 */
import { performance } from 'perf_hooks'
import suites from './suites/index.js'

const [suiteName, variantName, contextJSON] = process.argv.slice(2),
    suite = suites.find(s => s.name === suiteName),
    variant = suite?.variants.find(v => v.name === variantName)

if (!variant) {
    console.error(`unknown suite/variant: ${suiteName}/${variantName}`)
    process.exit(2)
}

/** @type {import('./bench/types.js').Context} */
const context = JSON.parse(contextJSON)
const start = performance.now()
const result = await variant.run(context)
const ms = performance.now() - start
process.stdout.write(JSON.stringify({ ms, result }) + '\n')
