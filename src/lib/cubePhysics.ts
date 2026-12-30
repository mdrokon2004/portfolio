/*
 * Physics for the glass cube, in the cube's own coordinates (centre = 0,0,0).
 *
 * LightWorld is a tiny built-in solver: it starts instantly and is all that phones need.
 * RapierWorld runs the same scene on the Rapier engine, loaded later on capable computers.
 * Both share the same forces and the same guarantee: no sphere can end up outside the walls.
 */

/** Distance from the centre to the inside of each glass wall. */
export const INNER = 1.17;

const PULL = 3.4; // gentle attraction to the centre
const DAMPING = 0.9;
const BOUNCE = 0.55;
const REACH = 0.95; // how far the pointer's push is felt
const PUSH = 34;
const MAX_SPEED = 7;
const STEP = 1 / 60;

export interface Pusher {
  active: boolean;
  x: number;
  y: number;
  z: number;
}

export interface CubeWorld {
  readonly count: number;
  /** x, y, z per sphere */
  readonly pos: Float32Array;
  readonly vel: Float32Array;
  readonly radius: Float32Array;
  update(dt: number, pusher: Pusher): void;
  burst(x: number, y: number, z: number): void;
  dispose(): void;
}

/** Repeatable "random" numbers, so the scene looks the same on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function forces(w: CubeWorld, i: number, p: Pusher, out: [number, number, number]) {
  const x = w.pos[i * 3];
  const y = w.pos[i * 3 + 1];
  const z = w.pos[i * 3 + 2];
  out[0] = -x * PULL;
  out[1] = -y * PULL;
  out[2] = -z * PULL;
  if (p.active) {
    const dx = x - p.x;
    const dy = y - p.y;
    const dz = z - p.z;
    const d = Math.hypot(dx, dy, dz) || 0.001;
    const reach = REACH + w.radius[i];
    if (d < reach) {
      const f = (PUSH * (1 - d / reach)) / d;
      out[0] += dx * f;
      out[1] += dy * f;
      out[2] += dz * f;
    }
  }
}

function burstVelocity(w: CubeWorld, i: number, x: number, y: number, z: number): [number, number, number] {
  const dx = w.pos[i * 3] - x;
  const dy = w.pos[i * 3 + 1] - y;
  const dz = w.pos[i * 3 + 2] - z;
  const d = Math.hypot(dx, dy, dz) || 0.001;
  const v = 4.6 / (0.55 + d);
  return [(dx / d) * v, (dy / d) * v, (dz / d) * v];
}

export class LightWorld implements CubeWorld {
  readonly count: number;
  readonly pos: Float32Array;
  readonly vel: Float32Array;
  readonly radius: Float32Array;
  private rest = 0;
  private f: [number, number, number] = [0, 0, 0];

  constructor(count: number) {
    this.count = count;
    this.pos = new Float32Array(count * 3);
    this.vel = new Float32Array(count * 3);
    this.radius = new Float32Array(count);
    const rnd = seeded(77);
    for (let i = 0; i < count; i++) {
      this.radius[i] = 0.22 + rnd() * 0.17;
      for (let a = 0; a < 3; a++) this.pos[i * 3 + a] = (rnd() - 0.5) * 1.6;
    }
    // Settle into a tidy cluster before anyone sees it.
    const none = { active: false, x: 0, y: 0, z: 0 };
    for (let n = 0; n < 150; n++) this.step(none);
    this.vel.fill(0);
  }

  update(dt: number, pusher: Pusher) {
    this.rest = Math.min(this.rest + dt, STEP * 3);
    while (this.rest >= STEP) {
      this.step(pusher);
      this.rest -= STEP;
    }
  }

  private step(pusher: Pusher) {
    const { pos, vel, radius, count, f } = this;
    const damp = Math.exp(-DAMPING * STEP);
    for (let i = 0; i < count; i++) {
      forces(this, i, pusher, f);
      const k = i * 3;
      for (let a = 0; a < 3; a++) vel[k + a] = (vel[k + a] + f[a] * STEP) * damp;
      const s = Math.hypot(vel[k], vel[k + 1], vel[k + 2]);
      const limit = s > MAX_SPEED ? MAX_SPEED / s : 1;
      for (let a = 0; a < 3; a++) {
        vel[k + a] *= limit;
        pos[k + a] += vel[k + a] * STEP;
      }
    }
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < count; i++) for (let j = i + 1; j < count; j++) this.collide(i, j, pass === 0);
      for (let i = 0; i < count; i++) keepInside(pos, vel, radius, i);
    }
  }

  private collide(i: number, j: number, bounce: boolean) {
    const { pos, vel, radius } = this;
    const a = i * 3;
    const b = j * 3;
    const dx = pos[b] - pos[a];
    const dy = pos[b + 1] - pos[a + 1];
    const dz = pos[b + 2] - pos[a + 2];
    const touch = radius[i] + radius[j];
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= touch * touch) return;
    const d = Math.sqrt(d2) || 0.001;
    const nx = dx / d;
    const ny = dy / d;
    const nz = dz / d;
    const mi = radius[i] ** 3;
    const mj = radius[j] ** 3;
    const wi = mj / (mi + mj);
    const wj = 1 - wi;
    const push = (touch - d) * 0.8;
    pos[a] -= nx * push * wi;
    pos[a + 1] -= ny * push * wi;
    pos[a + 2] -= nz * push * wi;
    pos[b] += nx * push * wj;
    pos[b + 1] += ny * push * wj;
    pos[b + 2] += nz * push * wj;
    if (!bounce) return;
    const rel = (vel[b] - vel[a]) * nx + (vel[b + 1] - vel[a + 1]) * ny + (vel[b + 2] - vel[a + 2]) * nz;
    if (rel >= 0) return;
    // Soft touches settle; only real hits bounce.
    const imp = -(1 + (rel < -0.5 ? BOUNCE : 0)) * rel;
    vel[a] -= nx * imp * wi;
    vel[a + 1] -= ny * imp * wi;
    vel[a + 2] -= nz * imp * wi;
    vel[b] += nx * imp * wj;
    vel[b + 1] += ny * imp * wj;
    vel[b + 2] += nz * imp * wj;
  }

  burst(x: number, y: number, z: number) {
    for (let i = 0; i < this.count; i++) {
      const v = burstVelocity(this, i, x, y, z);
      for (let a = 0; a < 3; a++) this.vel[i * 3 + a] += v[a];
    }
  }

  dispose() {}
}

/** Final safety net: puts a sphere back inside its wall. Returns true if it had to. */
function keepInside(pos: Float32Array, vel: Float32Array, radius: Float32Array, i: number): boolean {
  let moved = false;
  const max = INNER - radius[i];
  for (let a = 0; a < 3; a++) {
    const k = i * 3 + a;
    if (!Number.isFinite(pos[k])) {
      pos[k] = 0;
      vel[k] = 0;
      moved = true;
    } else if (Math.abs(pos[k]) > max) {
      const side = Math.sign(pos[k]);
      pos[k] = side * max;
      if (vel[k] * side > 0) vel[k] *= -BOUNCE;
      moved = true;
    }
  }
  return moved;
}

type Rapier = typeof import("@dimforge/rapier3d-compat").default;

export class RapierWorld implements CubeWorld {
  readonly count: number;
  readonly pos: Float32Array;
  readonly vel: Float32Array;
  readonly radius: Float32Array;
  private world: InstanceType<Rapier["World"]>;
  private bodies: ReturnType<InstanceType<Rapier["World"]>["createRigidBody"]>[] = [];
  private rest = 0;
  private f: [number, number, number] = [0, 0, 0];

  /** Carries on from wherever the light solver has the spheres, so the switch is invisible. */
  constructor(R: Rapier, from: CubeWorld) {
    this.count = from.count;
    this.pos = Float32Array.from(from.pos);
    this.vel = Float32Array.from(from.vel);
    this.radius = Float32Array.from(from.radius);
    this.world = new R.World({ x: 0, y: 0, z: 0 });
    this.world.timestep = STEP;

    // Six invisible walls
    const T = 0.5;
    const L = INNER + T * 2;
    for (let a = 0; a < 3; a++) {
      for (const side of [1, -1]) {
        const half = [L, L, L];
        const at = [0, 0, 0];
        half[a] = T;
        at[a] = side * (INNER + T);
        this.world.createCollider(
          R.ColliderDesc.cuboid(half[0], half[1], half[2]).setTranslation(at[0], at[1], at[2]).setRestitution(BOUNCE)
        );
      }
    }
    for (let i = 0; i < this.count; i++) {
      const k = i * 3;
      const body = this.world.createRigidBody(
        R.RigidBodyDesc.dynamic()
          .setTranslation(this.pos[k], this.pos[k + 1], this.pos[k + 2])
          .setLinvel(this.vel[k], this.vel[k + 1], this.vel[k + 2])
          .setLinearDamping(DAMPING)
          .setCcdEnabled(true)
      );
      this.world.createCollider(
        R.ColliderDesc.ball(this.radius[i]).setRestitution(BOUNCE).setFriction(0.2),
        body
      );
      this.bodies.push(body);
    }
  }

  update(dt: number, pusher: Pusher) {
    this.rest = Math.min(this.rest + dt, STEP * 3);
    while (this.rest >= STEP) {
      this.rest -= STEP;
      this.bodies.forEach((b, i) => {
        forces(this, i, pusher, this.f);
        const m = b.mass() * STEP;
        b.applyImpulse({ x: this.f[0] * m, y: this.f[1] * m, z: this.f[2] * m }, true);
      });
      this.world.step();
      this.bodies.forEach((b, i) => {
        const p = b.translation();
        const v = b.linvel();
        const k = i * 3;
        this.pos[k] = p.x;
        this.pos[k + 1] = p.y;
        this.pos[k + 2] = p.z;
        const s = Math.hypot(v.x, v.y, v.z);
        const limit = s > MAX_SPEED ? MAX_SPEED / s : 1;
        this.vel[k] = v.x * limit;
        this.vel[k + 1] = v.y * limit;
        this.vel[k + 2] = v.z * limit;
        const fixed = keepInside(this.pos, this.vel, this.radius, i);
        if (fixed) b.setTranslation({ x: this.pos[k], y: this.pos[k + 1], z: this.pos[k + 2] }, true);
        if (fixed || limit < 1) b.setLinvel({ x: this.vel[k], y: this.vel[k + 1], z: this.vel[k + 2] }, true);
      });
    }
  }

  burst(x: number, y: number, z: number) {
    this.bodies.forEach((b, i) => {
      const d = burstVelocity(this, i, x, y, z);
      const v = b.linvel();
      b.setLinvel({ x: v.x + d[0], y: v.y + d[1], z: v.z + d[2] }, true);
    });
  }

  dispose() {
    this.world.free();
  }
}

export async function loadRapierWorld(from: () => CubeWorld): Promise<CubeWorld> {
  const { default: R } = await import("@dimforge/rapier3d-compat");
  await R.init();
  return new RapierWorld(R, from());
}
