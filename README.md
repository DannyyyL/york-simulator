# York Simulator

A walkable, 1:1 stylised **York University Keele Campus** in your browser. Wander Harry W. Arthurs Common, Vari Hall, Ross Building, and Stong Pond in Toronto autumn — solo or with friends online.

**[Play York Simulator →](https://york-simulator.dannyyyl.workers.dev/)**

## Promo Video

[![Watch York Simulator promo video](og.jpg)](https://github.com/DannyyyL/york-simulator/raw/main/york-simulator-promo.mp4)

> [Watch / download `york-simulator-promo.mp4`](york-simulator-promo.mp4)

## Run Locally

No build step required for single-player development:

```bash
python tools/serve.py 5190
```

Then open [http://localhost:5190/](http://localhost:5190/).

To build and run locally with multiplayer (Cloudflare Worker + Durable Objects):

```bash
npm install
npm run mp
```

Then open [http://localhost:8787/](http://localhost:8787/).

## Tech & Credits

- Built with Three.js (plain ES modules), bundled with esbuild, and hosted on Cloudflare Workers.
- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL) and elevation/tree LiDAR data.
- Built on the [Triton](https://github.com/matthewyuart/triton) exploration engine.
