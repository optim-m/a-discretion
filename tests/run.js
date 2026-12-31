import { styles, pilot } from "./pilot.js";
import { act, step, run } from "../src/engine.js";
import { fresh, ready } from "../src/progress.js";
import { predict } from "../src/rules.js";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import { alternatives, audit, forks } from "./audit.js";
const out = "/tmp/discretion";
mkdirSync(out, { recursive: true });
const json = (o) =>
  JSON.stringify(o, (_, v) => (typeof v === "bigint" ? String(v) : v));
function simulate(style) {
  const s = fresh(),
    rows = [],
    phases = [],
    probes = [],
    events = [];
  const openings = [],
    forced = [];
  let previous,
    open,
    lastChange = 0;
  const gaps = [];
  let t = 0,
    time = 0,
    start = 0,
    last = -1,
    auto = 0;
  const log = (key, n) => {
    const hand = s.manual < 5,
      p = s.p;
    if (!act(s, key, n)) return;
    if (t - lastChange > 90) gaps.push([lastChange, t]);
    lastChange = t;
    if (open) {
      open[2] = t;
      open[3] = key;
      open = null;
    }
    rows.push([
      t,
      p,
      key,
      n,
      hand ? "production" : key === "next" || s.end ? "validation" : "gestion",
      s.stock,
      s.work,
      s.zone,
    ]);
  };
  while (!s.end && t < 150000) {
    const p = s.p;
    if (last !== p) {
      start = t;
      last = p;
    }
    const manual = s.manual < 5;
    const away = style === "absent" && s.age >= 600 && auto === s.p;
    if (away) {
      run(s, 7200);
      time += 7200;
      auto++;
      continue;
    }
    if (!ready(s)) {
      const options = alternatives(s);
      if (!options.useful) {
        const other = { ...s, dir: -s.dir };
        const v = predict(s);
        if (
          !s.manual ||
          (!alternatives(other).useful &&
            predict(other).rate === v.rate &&
            [0, 1, 2].every((mode) => {
              const alt = predict({ ...s, mode });
              return (
                alt.rate === v.rate &&
                alt.delta === v.delta &&
                alt.income === v.income
              );
            }))
        )
          forced.push(t);
      }
      if (
        manual ||
        !s.age ||
        s.age % 38 === 0 ||
        s.age % 57 === 0 ||
        previous?.zone !== s.zone
      ) {
        if (options.useful && previous?.signature !== json(options.relative)) {
          if (open) open[2] = t;
          open = [t, p, null, "remplacée", options.relative];
          openings.push(open);
        }
      }
      previous = { signature: json(options.relative), zone: s.zone };
    }
    if (!manual && !ready(s)) {
      if (style === "normal" && t - lastChange === 91)
        probes.push(structuredClone(s));
      if (
        s.age === 0 ||
        s.age === 600 ||
        s.age === 2400 ||
        (s.reg && probes.every((a) => !a.reg)) ||
        (s.smart && probes.every((a) => !a.smart))
      )
        probes.push(structuredClone(s));
      const snap = predict(s);
      if (!s.age || s.age % 38 === 0 || s.age % 57 === 0) {
        events.push([
          t,
          p,
          s.zone,
          s.work,
          s.stock,
          snap.rate,
          s.acid,
          s.bins,
          s.pop,
        ]);
      }
    }
    if (
      manual ||
      ready(s) ||
      style === "efficace" ||
      style === "sprint" ||
      s.age % 8 === 0
    )
      pilot(s, style, log);
    if (s.placed && !s.end) continue;
    if (s.end || s.p !== p) {
      phases.push(t - start);
      continue;
    }
    assert.ok(s.stock >= 0 && s.stock <= 6000);
    if (!manual) step(s);
    t++;
  }
  assert.ok(s.end);
  console.log(style, t, phases.join(" "), rows.length, s.end, time);
  const data = { gaps, rows, events, phases, t, time, openings, forced };
  if (style === "normal") data.forks = forks(probes);
  const report = audit(style, data);
  writeFileSync(out + "/" + style + ".json", json({ ...data, ...report }));
  return probes;
}
for (const style of styles) simulate(style);
