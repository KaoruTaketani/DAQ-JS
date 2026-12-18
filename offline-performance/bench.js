/**
 * Systematic benchmark of the offline event-processing implementations.
 *
 *     node bench.js [--suites count,event] [--variants stream-index,...]
 *                   [--repeat 5] [--warmup 1] [--size 100] [--io-size 256]
 *                   [--edr /path/to/file.edr] [--label my-machine]
 *
 * Runs every variant of every suite --repeat times, each run in a fresh node
 * process, round-robin over the variants so slow drifts (thermal throttling,
 * background load) hit all variants alike. Checks that all variants of a suite
 * return the same result, then writes
 *
 *     reports/<label>.json   raw times + machine description
 *     reports/<label>.md     human-readable report for this machine
 *     reports/SUMMARY.md     all machines side by side (see compare.js)
 *
 * Commit reports/ so runs from different machines end up in one place.
 */
import { execFile } from 'child_process'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'fs'
import { basename, join } from 'path'
import { parseArgs, promisify } from 'util'
import { ensureEDR } from './bench/data.js'
import describeMachine from './bench/machine.js'
import computeStats from './bench/stats.js'
import { writeSummary } from './compare.js'
import allSuites from './suites/index.js'

const here = import.meta.dirname,
    run = promisify(execFile)

const { values: args } = parseArgs({
    options: {
        suites: { type: 'string' },
        variants: { type: 'string' },
        repeat: { type: 'string', default: '5' },
        warmup: { type: 'string', default: '1' },
        size: { type: 'string', default: '100' },
        'io-size': { type: 'string', default: '256' },
        edr: { type: 'string' },
        label: { type: 'string' },
        help: { type: 'boolean', short: 'h' }
    }
})

if (args.help) {
    console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^\/\*\*|^ \* ?/gm, ''))
    process.exit(0)
}

/**
 * @param {string | undefined} list
 * @returns {string[] | undefined}
 */
const split = list => list?.split(',').map(s => s.trim()).filter(Boolean)

const repeat = Number(args.repeat),
    warmup = Number(args.warmup),
    sizeInMegabytes = Number(args.size),
    ioSizeInMegabytes = Number(args['io-size']),
    suiteNames = split(args.suites),
    variantNames = split(args.variants),
    machine = describeMachine(),
    label = (args.label ?? `${machine.hostname.split('.')[0]}-node${machine.node.split('.')[0]}`).replace(/[^\w.-]+/g, '_'),
    dataDir = join(here, 'data'),
    reportsDir = join(here, 'reports')

for (const [name, value] of Object.entries({ repeat, warmup, size: sizeInMegabytes, 'io-size': ioSizeInMegabytes })) {
    if (!Number.isFinite(value) || value < (name === 'warmup' ? 0 : 1)) throw new Error(`invalid --${name}`)
}
const suites = allSuites.filter(s => !suiteNames || suiteNames.includes(s.name))
if (suites.length === 0) throw new Error(`no suite matches --suites; available: ${allSuites.map(s => s.name).join(', ')}`)

mkdirSync(dataDir, { recursive: true })
mkdirSync(reportsDir, { recursive: true })

// input file: synthetic (identical on every machine) unless --edr is given
let edrPath
if (args.edr) {
    edrPath = args.edr
    console.log(`input: ${edrPath}`)
} else {
    edrPath = join(dataDir, `synthetic-${sizeInMegabytes}MB.edr`)
    console.log(ensureEDR(edrPath, sizeInMegabytes) ? `generated ${edrPath}` : `input: ${edrPath}`)
}
const edrSizeInBytes = statSync(edrPath).size
// warm the OS page cache so the first variant is not penalized by disk reads
readFileSync(edrPath)

/** @type {import('./bench/types.js').Context} */
const context = { edrPath, edrSizeInBytes, dataDir, ioSizeInMegabytes }

/**
 * @param {string} suite
 * @param {string} variant
 * @returns {Promise<{ ms: number, result: unknown }>}
 */
const runOnce = async (suite, variant) => {
    const { stdout } = await run(process.execPath, [join(here, 'run-variant.js'), suite, variant, JSON.stringify(context)], { maxBuffer: 16 * 1024 * 1024 })
    return JSON.parse(stdout.trim().split('\n').at(-1) ?? '')
}

const startedAt = new Date()
const suiteReports = []
for (const suite of suites) {
    const variants = suite.variants.filter(v => !variantNames || variantNames.includes(v.name))
    if (variants.length === 0) continue
    console.log(`\n# ${suite.name}: ${suite.description}`)
    /** @type {Map<string, { times: number[], results: string[], error?: string }>} */
    const runs = new Map(variants.map(v => [v.name, { times: [], results: [] }]))
    for (let r = -warmup; r < repeat; ++r) {
        for (const variant of variants) {
            const entry = /** @type {{ times: number[], results: string[], error?: string }} */ (runs.get(variant.name))
            if (entry.error) continue
            try {
                const { ms, result } = await runOnce(suite.name, variant.name)
                entry.results.push(JSON.stringify(result))
                if (r >= 0) entry.times.push(ms)
                process.stdout.write(`  ${r < 0 ? 'warmup' : `run ${r + 1}/${repeat}`}  ${variant.name.padEnd(28)} ${ms.toFixed(1).padStart(10)} ms\n`)
            } catch (e) {
                entry.error = String(/** @type {Error} */(e).message ?? e).split('\n').slice(0, 5).join(' ')
                console.log(`  FAILED ${variant.name}: ${entry.error}`)
            }
        }
    }
    const bytes = suite.input === 'write' ? ioSizeInMegabytes * 1024 * 1024 : edrSizeInBytes
    // the reference result is the most common one among the variants
    const tally = new Map()
    for (const { results } of runs.values()) if (results[0] !== undefined) tally.set(results[0], (tally.get(results[0]) ?? 0) + 1)
    const reference = [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
    const variantReports = variants.map(v => {
        const { times, results, error } = /** @type {{ times: number[], results: string[], error?: string }} */ (runs.get(v.name))
        const stable = results.every(x => x === results[0]),
            consistent = !error && stable && results[0] === reference
        const stats = times.length ? computeStats(times) : undefined
        return {
            name: v.name,
            description: v.description,
            ...(error ? { error } : {}),
            times,
            ...(stats ?? {}),
            megabytesPerSecond: stats ? bytes / 1024 / 1024 / (stats.median / 1000) : undefined,
            result: results[0] === undefined ? undefined : JSON.parse(results[0]),
            consistent
        }
    })
    const passed = variantReports.every(v => v.consistent)
    console.log(`  results ${passed ? 'consistent' : 'INCONSISTENT'}: ${reference}`)
    suiteReports.push({ name: suite.name, description: suite.description, origin: suite.origin, input: suite.input, bytes, passed, reference: reference === undefined ? undefined : JSON.parse(reference), variants: variantReports })
}

const report = {
    label,
    startedAt: startedAt.toISOString(),
    durationInSeconds: (Date.now() - startedAt.getTime()) / 1000,
    machine,
    config: {
        repeat,
        warmup,
        input: args.edr ? basename(edrPath) : `synthetic ${sizeInMegabytes} MB`,
        edrSizeInBytes,
        ioSizeInMegabytes
    },
    suites: suiteReports
}

/**
 * @param {number | undefined} x
 * @param {number} [digits]
 */
const fmt = (x, digits = 1) => x === undefined ? '–' : x.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })

const md = [
    `# Benchmark report: ${label}`,
    '',
    `${report.startedAt} · ${fmt(report.durationInSeconds, 0)} s`,
    '',
    '| machine | |',
    '|---|---|',
    ...Object.entries(machine).map(([k, v]) => `| ${k} | ${v} |`),
    '',
    `Input: ${report.config.input} (${fmt(edrSizeInBytes / 2 ** 20)} MiB), write size ${ioSizeInMegabytes} MiB, ${repeat} timed runs + ${warmup} warm-up, each in a fresh process. Times in ms (median ± stdev); ×best is the median relative to the fastest variant.`,
    ''
]
for (const s of suiteReports) {
    const best = Math.min(...s.variants.map(v => v.median ?? Infinity))
    md.push(
        `## ${s.name} ${s.passed ? '✅' : '❌ results differ'}`,
        '',
        `${s.description} (replaces ${s.origin})`,
        '',
        '| variant | median ms | ± | min ms | MiB/s | ×best | result | description |',
        '|---|--:|--:|--:|--:|--:|:-:|---|',
        ...s.variants.map(v => `| ${v.name} | ${fmt(v.median)} | ${fmt(v.stdev)} | ${fmt(v.min)} | ${fmt(v.megabytesPerSecond, 0)} | ${v.median === undefined ? '–' : fmt(v.median / best, 2)} | ${v.consistent ? 'ok' : `**${v.error ? 'error' : 'differs'}**`} | ${v.description}${v.error ? ` — ${v.error}` : ''} |`),
        '',
        `Reference result: \`${JSON.stringify(s.reference)}\``,
        ''
    )
}

const jsonPath = join(reportsDir, `${label}.json`)
writeFileSync(jsonPath, JSON.stringify(report, null, 2) + '\n')
writeFileSync(join(reportsDir, `${label}.md`), md.join('\n'))
writeSummary(reportsDir)
console.log(`\nwrote ${jsonPath}, ${label}.md and SUMMARY.md in ${reportsDir}`)
if (suiteReports.some(s => !s.passed)) process.exitCode = 1
