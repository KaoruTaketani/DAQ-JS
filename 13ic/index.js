import { Server } from 'http'
import HTTPGetHandler from '../13/HTTPGetHandler.js'
import HTTPPutHandler from '../13/HTTPPutHandler.js'
import HTTPServerSetupper from '../13/HTTPServerSetupper.js'
import HTTPUpgradeHandler from '../13/HTTPUpgradeHandler.js'
import TCPQueue from '../13ia/TCPQueue.js'
import Channel1Mover from './Channel1Mover.js'
import Channel1PulseUpdater from './Channel1PulseUpdater.js'
import Channel2Mover from './Channel2Mover.js'
import Channel2PulseUpdater from './Channel2PulseUpdater.js'
import PulseMotorTableInnerHTMLMaker from './PulseMotorTableInnerHTMLMaker.js'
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
new PulseMotorTableInnerHTMLMaker(variables)

variables.httpServer.assign(new Server())
variables.tcpQueue.assign(new TCPQueue(3004, 'localhost', variables.response))
variables.channel1Request.assign('pulse?:A:5')
variables.channel2Request.assign('pulse?:A:6')
variables.channel1Destination.assign(Number.NaN)
variables.channel2Destination.assign(Number.NaN)
