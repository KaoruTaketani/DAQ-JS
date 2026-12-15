import { Server } from 'http'
import HTTPGetHandler from '../13/HTTPGetHandler.js'
import HTTPPutHandler from '../13/HTTPPutHandler.js'
import HTTPServerSetupper from '../13/HTTPServerSetupper.js'
import HTTPUpgradeHandler from '../13/HTTPUpgradeHandler.js'
import Channel1Mover from '../13ic/Channel1Mover.js'
import Channel1PulseUpdater from '../13ic/Channel1PulseUpdater.js'
import Channel2Mover from '../13ic/Channel2Mover.js'
import Channel2PulseUpdater from '../13ic/Channel2PulseUpdater.js'
import PulseMotorTableInnerHTMLMaker from '../13ic/PulseMotorTableInnerHTMLMaker.js'
import PulseMotorStopper from '../13id/PulseMotorStopper.js'
import TCPQueue from '../13ia/TCPQueue.js'
import Variables from './Variables.js'

const variables = new Variables()

new HTTPGetHandler(variables)
new HTTPPutHandler(variables)
new HTTPServerSetupper(variables)
new HTTPUpgradeHandler(variables)
new Channel1PulseUpdater(variables)
new Channel1Mover(variables)
new Channel2PulseUpdater(variables)
new Channel2Mover(variables)
new PulseMotorStopper(variables)
new PulseMotorTableInnerHTMLMaker(variables)

variables.httpServer.assign(new Server())
variables.channel1Destination.assign(Number.NaN)
variables.channel2Destination.assign(Number.NaN)
const queue = new TCPQueue(3004, 'localhost', variables.response)
queue.push('pulse?:A:5')
queue.push('pulse?:A:6')
queue.push('pulse?:B:5')
variables.tcpQueue.assign(queue)
