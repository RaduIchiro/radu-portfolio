/**
 * node scripts/land-mask.mjs — writes src/data/land.json: a 1° land bitmap of the Earth
 * (360 × 180 cells, row 0 = 89.5°N, column 0 = 179.5°W), from Natural Earth's 110m land
 * outlines (world-atlas). The globe reads this bitmap, so the browser needs no map library.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";

const require = createRequire(import.meta.url);
const topo = JSON.parse(readFileSync(require.resolve("world-atlas/land-110m.json"), "utf8"));
const land = feature(topo, topo.objects.land);
const W = 360;
const H = 180;
const bits = new Uint8Array((W * H) / 8);
let count = 0;
for (let r = 0; r < H; r++) {
  for (let c = 0; c < W; c++) {
    if (geoContains(land, [c - 179.5, 89.5 - r])) {
      const i = r * W + c;
      bits[i >> 3] |= 1 << (i & 7);
      count++;
    }
  }
}
writeFileSync(new URL("../src/data/land.json", import.meta.url), JSON.stringify({ w: W, h: H, bits: Buffer.from(bits).toString("base64") }) + "\n");
console.log(`✔ src/data/land.json — ${count} land cells of ${W * H} (${((100 * count) / (W * H)).toFixed(1)} %)`);
