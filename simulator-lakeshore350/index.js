// Lake Shore Model 350 temperature controller simulator.
// Speaks the 350's Ethernet protocol: TCP port 7777, commands terminated by
// CR/LF, several commands per line separated by ';', set commands give no reply.
// A simple thermal model (heat capacity + link to a cold bath) is driven by the
// simulated heater outputs, so closed-loop PID control and setpoint ramps behave
// plausibly. The models are matlab-like: each input is a plant
// c2d(ss(...), Ts), each heater a pid(...), and the closed loop is
// feedback(series(series(C, wattsPerPercent), G), 1) while the heater is within
// 0 to 100 %; when it saturates the plant is driven by the clamped heater instead.
import { Server } from 'net'
import pid from '../lib/pid.js'
import ss from '../lib/ss.js'
import c2d from '../lib/c2d.js'
import series from '../lib/series.js'
import feedback from '../lib/feedback.js'
import clip from '../lib/clip.js'

const port = 7777
const dtInSeconds = 0.1
const bathTemperatureInKelvins = 4
/** heater power at range 5 (range n gives 10^(n-5) of it) */
const maxPowersInWatts = [75, 1]

/**
 * @typedef {Object} Input
 * @property {number} temperatureInKelvins
 * @property {number} heatCapacityInJoulesPerKelvin
 * @property {number} conductanceInWattsPerKelvin
 */
/** @type {Map<string, Input>} */
const inputs = new Map()
inputs.set('A', { temperatureInKelvins: 300, heatCapacityInJoulesPerKelvin: 2.5, conductanceInWattsPerKelvin: 0.25 })
inputs.set('B', { temperatureInKelvins: 300, heatCapacityInJoulesPerKelvin: 0.05, conductanceInWattsPerKelvin: 0.004 })
inputs.set('C', { temperatureInKelvins: 300, heatCapacityInJoulesPerKelvin: 5, conductanceInWattsPerKelvin: 0.1 })
inputs.set('D', { temperatureInKelvins: 300, heatCapacityInJoulesPerKelvin: 5, conductanceInWattsPerKelvin: 0.1 })

/**
 * @typedef {Object} Output
 * @property {number} mode 0: off, 1: closed loop PID, 3: open loop (others act as off)
 * @property {string} input controlling input, 'A' to 'D'
 * @property {number} powerUpEnable
 * @property {number} range 0: off, 1 to 5
 * @property {number} setpointInKelvins setpoint in use (moves during a ramp)
 * @property {number} targetSetpointInKelvins setpoint last commanded
 * @property {number} rampEnable
 * @property {number} rampRateInKelvinsPerMinute 0 means unlimited
 * @property {number} p proportional gain
 * @property {number} i integral (reset) in repeats per minute
 * @property {number} d derivative (rate) in seconds
 * @property {import('../lib/pid.js').PID} controller
 * @property {number[] | undefined} controllerState states of ss(controller), [integrator; derivative]; undefined resets the loop
 * @property {number} manualOutputInPercent
 * @property {number} heaterOutputInPercent
 */
/** @type {Output[]} */
const outputs = ['A', 'B'].map(input => ({
    mode: 1, input, powerUpEnable: 0, range: 0,
    setpointInKelvins: 300, targetSetpointInKelvins: 300,
    rampEnable: 0, rampRateInKelvinsPerMinute: 10,
    p: 50, i: 20, d: 0,
    controller: pid(0, 0, 0, 0, dtInSeconds, { IFormula: 'BackwardEuler', DFormula: 'BackwardEuler' }),
    controllerState: undefined,
    manualOutputInPercent: 0, heaterOutputInPercent: 0,
}))

/**
 * Lake Shore heater output = P (e + I/60 ∫e dt + D de/dt), so in the parallel form of pid
 * Kp = P, Ki = P I / 60 and Kd = P D.
 * @param {Output} output
 */
const setGains = output => {
    output.controller.Kp = output.p
    output.controller.Ki = output.p * output.i / 60
    output.controller.Kd = output.p * output.d
}
outputs.forEach(setGains)

const resetOutputs = () => {
    for (const output of outputs) {
        Object.assign(output, {
            mode: 1, range: 0, rampEnable: 0, rampRateInKelvinsPerMinute: 10,
            p: 50, i: 20, d: 0, manualOutputInPercent: 0, heaterOutputInPercent: 0,
        })
        setGains(output)
        output.controllerState = undefined
    }
}

/**
 * Discrete-time plant from heater power in W to the temperature above the bath in K:
 * C dT/dt = P - G T, sampled with a zero-order hold.
 * @param {Input} input
 * @returns {import('../lib/ss.js').SS}
 */
const plant = input => {
    const C = input.heatCapacityInJoulesPerKelvin
    const G = input.conductanceInWattsPerKelvin
    return c2d(ss([[-G / C]], [[1 / C]], [[1]], [[0]]), dtInSeconds, 'zoh')
}

/**
 * @param {Output} output
 * @returns {number}
 */
const wattsPerPercent = output => output.range === 0 ? 0
    : maxPowersInWatts[outputs.indexOf(output)] * 10 ** (output.range - 5) / 100

/**
 * @param {Output} output
 * @returns {boolean}
 */
const isHeating = output => output.range !== 0 && (output.mode === 1 || output.mode === 3)

setInterval(() => {
    /** @type {Map<string, number>} heater powers of inputs stepped in open loop */
    const powers = new Map()
    /** @type {Set<string>} inputs stepped by a closed loop */
    const closedInputs = new Set()
    for (const output of outputs) {
        if (output.rampEnable && output.rampRateInKelvinsPerMinute > 0) {
            const step = output.rampRateInKelvinsPerMinute / 60 * dtInSeconds
            const difference = output.targetSetpointInKelvins - output.setpointInKelvins
            output.setpointInKelvins += clip(difference, -step, step)
        } else {
            output.setpointInKelvins = output.targetSetpointInKelvins
        }
        const input = inputs.get(output.input)
        if (input === undefined || !isHeating(output) || output.mode !== 1) {
            // restart the loop cleanly when it is closed again
            output.controllerState = undefined
            output.heaterOutputInPercent = input !== undefined && isHeating(output) ? output.manualOutputInPercent : 0
            powers.set(output.input, (powers.get(output.input) ?? 0) + wattsPerPercent(output) * output.heaterOutputInPercent)
            continue
        }

        const error = output.setpointInKelvins - input.temperatureInKelvins
        // controller K: u = C x + D e, x[k+1] = A x + B e
        const K = ss(output.controller)
        const xc = output.controllerState ?? [0, 0]
        const percent = K.C[0][0] * xc[0] + K.C[0][1] * xc[1] + K.D[0][0] * error
        const controllerState = K.A.map((row, i) => row[0] * xc[0] + row[1] * xc[1] + K.B[i][0] * error)
        const heaterOutputInPercent = clip(percent, 0, 100)
        const isSaturated = heaterOutputInPercent !== percent
        const isAlone = outputs.every(other => other === output || other.input !== output.input || !isHeating(other))
        if (!isSaturated && isAlone) {
            // linear: step controller and plant together as the closed loop
            const G = plant(input)
            const T = feedback(series(series(output.controller, wattsPerPercent(output)), G), 1)
            // closed loop T: x[k+1] = A x + B r with x = [controller states; plant state]
            const x = [...xc, input.temperatureInKelvins - bathTemperatureInKelvins]
            const r = output.setpointInKelvins - bathTemperatureInKelvins
            const next = T.A.map((row, i) => row.reduce((sum, a, j) => sum + a * x[j], T.B[i][0] * r))
            output.controllerState = next.slice(0, 2)
            input.temperatureInKelvins = next[2] + bathTemperatureInKelvins
            output.heaterOutputInPercent = percent
            closedInputs.add(output.input)
            continue
        }

        // saturated (or sharing the input with another heater): clamp the heater and
        // hold the integrator (clamping anti-windup), the derivative filter goes on
        output.heaterOutputInPercent = heaterOutputInPercent
        output.controllerState = isSaturated ? [xc[0], controllerState[1]] : controllerState
        powers.set(output.input, (powers.get(output.input) ?? 0) + wattsPerPercent(output) * output.heaterOutputInPercent)
    }
    for (const [name, input] of inputs) {
        if (closedInputs.has(name)) {
            continue
        }
        // plant G: x[k+1] = A x + B P with x = temperature above the bath
        const G = plant(input)
        const x = input.temperatureInKelvins - bathTemperatureInKelvins
        input.temperatureInKelvins = G.A[0][0] * x + G.B[0][0] * (powers.get(name) ?? 0) + bathTemperatureInKelvins
    }
}, dtInSeconds * 1000)

/**
 * @param {number} value
 * @param {number} digits
 * @returns {string}
 */
const signed = (value, digits) => (value < 0 ? '-' : '+') + Math.abs(value).toFixed(digits)

/**
 * @param {string} argument
 * @returns {Output | undefined}
 */
const getOutput = argument => outputs[parseInt(argument) - 1]

/**
 * @param {string} argument
 * @returns {number | undefined}
 */
const reading = argument => {
    const input = inputs.get(argument.trim().toUpperCase())
    if (input === undefined) {
        return undefined
    }
    return input.temperatureInKelvins + (Math.random() - 0.5) * 0.002
}

/**
 * Handles one command. Returns the reply of a query, or undefined.
 * @param {string} command
 * @returns {string | undefined}
 */
const handle = command => {
    const match = command.trim().match(/^(\*?[A-Za-z]+\??)\s*(.*)$/)
    if (match === null) {
        return undefined
    }
    const name = match[1].toUpperCase()
    const args = match[2].split(',').map(arg => arg.trim())
    const output = getOutput(args[0])
    /** @param {number} index */
    const numberAt = index => parseFloat(args[index])
    switch (name) {
        case '*IDN?':
            return 'LSCI,MODEL350,SIM0000/#######,1.0'
        case '*RST':
            resetOutputs()
            return undefined
        case '*CLS':
            return undefined
        case '*OPC?':
            return '1'
        case '*TST?':
            return '0'
        case 'KRDG?': {
            if (args[0] === '0') {
                return [...inputs.keys()].map(key => signed(reading(key) ?? 0, 3)).join(',')
            }
            const value = reading(args[0])
            return value === undefined ? undefined : signed(value, 3)
        }
        case 'CRDG?': {
            const value = reading(args[0])
            return value === undefined ? undefined : signed(value - 273.15, 3)
        }
        case 'SRDG?': {
            // pretend all inputs are platinum-like sensors: ohms ~ temperature
            const value = reading(args[0])
            return value === undefined ? undefined : signed(value * 100 / 273.15, 4)
        }
        case 'RDGST?':
            return inputs.has(args[0].toUpperCase()) ? '000' : undefined
        case 'SETP':
            if (output && !Number.isNaN(numberAt(1))) {
                output.targetSetpointInKelvins = numberAt(1)
            }
            return undefined
        case 'SETP?':
            return output ? signed(output.setpointInKelvins, 3) : undefined
        case 'RANGE':
            if (output && [0, 1, 2, 3, 4, 5].includes(numberAt(1))) {
                output.range = numberAt(1)
                output.controllerState = undefined
            }
            return undefined
        case 'RANGE?':
            return output ? output.range.toString() : undefined
        case 'HTR?':
            return output ? signed(output.heaterOutputInPercent, 1) : undefined
        case 'PID':
            if (output) {
                output.p = Number.isNaN(numberAt(1)) ? output.p : numberAt(1)
                output.i = Number.isNaN(numberAt(2)) ? output.i : numberAt(2)
                output.d = Number.isNaN(numberAt(3)) ? output.d : numberAt(3)
                setGains(output)
            }
            return undefined
        case 'PID?':
            return output ? `${signed(output.p, 1)},${signed(output.i, 1)},${signed(output.d, 0)}` : undefined
        case 'RAMP':
            if (output) {
                output.rampEnable = numberAt(1) ? 1 : 0
                output.rampRateInKelvinsPerMinute = Number.isNaN(numberAt(2)) ? output.rampRateInKelvinsPerMinute : numberAt(2)
            }
            return undefined
        case 'RAMP?':
            return output ? `${output.rampEnable},${signed(output.rampRateInKelvinsPerMinute, 1)}` : undefined
        case 'RAMPST?':
            return output ? (output.setpointInKelvins !== output.targetSetpointInKelvins ? '1' : '0') : undefined
        case 'OUTMODE':
            if (output) {
                output.mode = Number.isNaN(numberAt(1)) ? output.mode : numberAt(1)
                const input = 'ABCD'[numberAt(2) - 1]
                output.input = input ?? output.input
                output.powerUpEnable = numberAt(3) ? 1 : 0
            }
            return undefined
        case 'OUTMODE?':
            return output ? `${output.mode},${'ABCD'.indexOf(output.input) + 1},${output.powerUpEnable}` : undefined
        case 'MOUT':
            if (output && !Number.isNaN(numberAt(1))) {
                output.manualOutputInPercent = clip(numberAt(1), 0, 100)
            }
            return undefined
        case 'MOUT?':
            return output ? signed(output.manualOutputInPercent, 2) : undefined
        default:
            console.log(`unknown command: ${command}`)
            return undefined
    }
}

const server = new Server({})
server.maxConnections = 1
server.on('connection', socket => {
    console.log('connection')
    socket.setEncoding('utf8')
    let buffer = ''
    socket.on('data', (/** @type {string} */data) => {
        buffer += data
        const lines = buffer.split(/\r?\n/)
        buffer = lines.pop() ?? ''
        for (const line of lines) {
            if (line.trim() === '') {
                continue
            }
            console.log(`data: ${line}`)
            // replies of several queries on one line are joined by ';'
            const replies = line.split(';').map(handle).filter(reply => reply !== undefined)
            if (replies.length > 0) {
                socket.write(`${replies.join(';')}\r\n`)
            }
        }
    }).on('close', () => {
        console.log('close')
    }).on('error', error => {
        console.log(error.message)
    })
}).listen(port, () => {
    console.log(`Lake Shore 350 simulator listening on port ${port}`)
})
