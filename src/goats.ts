import * as THREE from 'three';
import { makeGoat } from './animals';
import type { RoadLike, RouteSegment } from './road';
import type { Car } from './car';
import { narrate } from './narrator';

// Goat herds cross the country road between Linstead and Moneague.
// Herd starts crossing when the car approaches; hitting one triggers a
// narrator scolding and a score penalty.
const TRIGGER_RADIUS = 60; // m — herd starts crossing when car is this close
const HIT_RADIUS = 1.8; // m — collision with individual goat
const CROSS_SPEED = 2.2; // m/s — goats amble, not sprint
const HERD_SIZE_MIN = 3;
const HERD_SIZE_MAX = 6;
const HERD_COUNT = 8; // herds scattered across the country segments

// Route segment name fragments where goats roam.
const COUNTRY_FRAGS = [
  'Linstead - Moneague',
  'Pleasant Farm',
  'McGrath Road',
  'Moneague - Ocho Rios',
  'Moneague - Golden Grove',
];

type HerdState = 'waiting' | 'crossing' | 'done';

interface GoatHerd {
  goats: THREE.Group[];
  crossDir: THREE.Vector3; // unit vector across road
  state: HerdState;
  hitReported: boolean;
}

export class Goats {
  readonly object: THREE.Group;
  private herds: GoatHerd[] = [];
  readonly herdPositions: THREE.Vector3[] = []; // exported for debug overlay

  constructor(road: RoadLike) {
    this.object = new THREE.Group();
    const rng = mulberry32(5547);

    const countrySegments: RouteSegment[] = road.segments.filter((s) =>
      COUNTRY_FRAGS.some((f) => s.name.includes(f))
    );
    if (countrySegments.length === 0) return;

    for (let h = 0; h < HERD_COUNT; h++) {
      const seg = countrySegments[Math.floor(rng() * countrySegments.length)];
      const span = seg.to - seg.from;
      if (span < 2) continue;
      const idx = seg.from + Math.floor(rng() * (span - 1));

      const a = road.points[idx];
      const b = road.points[Math.min(idx + 1, road.points.length - 1)];
      const fwd = b.clone().sub(a).normalize();
      // Cross-road direction: perpendicular to forward, alternating side.
      const side = h % 2 === 0 ? 1 : -1;
      const crossDir = new THREE.Vector3(-fwd.z, 0, fwd.x).multiplyScalar(side);
      const roadCentre = a.clone().lerp(b, 0.3 + rng() * 0.4);
      this.herdPositions.push(roadCentre.clone());

      const count = HERD_SIZE_MIN + Math.floor(rng() * (HERD_SIZE_MAX - HERD_SIZE_MIN + 1));
      const goats: THREE.Group[] = [];
      for (let g = 0; g < count; g++) {
        const goat = makeGoat();
        // Scatter goats on the verge waiting to cross.
        const startOffset = crossDir.clone().multiplyScalar(-(5 + rng() * 4));
        const jitter = new THREE.Vector3(
          (rng() - 0.5) * 2.5,
          0,
          (rng() - 0.5) * 2.5
        );
        goat.position.copy(roadCentre).add(startOffset).add(jitter);
        goat.position.y = 0;
        goat.rotation.y = Math.atan2(-crossDir.x, -crossDir.z);
        this.object.add(goat);
        goats.push(goat);
      }
      this.herds.push({ goats, crossDir, state: 'waiting', hitReported: false });
    }
  }

  update(car: Car, dt: number): void {
    const carPos = car.position;
    for (let hi = 0; hi < this.herds.length; hi++) {
      const herd = this.herds[hi];
      if (herd.state === 'done') continue;

      // Find the centroid of the herd.
      const centroid = new THREE.Vector3();
      for (const g of herd.goats) centroid.add(g.position);
      centroid.divideScalar(herd.goats.length);

      if (herd.state === 'waiting') {
        if (centroid.distanceTo(carPos) < TRIGGER_RADIUS) {
          herd.state = 'crossing';
        }
      }

      if (herd.state === 'crossing') {
        let allCrossed = true;
        for (const goat of herd.goats) {
          // Each goat crosses independently with a slight random speed variance.
          goat.position.addScaledVector(herd.crossDir, CROSS_SPEED * dt);
          // Check if this goat has travelled far enough (25 m across).
          if (goat.position.distanceTo(this.herdPositions[hi]) < 25) {
            allCrossed = false;
          }
          // Collision check — only while crossing.
          if (!herd.hitReported && goat.position.distanceTo(carPos) < HIT_RADIUS) {
            herd.hitReported = true;
            narrate('goat.hit');
          }
        }
        if (allCrossed) herd.state = 'done';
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
