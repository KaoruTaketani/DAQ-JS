import express from 'express';
import { BlockList } from 'net';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import AttributesRouter from './AttributesRouter.js';
import FilesRouter from './FilesRouter.js';
import ForceRouter from './ForceRouter.js';
import HistogramRouter from './HistogramRouter.js';
import HtmlRouter from './HtmlRouter.js';
import ImageRouter from './ImageRouter.js';
import KeysRouter from './KeysRouter.js';
import NumEventsRouter from './NumEventsRouter.js';
import NumWaveformsRouter from './NumWaveformsRouter.js';
import RootRouter from './RootRouter.js';
import TableRouter from './TableRouter.js';
import WaveformRouter from './WaveformRouter.js';
import XYRouter from './XYRouter.js';

const dir = dirname(fileURLToPath(import.meta.url))
const app = express()
const blockList = new BlockList()
// blockList.addRange('0.0.0.0', '255.255.255.255')
blockList.addRange('0.0.0.0', '126.255.255.255', 'ipv4');
blockList.addRange('128.0.0.0', '255.255.255.255', 'ipv4');
blockList.addRange('::', '::0', 'ipv6');
blockList.addRange('::2', 'ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff', 'ipv6');

app.use('/', (req, res, next) => {
  const clientIp = req.ip

  if (clientIp === undefined
    || blockList.check(clientIp)
    || blockList.check(clientIp, 'ipv6')) {
    res.sendStatus(403)
  } else {
    next()
  }
})

app.use('/', RootRouter)
app.use('/', AttributesRouter)
app.use('/', FilesRouter)
app.use('/', KeysRouter)
app.use('/', TableRouter)
app.use('/', NumEventsRouter)
app.use('/', NumWaveformsRouter)
app.use('/', HistogramRouter)
app.use('/', WaveformRouter)
app.use('/', XYRouter)
app.use('/', ImageRouter)
app.use('/', ForceRouter)
app.use('/', HtmlRouter)
app.use('/lib', express.static(resolve(dir, '../lib')))
app.use(express.static(dir))

process.env.hdf5BasePath = resolve(dir, '../../hdf5')
process.env.edrBasePath = resolve(dir, '../../edr')
process.env.jsonBasePath = resolve(dir, '../../BL06/json')
process.env.sigbBasePath = resolve(dir, '../../sigb')
process.env.fcBasePath = resolve(dir, '../../fc')
process.env.xsfBasePath = resolve(dir, '../../xsf')

app.listen(80, () => {
  console.log('Server is running on http://localhost')
})