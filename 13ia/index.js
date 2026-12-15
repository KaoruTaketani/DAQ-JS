import Channel1PulseListener from './Channel1PulseListener.js'
import Channel2PulseListener from './Channel2PulseListener.js'
import TCPQueue from './TCPQueue.js'
import Variables from './Variables.js'

const variables = new Variables()

new Channel1PulseListener(variables)
new Channel2PulseListener(variables)

variables.tcpQueue.assign(new TCPQueue(3004, 'localhost', variables.response))
variables.channel1Request.assign('pulse?:A:5')
variables.channel2Request.assign('pulse?:A:6')
