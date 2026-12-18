import { execFileSync } from 'child_process'
import { arch, availableParallelism, cpus, hostname, platform, release, totalmem } from 'os'

/**
 * Best-effort CPU model name (os.cpus() can be empty in some containers).
 * @returns {string}
 */
const cpuModel = () => {
    const model = cpus()[0]?.model?.trim()
    if (model) return model
    try {
        if (platform() === 'darwin') return execFileSync('sysctl', ['-n', 'machdep.cpu.brand_string']).toString().trim()
    } catch { /* ignore */ }
    return 'unknown'
}

/**
 * Describes the machine and runtime, stored in every report so results from
 * different machines can be compared.
 */
export default () => ({
    hostname: hostname(),
    platform: platform(),
    release: release(),
    arch: arch(),
    cpuModel: cpuModel(),
    logicalCpus: cpus().length,
    availableParallelism: availableParallelism(),
    totalMemoryInGigabytes: Math.round(totalmem() / 2 ** 30 * 10) / 10,
    node: process.versions.node,
    v8: process.versions.v8
})
