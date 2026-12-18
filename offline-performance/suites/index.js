import count from './count.js'
import event from './event.js'
import hist from './hist.js'
import kicker from './kicker.js'
import mlftime from './mlftime.js'
import read from './read.js'
import write from './write.js'

/**
 * All suites, in report order. Register a new suite here.
 * @type {import('../bench/types.js').Suite[]}
 */
export default [read, write, count, kicker, mlftime, event, hist]
