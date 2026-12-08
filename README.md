# Launch Ledger

[![make.fun Token Radar](https://make.fun/badge/token-radar-01.svg)](https://make.fun/c/token-radar-01)
[![make.fun rank](https://make.fun/badge/token-radar-01/nafikfarel/token-radar-01/rank.svg)](https://make.fun/c/token-radar-01)
[![make.fun reward](https://make.fun/badge/token-radar-01/nafikfarel/token-radar-01/reward.svg)](https://make.fun/c/token-radar-01)

Launch Ledger is an offline dashboard for the make.fun Token Radar bounty.

## Build

With Node.js 22.18 or later, run from the repository root:

```powershell
node main.ts "D:/Claude-code/makefun/kit/token-radar-01/token-radar-01-kit/input/snapshot.json" output
```

Open `output/dashboard/index.html` in a browser. The competition runner uses
`node main.ts`, reading `/input/snapshot.json` and writing to `/output`.
The board, browser data, screenshot copies and dossier are deterministic.
For a preview before capturing screenshots, pass `--preview` after the output
directory.

## Read the board

The Watchlist tab covers the sealed list. Expansion includes additional records
with neither a token symbol nor a Gecko ID, excluding identifiable exchanges,
bridges, wrapped assets and versioned products. Recorded tokens shows market-cap
references with TVL at or above the watchlist floor.

The model multiplies TVL by a snapshot-calibrated market-cap-to-TVL multiple,
clipped weekly momentum and tracking-age maturity. Select a row to inspect
its factors, category peer count and activity steps. Farm plans give
spending limits and time estimates. Actual fees and eligibility depend on
the protocol and network.
