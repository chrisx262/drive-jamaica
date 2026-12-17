import * as THREE from 'three';
import { makeDog } from './animals';
import type { RoadLike } from './road';
import type { Car } from './car';
import { narrate } from './narrator';

// Dogs appear in town sections of the route. When the car passes within
// CHASE_RADIUS, the dog runs after it. It gives up at GIVE_UP_RADIUS.
// Narrator fires once per session on the first chase.
const CHASE_RADIUS = 20; // m
const GIVE_UP_RADIUS = 55; // m
const DOG_SPEED = 7.5; // m/s — fast enough to be funny, not frustrating
const DOG_COUNT = 36; // scattered across all town segments

// Segments by name-fragment that count as "town" (dogs live here).
const TOWN_FRAGS = [
  'Sir Florizel',
  'Windward',
  'Mountain View',
  'Trafalgar',
  'Hope Road',
  'Hagley',
  'Spanish Town Road',
  "King's Street",
  'Linstead Bypass',
  'Main Road',
  'DaCosta',
  'Ocho Rios Bypass',
  'Northern Coastal Highway',
];

type DogState = 'idle' | 'chasing' | 'returning';

interface DogInstance {
  mesh: THREE.Group;
  origin: THREE.Vector3;
  state: DogState;
}

export class Dogs {
  readonly object: THREE.Group;
  private dogs: DogInstance[] = [];
  private hasNarrated = false;

  constructor(road: RoadLike) {
    this.object = new THREE.Group();
    const rng = mulberry32(9173);

    // Collect all point indices that lie on a town segment.
    const townIndices: number[] = [];
    for (const seg of road.segments) {
      if (TOWN_FRAGS.some((f) => seg.name.includes(f))) {
        for (let i = seg.from; i < seg.to; i++) townIndices.push(i);
      }
    }

    if (townIndices.length === 0) return;

    for (let n = 0; n < DOG_COUNT; n++) {
      const idx = townIndices[Math.floor(rng() * townIndices.length)];
      const a = road.points[idx];
      const b = road.points[Math.min(idx + 1, road.points.length - 1)];
      const dir = b.clone().sub(a).normalize();
      // Place dog on the verge: 4-9 m off the road centre, alternating sides.
      const side = n % 2 === 0 ? 1 : -1;
      const lateral = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(side * (4 + rng() * 5));
      const along = a.clone().lerp(b, rng());
      const pos = along.add(lateral);
      pos.y = 0;

      const mesh = makeDog();
      mesh.position.copy(pos);
      // Face the road roughly.
      mesh.rotation.y = Math.atan2(-dir.x, -dir.z) + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
      this.object.add(mesh);
      this.dogs.push({ mesh, origin: pos.clone(), state: 'idle' });
    }
  }

  update(car: Car, dt: number): void {
    const carPos = car.position;
    for (const dog of this.dogs) {
      const dist = dog.mesh.position.distanceTo(carPos);
      switch (dog.state) {
        case 'idle':
          if (dist < CHASE_RADIUS) {
            dog.state = 'chasing';
            if (!this.hasNarrated) {
              this.hasNarrated = true;
              narrate('dog.chase');
            }
          }
          break;
        case 'chasing': {
          if (dist > GIVE_UP_RADIUS) {
            dog.state = 'returning';
            break;
          }
          const towardCar = carPos.clone().sub(dog.mesh.position).setY(0);
          const len = towardCar.length();
          if (len > 0.01) {
            towardCar.divideScalar(len);
            dog.mesh.position.addScaledVector(towardCar, DOG_SPEED * dt);
            dog.mesh.rotation.y = Math.atan2(-towardCar.x, -towardCar.z);
          }
          break;
        }
        case 'returning': {
          const toOrigin = dog.origin.clone().sub(dog.mesh.position).setY(0);
          const len = toOrigin.length();
          if (len < 0.5) {
            dog.state = 'idle';
            dog.mesh.position.copy(dog.origin);
            break;
          }
          toOrigin.divideScalar(len);
          dog.mesh.position.addScaledVector(toOrigin, DOG_SPEED * 0.5 * dt);
          dog.mesh.rotation.y = Math.atan2(-toOrigin.x, -toOrigin.z);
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
