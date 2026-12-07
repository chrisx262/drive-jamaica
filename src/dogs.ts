import * as THREE from 'three';
import type { RoadLike } from './road';
import type { Car } from './car';
import { makeDog } from './animals';
import { narrate } from './narrator';

// Dogs appear near towns; when the car passes within range, one chases and barks.
// Narrator fires on the first chase per session (not every chase).
// City dogs famously look both ways before giving chase (GAME_SPEC flavour note).

const TRIGGER_RADIUS = 15; // world units before a dog starts chasing
const DOG_SPEED = 6; // m/s
const CHASE_DURATION = 5000; // ms before the dog gives up
const MAX_CHASE_DIST = 40; // give up if the car gets too far away
const DOG_LATERAL = 4.5; // world units from road centre to place the dog
const TOWN_SEGMENTS = new Set([
  'Windward Road', 'Mountain View Avenue', 'Stanton Terrace', 'Fairway Avenue',
  'Trafalgar Road', 'Hope Road', 'Hagley Park Road',
  'Main Road', "King's Street", 'Church Road',
  'Bog Walk Gorge', 'DaCosta Drive',
]);

type DogState = 'idle' | 'chasing' | 'tired';

interface DogInstance {
  mesh: THREE.Group;
  state: DogState;
  chaseStart: number;
}

export class Dogs {
  readonly object: THREE.Group;
  private dogs: DogInstance[] = [];
  private chaseNarratedThisSession = false;

  constructor(road: RoadLike) {
    this.object = new THREE.Group();
    const rng = mulberry32(2027);

    for (let i = 1; i < road.points.length; i++) {
      const seg = road.segments.find((s) => i >= s.from && i < s.to);
      if (!seg || !TOWN_SEGMENTS.has(seg.name)) continue;
      if (rng() > 0.07) continue; // sparse scatter within town segments

      const a = road.points[i - 1];
      const b = road.points[i];
      const dir = b.clone().sub(a).normalize();
      const perp = new THREE.Vector3(-dir.z, 0, dir.x);
      const side = rng() < 0.5 ? 1 : -1;

      const pos = a.clone().lerp(b, rng()).addScaledVector(perp, side * DOG_LATERAL);
      pos.y = 0;

      const mesh = makeDog();
      mesh.position.copy(pos);
      // Face toward the road ready to dart out.
      mesh.rotation.y = Math.atan2(-perp.x * side, -perp.z * side);
      this.object.add(mesh);
      this.dogs.push({ mesh, state: 'idle', chaseStart: 0 });
    }
  }

  update(car: Car, dt: number): void {
    const now = performance.now();
    for (const dog of this.dogs) {
      if (dog.state === 'tired') continue;

      const towardCar = car.position.clone().sub(dog.mesh.position);
      const dist = towardCar.length();

      if (dog.state === 'idle') {
        if (dist < TRIGGER_RADIUS) {
          dog.state = 'chasing';
          dog.chaseStart = now;
          if (!this.chaseNarratedThisSession) {
            narrate('dog.chase');
            this.chaseNarratedThisSession = true;
          }
        }
      } else {
        // chasing
        if (now - dog.chaseStart > CHASE_DURATION || dist > MAX_CHASE_DIST) {
          dog.state = 'tired';
          continue;
        }
        if (dist > 0.1) {
          const step = Math.min(DOG_SPEED * dt, dist);
          towardCar.normalize().multiplyScalar(step);
          dog.mesh.position.add(towardCar);
          dog.mesh.rotation.y = Math.atan2(-towardCar.x, -towardCar.z);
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
