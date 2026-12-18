# offline-performance

Systematic benchmarks of the ways to read and decode NEUNET event (`.edr`) files in Node.js, comparable across machines.

## Run

```bash
cd DAQ-JS/offline-performance
node --test                    # correctness: decoders vs. a known record, all variants agree
node bench.js                  # all suites, 5 timed runs each, report for this machine
```

Options (`node bench.js -h`):

| option | default | |
|---|---|---|
| `--suites count,event` | all | suites to run (`read`, `write`, `count`, `kicker`, `mlftime`, `event`, `hist`) |
| `--variants a,b` | all | only these variant names |
| `--repeat N` | 5 | timed runs per variant |
| `--warmup N` | 1 | untimed runs per variant first |
| `--size MB` | 100 | size of the synthetic event file |
| `--io-size MB` | 256 | buffer size for the `write` suite |
| `--edr path` | | use a real `.edr` file instead of synthetic data |
| `--label name` | `<host>-node<major>` | report name; reports with the same label are overwritten |

## How it works

- **Same input everywhere.** By default `bench/data.js` generates a deterministic synthetic event file (`data/synthetic-<size>MB.edr`, git-ignored) with the record mix of a real run (~97 % `0x5a` neutron, `0x5b` kicker + `0x5c` MLF time every ~68 events). So timings from different machines are comparable. The file is read once before timing, so it is in the page cache.
- **Suites and variants.** Each file in `suites/` is one question (for example, "how fast can we decode neutron events?"). Its `variants` are the competing implementations. Register new suites in `suites/index.js`.
- **Fresh process per run.** `bench.js` runs every variant in its own `node run-variant.js` process (cold JIT, no cross-talk), round-robin over the variants so drifts affect all alike, and reports min, median, mean, stdev and MiB/s.
- **Results are checked.** Every variant returns a result (counts, checksums of the decoded fields, histogram). The runner flags any variant that disagrees with the others (❌), and exits with code 1. The checksums also keep V8 from optimizing away unused decoded values.

## Reports from several machines

Each run writes `reports/<label>.json` (raw data + machine description) and `reports/<label>.md`, then regenerates `reports/SUMMARY.md` with every machine side by side. To compare machines, run `node bench.js` on each one, commit its `reports/<label>.*`, pull, and run `node compare.js` to rebuild the summary. Use the same `--size`/`--io-size`/Node version, or keep it in mind: the summary lists them per machine.

## Origin

These replace the former one-off scratch scripts. `git log -- offline-performance` has them:

| suite | former scripts |
|---|---|
| read | read.js, read-2…5.js |
| write | write.js, write-2…5.js, drain.js |
| count | count.js, count-watermark.js, count-bit.js, count-parallel.js, count-worker.js |
| kicker | kicker.js, kicker64.js |
| mlftime | mlftime.js |
| event | event.js, event-nofunc.js, event-dataview.js, event64.js; table*.js → `decode-test.js` |
| hist | hist.js, hist-nofunc.js |

## Profiling a single variant

https://nodejs.org/en/learn/getting-started/profiling

```bash
node --prof run-variant.js event stream-index '{"edrPath":"data/synthetic-100MB.edr","edrSizeInBytes":0,"dataDir":"data","ioSizeInMegabytes":256}'
node --prof-process isolate-0xnnnnnnnnnnnn-v8.log > processed.txt
```
