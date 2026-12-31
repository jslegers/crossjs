# Benchmarks

```sh
npm run bench                                 # all cases, with a native Node ratio
npm run bench -- --filter=buffer              # a subset
npm run bench -- --json=/tmp/before.json      # save a baseline
npm run bench -- --compare=/tmp/before.json   # exit 1 if any case is >25% slower
```

Compare only runs from the same machine and Node version. Shared CI runners are
noisy, so this suite is not a CI gate. Each figure is the median of nine samples.

Other scripts: `npm run bench:performance` (encoding and Blob strategies) and
`npm run bench:web-platform` (adapter smoke benchmark).
