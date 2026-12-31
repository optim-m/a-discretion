import {
  context,
  predict,
  ids,
  high,
  lead,
  ring,
  prices,
  order,
  position,
} from "../src/rules.js";
import { ready } from "../src/progress.js";
export const styles = [
  "normal",
  "efficace",
  "automate",
  "curieux",
  "imparfait",
  "sprint",
  "absent",
];
export function pilot(s, style, doIt) {
  const sprint = style === "sprint",
    fast = ["efficace", "sprint"].includes(style),
    lazy = style === "automate",
    cheap = style === "imparfait",
    explore = style === "curieux";
  if (ready(s)) {
    doIt(
      s.placed ? "plate" : "next",
      s.placed ? (explore ? s.fav : ring(s.fav, 1)) : 0,
    );
    return;
  }
  const c = context(s);
  if (s.manual < 5) {
    const i = high(ids.map((j) => predict(s, c, j).rate));
    doIt("plate", i);
    return;
  }
  const set = (key, n) => {
    if (s[key] !== n) doIt(key, n);
  };
  const direction = (d) => {
    if (s.dir !== d) doIt("dir", 0);
  };
  const rare = (r) => {
    if (s.rare !== r) doIt("rare", 0);
  };
  const auto = () => {
    if (s.pin !== -1) doIt("auto", 0);
  };
  const pick = (i) => {
    if (lead({ ...s, pin: -1 }, c) === i) auto();
    else if (s.pin !== i) doIt("plate", i);
  };
  const buy = (n) => {
    if (s.stock >= prices[s.level[n]]) doIt("buy", n);
  };
  if (s.p === 1 && s.stock >= 500 && !s.reg && !fast) doIt("reg", 0);
  if (cheap) {
    buy(0);
    buy(1);
  } else {
    const n = s.level[0] <= s.level[1] ? 0 : 1;
    buy(n);
  }
  const full = s.level[0] + s.level[1] >= (sprint ? 4 : fast ? 6 : 8);
  set("boost", cheap ? 1 : full ? 2 : 0);
  if (cheap) return;
  if (
    s.zone &&
    !lazy &&
    ((s.mother >= 290 && !s.tap) || (s.mother < 100 && s.tap))
  )
    doIt("tap", 0);
  if (s.zone >= 2 && !s.smart && (lazy || (s.p === 2 && style === "normal")))
    doIt("smart", 0);
  if (lazy) {
    rare(true);
    if (s.reg) set("mode", 3);
    return;
  }
  switch (s.p) {
    case 0: {
      const odd = sprint || explore || !full || c.y === c.z;
      rare(odd);
      const i = odd ? c.z : c.x;
      direction(explore ? -1 : c.pair[i] === ring(i, 1) ? 1 : -1);
      set(
        "mode",
        order(s, i)[position(s)] === c.y || (s.zone < 3 && i === c.y)
          ? 1
          : !full && fast
            ? 2
            : 0,
      );
      break;
    }
    case 1: {
      rare(sprint || !full || explore);
      const a = ring(c.y, -position(s)),
        b = ring(c.y, position(s));
      if (s.reg || sprint) pick(a === c.z || a === c.x ? a : b);
      const i = lead(s, c);
      const diff = c.temp - s.acid;
      if (s.reg && (!fast || Math.abs(diff) < 4)) {
        direction(ring(i, position(s)) === c.y ? 1 : -1);
        set("mode", 3);
      } else {
        const sign = diff > 0 ? 1 : -1;
        direction(Math.abs(diff) < 3 && c.wind ? -c.wind : sign);
        set("mode", Math.abs(diff) < 4 ? 1 : sign === 1 ? 2 : 0);
      }
      break;
    }
    case 2: {
      rare(true);
      const best = ids
        .map((i) =>
          [1, -1].map((d) => {
            const v = predict({ ...s, dir: d, mode: 0 }, c, i);
            return {
              i,
              d,
              w: v.rate + v.list.reduce((a, b) => a + Math.min(3, b), 0),
            };
          }),
        )
        .flat()
        .sort((a, b) => b.w - a.w)[0];
      if (s.smart) {
        const choices = ids.slice(0, 3).flatMap((mode) =>
          [1, -1].map((dir) => {
            const v = predict({ ...s, mode, dir }, c);
            const w = v.rate + (full ? 6 : 3) * v.income + Math.min(...v.list);
            return { dir, mode, w };
          }),
        );
        const top = choices.sort((a, b) => b.w - a.w)[0];
        const held = choices.find((a) => a.dir === s.dir && a.mode === s.mode);
        if (top.w > held.w + 3) {
          set("mode", top.mode);
          direction(top.dir);
        }
      } else {
        pick(best.i);
        direction(best.d);
      }
      break;
    }
    case 3: {
      rare(true);
      const i = high(s.pop.map((n, j) => n + 3 * c.food[j]));
      if (sprint) pick(i);
      direction(
        ring(i, 1) === c.z ||
          (ring(i, -1) !== c.z && s.pop[ring(i, 1)] < s.pop[ring(i, -1)])
          ? 1
          : -1,
      );
      if (s.pop[i] > 85) set("mode", 1);
      else if (s.pop[i] < 45) set("mode", 2);
      else if (
        (s.pop[i] < 65 && s.mode === 1) ||
        (s.pop[i] > 70 && s.mode === 2)
      )
        set("mode", 0);
      break;
    }
    case 4: {
      rare(sprint || !full);
      const i = sprint || explore ? s.fav : full ? c.x : c.z;
      if (sprint || explore) pick(i);
      direction(ring(i, position(s)) === c.y ? 1 : -1);
      if (s.acid > 60) set("mode", 0);
      else if (s.acid < 40) set("mode", 1);
      break;
    }
  }
}
