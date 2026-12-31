import { target, high } from "./rules.js";
export function fresh() {
  return {
    p: 0,
    zone: 0,
    work: 0,
    total: 0n,
    age: 0,
    manual: 0,
    pin: -1,
    dir: 1,
    mode: 0,
    rare: false,
    stock: 0,
    level: [0, 0],
    boost: 0,
    acid: 50,
    bins: [0, 0, 0, 0],
    pop: [50, 50, 50, 50],
    fav: 0,
    votes: [0, 0, 0, 0],
    special: 0,
    alive: 0,
    quiet: 0,
    hungry: 0,
    tasted: 0,
    secret: false,
    other: false,
    placed: false,
    end: 0,
    last: 0n,
    smart: false,
    reg: false,
    tap: false,
    mother: 0,
  };
}
export const ready = (s) => s.zone === 5 && s.work >= target(s);
export function advance(s) {
  if (!ready(s) || s.placed) return false;
  if (s.p === 4) {
    s.placed = true;
    return true;
  }
  if (s.p === 2) s.fav = high(s.votes);
  Object.assign(s, {
    p: s.p + 1,
    zone: 0,
    work: 0,
    pin: -1,
    age: 0,
    acid: 50,
    mode: 0,
    level: [0, 0],
    smart: false,
    reg: false,
    tap: false,
    mother: 0,
    stock: Math.min(600, s.stock),
  });
  if (s.p === 4) s.mode = 2;
  return true;
}
export function finish(s, i) {
  if (!s.placed || s.end) return false;
  s.pin = i;
  s.end =
    s.secret && s.other && s.quiet > s.age / 3 && i === s.fav
      ? 4
      : s.alive > s.hungry &&
          s.special > s.votes.reduce((a, b) => a + b) / 3 &&
          i !== s.fav
        ? 3
        : s.quiet >= s.age / 2
          ? 2
          : 1;
  return true;
}
