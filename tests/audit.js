import { act, step } from "../src/engine.js";
import { predict, context, ids, prices } from "../src/rules.js";
import { ready } from "../src/progress.js";
import { pilot } from "./pilot.js";
import { writeFileSync } from "node:fs";
// Every pair below is attainable from one state by visible commands.
export function alternatives(s) {
  const c = context(s);
  const values = ids.map((i) => predict(s, c, i));
  const gains = values.map((v) => v.rate);
  const relative = values.map((v) => [
    v.rate - gains[0],
    v.income,
    v.delta,
    v.growth,
    ...v.list,
  ]);
  const useful = relative.some((row) => row.join() !== relative[0].join());
  return { useful, relative };
}
function branch(start, policy) {
  const s = structuredClone(start);
  let gross = 0,
    seconds = 0;
  for (let t = 0; t < 300 && !ready(s); t++) {
    if (policy === "actif") {
      pilot(s, "sprint", (k, n) => act(s, k, n));
      if (s.smart) act(s, "smart");
      act(s, "boost", 2);
      if (s.mother > 2 && !s.tap) act(s, "tap");
    }
    if (policy === "achat") {
      const n = s.level[0] <= s.level[1] ? 0 : 1;
      if (s.stock >= prices[s.level[n]]) act(s, "buy", n);
      if (s.p === 1 && !s.reg && s.stock >= 500) act(s, "reg");
    }
    seconds++;
    gross += predict(s).rate;
    step(s);
  }
  return gross / seconds;
}
export function forks(probes) {
  const rows = probes.map((s) => {
    const [x, y, z] = ["actif", "inchangé", "achat"].map((k) => branch(s, k));
    return [s.p, s.age, x, y, z, Math.floor((100 * x) / Math.max(y, z)) - 100];
  });
  console.log("Comparaisons à 300 s, seuil +5 %", rows);
  return rows;
}
function intervals(points, start, end) {
  const d = points
    .slice(1)
    .map((v, i) => v - points[i])
    .sort((a, b) => a - b);
  const pct = (q) => d[Math.ceil(d.length * q) - 1] ?? null;
  return [
    pct(0.5),
    pct(0.9),
    d.at(-1) ?? null,
    Math.max(
      points[0] - start || 0,
      end - points.at(-1) || 0,
      d.at(-1) || 0,
      points.length ? 0 : end - start,
    ),
  ];
}
export function audit(style, data) {
  const { t, phases, rows, openings, forced } = data;
  const raw = rows.filter((x) => x[4] === "gestion").map((x) => x[0]);
  const unique = [...new Set(raw)];
  const period = (a, b) => {
    const inside = (x) => x >= a && x < b;
    const m = raw.filter(inside),
      d = unique.filter(inside),
      o = openings.map((e) => e[0]).filter(inside);
    const prod = rows.filter(
      (x) => x[4] === "production" && inside(x[0]),
    ).length;
    const n = [prod, m.length, 0, d.length, o.length];
    return {
      a,
      b,
      n,
      perMin: n.map((v) => (v * 60) / (b - a)),
      brut: intervals(m, a, b),
      group: intervals(d, a, b),
      occasion: intervals(o, a, b),
      forced: forced.filter(inside).length,
    };
  };
  const windows = [];
  for (let a = 0; a + 300 <= t; a++) windows.push(period(a, a + 300));
  let x = 0;
  const byPhase = phases.map((duration) => period(x, (x += duration)));
  const first = [0, 600, 1200].map((a) => period(a, a + 600));
  const weak = windows.filter((w) => w.n[4] < 3);
  if (style === "normal") {
    console.log(
      "Début",
      first.map((w) => [w.n, w.brut]),
      period(0, 1800),
    );
    console.log(
      "Par phase",
      byPhase.map((w) => [w.n, w.group, w.occasion, w.forced]),
    );
    console.log("Total", period(0, t), "fenêtres faibles", weak.length);
  }
  return { first, byPhase, all: period(0, t), windows };
}
