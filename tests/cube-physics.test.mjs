import test from "node:test";
import assert from "node:assert/strict";
import { INNER, LightWorld, loadRapierWorld } from "../src/lib/cubePhysics.ts";

function abuse(world, label) {
  const pusher = { active: true, x: 0, y: 0, z: 0 };
  let overlap = 0;
  for (let n = 0; n < 3000; n++) {
    // A frantic visitor: fast circles, corner jabs, uneven frame times and repeated clicks.
    pusher.x = Math.sin(n * 0.31) * INNER;
    pusher.y = Math.cos(n * 0.23) * INNER;
    pusher.z = Math.sin(n * 0.11) * INNER;
    if (n % 40 === 0) world.burst(pusher.x, pusher.y, pusher.z);
    world.update(n % 7 === 0 ? 0.2 : 1 / 60, pusher);
    for (let i = 0; i < world.count; i++) {
      for (let a = 0; a < 3; a++) {
        const edge = Math.abs(world.pos[i * 3 + a]) + world.radius[i];
        assert.ok(edge <= INNER + 1e-4, `${label}: sphere ${i} left the cube (${edge})`);
      }
    }
  }
  pusher.active = false;
  for (let n = 0; n < 600; n++) world.update(1 / 60, pusher);
  for (let i = 0; i < world.count; i++)
    for (let j = i + 1; j < world.count; j++) {
      const d = Math.hypot(...[0, 1, 2].map((a) => world.pos[i * 3 + a] - world.pos[j * 3 + a]));
      overlap = Math.max(overlap, world.radius[i] + world.radius[j] - d);
    }
  const speed = Math.max(...Array.from(world.vel).map(Math.abs));
  assert.ok(overlap < 0.05, `${label}: spheres overlap by ${overlap}`);
  assert.ok(speed < 0.4, `${label}: spheres never calm down (${speed})`);
  world.dispose();
}

test("Glass cube: built-in physics keeps every sphere inside", () => {
  for (const count of [9, 14, 20]) abuse(new LightWorld(count), `light ${count}`);
});

test("Glass cube: Rapier physics keeps every sphere inside", async () => {
  abuse(await loadRapierWorld(() => new LightWorld(20)), "rapier");
});
