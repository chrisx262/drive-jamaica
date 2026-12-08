import * as THREE from 'three';
import { makeGoat } from './animals';
import { narrate } from './narrator';
import type { RoadLike } from './road';
import type { Car } from './car';

// Goat herds cross country roads unattended on the Linstead–Moneague stretch.
// Hitting a goat fires the narrator scolding. Each herd is a one-time hit.
export const GOAT_HIT_RADIUS = 1.8; // exported for debug overlay

const HERD_SIZE_MIN = 2;
const HERD_SIZE_MAX = 5;
const HERD_SPREAD = 3.5; // world units — goats spread across road width
const MIN_GAP = 500;
const MAX_GAP = 1200;

// Segments where unattended goat herds appear — country road between towns.
const COUNTRY_SEGMENTS = new Set([
  'Linstead - Moneague Road',
  'Pleasant Farm Road',
  'McGrath Road',
  'Sligoville Road',
  'Selassie Road',
  'Bog Walk Gorge',
  'Bogwalk Gorge Road',
  'River Road',
]);

interface Herd {
  positions: THREE.Vector3[];
  hit: boolean;
  meshes: THREE.Object3D[];
}

export class Goats {
  readonly object: THREE.Group;
  private herds: Herd[] = [];

  constructor(road: RoadLike) {
    this.object = new THREE.Group();
    const rng = mulberry32(7777);

    // Find eligible segments and scatter herds along them
    let nextAt = MIN_GAP;
    let travelled = 0;

    for (let i = 1; i < road.points.length; i++) {
      const a = road.points[i - 1];
      const b = road.points[i];
      const segLen = a.distanceTo(b);

      // Check if this segment allows goats
      const seg = road.segments.find((s) => i - 1 >= s.from && i - 1 < s.to);
      const allowed = seg ? COUNTRY_SEGMENTS.has(seg.name) : false;

      while (allowed && travelled + segLen >= nextAt) {
        const t = (nextAt - travelled) / segLen;
        const center = a.clone().lerp(b, t);
        center.y = 0.01;

        const dir = b.clone().sub(a).normalize();
        const perp = new THREE.Vector3(-dir.z, 0, dir.x);

        const count = HERD_SIZE_MIN + Math.floor(rng() * (HERD_SIZE_MAX - HERD_SIZE_MIN + 1));
        const herd: Herd = { positions: [], hit: false, meshes: [] };

        for (let g = 0; g < count; g++) {
          const lateral = (rng() - 0.5) * 2 * HERD_SPREAD;
          const along = (rng() - 0.5) * 3;
          const pos = center.clone()
            .addScaledVector(perp, lateral)
            .addScaledVector(dir, along);
          pos.y = 0;
          herd.positions.push(pos.clone());

          const goat = makeGoat();
          goat.position.copy(pos);
          goat.rotation.y = Math.atan2(-perp.x, -perp.z) + (rng() - 0.5) * 0.8;
          this.object.add(goat);
          herd.meshes.push(goat);
        }
        this.herds.push(herd);
        nextAt += MIN_GAP + rng() * (MAX_GAP - MIN_GAP);
      }
      travelled += segLen;
    }
  }

  update(car: Car): void {
    const carPos = car.position;
    for (const herd of this.herds) {
      if (herd.hit) continue;
      for (const p of herd.positions) {
        if (p.distanceToSquared(carPos) < GOAT_HIT_RADIUS * GOAT_HIT_RADIUS) {
          herd.hit = true;
          // Remove goats from scene on hit (cartoon scatter)
          for (const m of herd.meshes) this.object.remove(m);
          narrate('goat.hit');
          break;
        }
      }
    }
  }
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
