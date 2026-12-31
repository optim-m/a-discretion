import { strict as assert } from "node:assert";
import { fresh, ready } from "../src/progress.js";
import { pack, unpack } from "../src/save.js";
import { fmt } from "../src/view.js";
import { predict, target, context, ids, high } from "../src/rules.js";
import { step, act, run } from "../src/engine.js";
const copy = (s) => unpack(pack(s, 1234)).s;
for (const n of [999n, 9007199254740992n, 10n ** 37n - 1n]) {
  const s = fresh();
  s.total = n;
  s.total++;
  assert.equal(fmt(s.total).replaceAll(" ", ""), String(n + 1n));
  s.manual = 5;
  s.stock = 400;
  assert.ok(act(s, "buy"));
  assert.equal(copy(s).total, n + 1n);
  const gain = predict(s).rate;
  run(s, 1);
  assert.equal(copy(s).total, n + 1n + BigInt(gain));
}
const s = fresh();
assert.equal(act(s, "next"), false);
const states = [0, 38].map((age) => ({ ...s, manual: 5, age }));
const best = states.map((a) =>
  high(ids.map((i) => predict(a, context(a), i).rate)),
);
assert.notEqual(...best);
console.log("Ordre optimal", best);
for (const v of [
  null,
  "",
  "{",
  pack({ ...s, stock: -1 }, 0),
  pack({ ...s, total: "1e2" }, 0),
  pack({ ...s, pin: 8 }, 0),
  pack({ ...s, mode: 3 }, 0),
  pack({ ...s, age: 1.2 }, 0),
  pack({ ...s, level: [1] }, 0),
  pack({ ...s, placed: true }, 0),
])
  assert.throws(() => unpack(v));
const old = JSON.parse(pack(s, 0));
old.version = 1;
for (const k of ["placed", "tap", "mother"]) delete old.s[k];
assert.deepEqual(unpack(JSON.stringify(old)).s, s);
for (let p = 0; p < 5; p++) {
  for (const mode of ids.slice(0, 3)) {
    const a = {
      ...fresh(),
      manual: 5,
      p,
      zone: 1,
      mode,
      stock: 504,
      rare: !!mode,
      tap: true,
      boost: mode,
    };
    const b = copy(a),
      c = copy(a);
    for (let i = 0; i < 80000; i++) step(a);
    run(b, 80000);
    run(c, 7);
    run(c, 10324);
    run(c, 69669);
    assert.deepEqual(b, a);
    assert.deepEqual(c, a);
    run(b, 315360000);
    assert.ok(ready(b) && !b.placed && b.total > a.total);
    assert.deepEqual(copy(b), b);
  }
}
for (const end of [1, 2, 3, 4]) {
  const a = {
    ...fresh(),
    p: 4,
    zone: 5,
    manual: 5,
    age: 100,
    alive: 10,
    special: 4,
    votes: [4, 0, 0, 0],
    hungry: end === 1 ? 98 : 0,
    quiet: end === 1 ? 2 : 80,
    secret: end === 4,
    other: true,
  };
  a.work = target(a);
  assert.ok(act(a, "next"));
  assert.ok(act(a, "plate", end === 3 ? 1 : 0));
  assert.equal(a.end, end);
  const b = copy(a);
  run(b, 10000);
  assert.deepEqual(a, b);
}
console.log("OK");
