# A Data Acquisition System using JavaScript

## Contents

[01 JavaScript](./01/README.md)

[02 Node.js](./02/README.md)

[03 HTTP](./03/README.md)

[04 setInterval](./04/README.md)

[05 WebSocket](./05/README.md)

[06 Client](./06/README.md)

[07 Listenable](./07/README.md)

[08 Operator](./08/README.md)

[09 Variables](./09/README.md)

[10 Pathnames](./10/README.md)

[11 Element Values](./11/README.md)

[12 Controllable](./12/README.md)

[13 Histogram](./13/README.md)

13.a Client

[13.a.a Download SVG](./13aa/README.md)

[13.a.b Download HDF5](./13ab/README.md)

[13.a.c Multi Page](./13ac/README.md)

13.b Prepend Listener

[13.b.a Add OK](./13ba/README.md)

[13.b.b Add Fail](./13bb/README.md)

[13.b.c Prepend](./13bc/README.md)

13.c Time Series

[13.c.a Time Series](./13ca/README.md)

[13.c.b InfluxDB](./13cb/README.md)

13.d Axes

[13.d.a Limits](./13da/README.md)

[13.d.b Scale](./13db/README.md)

[13.d.c Cursor Coordinate](./13dc/README.md)

[13.d.d Overlay](./13dd/README.md)

[13.d.e Nearest Stairs](./13de/README.md)

13.e API

[13.e.a BlockList](./13ea/README.md)

[13.e.b PUT](./13eb/README.md)

[13.e.c GET](./13ec/README.md)

13.f Image

[13.f.a Img Element](./13fa/README.md)

[13.f.b Canvas Element](./13fb/README.md)

[13.f.c Cursor Value](./13fc/README.md)

[13.f.d Scale](./13fd/README.md)

[13.f.e Limits](./13fe/README.md)

13.g Batch

[13.g.a Preset](./13ga/README.md)

[13.g.b Throttle](./13gb/README.md)

[13.g.c Batch Processor](./13gc/README.md)

[13.g.d Batch Stopper](./13gd/README.md)

[13.g.e Batch Limits](./13ge/README.md)

[13.g.f Batch Editor](./13gf/README.md)

[13.g.g Scanner](./13gg/README.md)

13.h Worker

[13.h.a TCP](./13ha/README.md)

[13.h.b Ring Buffer](./13hb/README.md)

[13.h.c Heavy Work](./13hc/README.md)

[13.h.d Worker](./13hd/README.md)

13.i Pulse Motor

[13.i.a TCP Queue](./13ia/README.md)

[13.i.b VISA Queue](./13ib/README.md)

[13.i.c Pulse Destination](./13ic/README.md)

[13.i.d Stop](./13id/README.md)

[13.i.e Position Destination](./13ie/README.md)

13.j Test

[13.j.a BlockList](./13ja/README.md)

[13.j.b Operator](./13jb/README.md)


## Graph
```mermaid
graph TD;
    histogramBinCounts-->histogramSVGInnerHTML;
    %%histogramBinLimits-->histogramSVGInnerHTML;
    %%httpServer-->elementValues;
    %%httpServer-->webSocketPathnames;
    randomNumberGeneratorDestinationState-->histogramBinCounts;
    randomNumber-->randomNumberInnerText;
    randomNumber-->histogramBinCounts;
    %%randomNumber-->timeSeries;
    %%randomNumberGeneratorDestinationState-->timeSeries;
    randomNumberGeneratorDestinationState-->startTime;
    randomNumberGeneratorDestinationState-->startButtonDisabled;
    randomNumberGeneratorDestinationState-->stopButtonDisabled;
    startTime-->startTimeInnerText;
    %%timeSeries-->timeSeriesSVGInnerHTML;
```
## References
[MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

[Node.js](http://nodejs.org)

[Node.js Design Patterns](https://nodejsdesignpatterns.com)

[ws](https://github.com/websockets/ws)

[h5wasm](https://github.com/usnistgov/h5wasm)

[koffi](https://github.com/Koromix/koffi)

[express](https://expressjs.com)
