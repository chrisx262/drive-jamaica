import * as THREE from 'three';
import type { RoadLike } from './road';
import type { Car } from './car';
import { makeGoat } from './animals';
import { narrate } from './narrator';

// Goat herds cross country roads unattended on the Linstead–Moneague stretch.
// Hitting one triggers narrator scolding. Score penalty deferred to when the
// score system lands (see GAME_SPEC).

const HERD_SIZE = 3;
const GOAT_SPEED = 1.8; // m/s lateral crossing speed
const CROSS_DISTANCE = 22; // world units total lateral travel (road width + margin)
const TRIGGER_RADIUS = 25; // car within this starts the herd crossing
const HIT_RADIUS = 2.0; // collision radius per goat
const GOAT_SPACING = 2.4; // world units spacing between goats within herd
const RURAL_SEGMENTS = new Set([
  'Linstead - Moneague Road',
  'Pleasant Farm Road',
  'McGrath Road',
]);

type HerdState = 'waiting' | 'crossing' | 'done';

interface GoatHerd {
  goats: THREE.Group[];
  origin: THREE.Vector3; // start position of herd centre
  roadDir: THREE.Vector3; // normalised road direction (for spacing goats)
  crossDir: THREE.Vector3; // normalised crossing direction (perpendicular to road)
  progress: number; // metres crossed so far
  state: HerdState;
  hit: boolean; // narrator fires once per herd
}

export class Goats {
  readonly object: THREE.Group;
  private herds: GoatHerd[] = [];

  constructor(road: RoadLike) {
    this.object = new THREE.Group();
    const rng = mulberry32(2028);

    for (let i = 1; i < road.points.length; i++) {
      const seg = road.segments.find((s) => i >= s.from && i < s.to);
      if (!seg || !RURAL_SEGMENTS.has(seg.name)) continue;
      if (rng() > 0.025) continue; // sparse herds

      const a = road.points[i - 1];
      const b = road.points[i];
      const dir = b.clone().sub(a).normalize();
      const perp = new THREE.Vector3(-dir.z, 0, dir.x);
      const side = rng() < 0.5 ? 1 : -1;

      // Start offset to one side of the road.
      const origin = a.clone().lerp(b, 0.5).addScaledVector(perp, side * 10);
      origin.y = 0;

      const crossDir = perp.clone().multiplyScalar(-side); // direction of travel across road

      const herd: GoatHerd = {
        goats: [],
        origin: origin.clone(),
        roadDir: dir.clone(),
        crossDir,
        progress: 0,
        state: 'waiting',
        hit: false,
      };

      for (let g = 0; g < HERD_SIZE; g++) {
        const goat = makeGoat();
        const along = dir.clone().multiplyScalar((g - 1) * GOAT_SPACING);
        goat.position.copy(origin).add(along);
        goat.rotation.y = Math.atan2(-crossDir.x, -crossDir.z);
        this.object.add(goat);
        herd.goats.push(goat);
      }

      this.herds.push(herd);
    }
  }

  update(car: Car, dt: number): void {
    for (const herd of this.herds) {
      if (herd.state === 'done') continue;

      if (herd.state === 'waiting') {
        if (herd.origin.distanceTo(car.position) < TRIGGER_RADIUS) {
          herd.state = 'crossing';
        }
        continue;
      }

      // Advance crossing progress.
      herd.progress += GOAT_SPEED * dt;
      const crossOffset = herd.crossDir.clone().multiplyScalar(herd.progress);

      for (let g = 0; g < herd.goats.length; g++) {
        const along = herd.roadDir.clone().multiplyScalar((g - 1) * GOAT_SPACING);
        herd.goats[g].position.copy(herd.origin).add(along).add(crossOffset);
      }

      if (herd.progress >= CROSS_DISTANCE) {
        herd.state = 'done';
        continue;
      }

      if (!herd.hit) {
        for (const goat of herd.goats) {
          if (goat.position.distanceTo(car.position) < HIT_RADIUS) {
            herd.hit = true;
            narrate('goat.hit');
            break;
          }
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
