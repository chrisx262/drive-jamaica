import * as THREE from 'three';
import { makeDog } from './animals';
import { narrate } from './narrator';
import type { RoadLike } from './road';
import type { Car } from './car';

// Dogs scattered roadside through urban/town segments.
// First time the car passes within CHASE_RANGE: narrator fires once per session.
// City dogs in Kingston look both ways before crossing (design note: future animation).
const CHASE_RANGE = 14; // world units
const LATERAL_MIN = 4;
const LATERAL_MAX = 9;

// Segments where dogs appear — towns and urban areas only.
const TOWN_SEGMENTS = new Set([
  'Sir Florizel Glaspole Boulevard',
  'Windward Road',
  'Mountain View Avenue',
  'Stanton Terrace',
  'Fairway Avenue',
  'Trafalgar Road',
  'Hope Road',
  'Hagley Park Road',
  'Spanish Town Road',
  'Linstead Bypass',
  'Main Road',
  'King\'s Street',
  'DaCosta Drive',
]);

export class Dogs {
  readonly object: THREE.Group;
  private positions: THREE.Vector3[] = [];
  private chased = false;

  constructor(road: RoadLike) {
    this.object = new THREE.Group();
    const rng = mulberry32(5901);

    for (const seg of road.segments) {
      if (!TOWN_SEGMENTS.has(seg.name)) continue;
      const step = 6 + Math.floor(rng() * 10);
      for (let pi = seg.from + 1; pi < seg.to; pi += step) {
        if (pi >= road.points.length - 1) break;
        const p = road.points[pi];
        const next = road.points[pi + 1];
        const dir = next.clone().sub(p).normalize();
        const side = rng() < 0.5 ? 1 : -1;
        const offset = LATERAL_MIN + rng() * (LATERAL_MAX - LATERAL_MIN);
        const lateral = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(side * offset);
        const pos = p.clone().add(lateral);
        pos.y = 0;
        this.positions.push(pos.clone());
        const dog = makeDog();
        dog.position.copy(pos);
        // Face loosely toward road with a bit of random yaw
        dog.rotation.y = Math.atan2(-dir.x, -dir.z) + (rng() - 0.5) * Math.PI * 0.6;
        this.object.add(dog);
      }
    }
  }

  update(car: Car): void {
    if (this.chased) return;
    const carPos = car.position;
    for (const p of this.positions) {
      if (p.distanceToSquared(carPos) < CHASE_RANGE * CHASE_RANGE) {
        this.chased = true;
        narrate('dog.chase');
        return;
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
