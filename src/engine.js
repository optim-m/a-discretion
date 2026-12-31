import { predict, scale, target, cap, clamp, prices } from "./rules.js";
import { ready, advance, finish } from "./progress.js";
export function step(s) {
  if (s.placed) return;
  const v = predict(s);
  s.last = BigInt(v.rate) * scale(s);
  s.total += s.last;
  s.stock = clamp(s.stock + v.income - v.spend, cap);
  s.mother = clamp(s.mother + v.growth, 300);
  s.work += v.rate;
  if (s.p < 3) {
    s.votes[v.first]++;
    if (s.rare) s.special++;
  }
  if (s.p === 1 || s.p === 4) s.acid += v.delta;
  if (s.p === 2) s.bins = v.list;
  if (s.p === 3) {
    s.pop = v.list;
    if (v.odd) s.alive++;
    if (s.secret && s.pop.every((n) => n >= 80)) s.other = true;
  }
  if (s.p === 4) {
    if (v.odd) s.quiet++;
    if (s.acid < 30) s.hungry++;
  }
  if (s.p === 0 && s.rare && v.odd && s.dir === -1) {
    s.tasted |= 1 << v.first;
    if (s.tasted === 15) s.secret = true;
  }
  if (s.manual < 5) {
    s.manual++;
    s.pin = s.manual === 5 ? -1 : v.first;
  } else s.age++;
  while (s.work >= target(s)) {
    if (s.zone === 5) {
      s.work = target(s);
      break;
    }
    s.work -= target(s);
    s.zone++;
  }
}
export function act(s, key, n = 0) {
  if (s.end || !Number.isInteger(n) || n < 0 || n > 3) return false;
  if (s.placed) return key === "plate" && finish(s, n);
  switch (key) {
    case "plate":
      if (s.manual < 5) {
        s.pin = n;
        step(s);
        return true;
      }
      if (s.pin === n) return false;
      s.pin = n;
      break;
    case "dir":
      if (!s.manual) return false;
      s.dir *= -1;
      break;
    case "auto":
      if (s.pin < 0) return false;
      s.pin = -1;
      break;
    case "rare":
      if (s.manual < 5) return false;
      s.rare = !s.rare;
      break;
    case "mode":
      if (s.mode === n || !s.manual || (n === 3 && !s.reg)) return false;
      s.mode = n;
      break;
    case "smart":
      if (s.zone < 2) return false;
      s.smart = !s.smart;
      s.pin = -1;
      break;
    case "tap":
      if (!s.zone) return false;
      s.tap = !s.tap;
      break;
    case "boost":
      if (s.manual < 5 || n > 2 || s.boost === n) return false;
      s.boost = n;
      break;
    case "buy": {
      const cost = prices[s.level[n]];
      if (s.manual < 5 || !cost || cost > s.stock) return false;
      s.stock -= cost;
      s.level[n]++;
      break;
    }
    case "reg":
      if (s.reg || s.p !== 1 || s.stock < 500) return false;
      s.reg = true;
      s.stock -= 500;
      s.mode = 3;
      break;
    case "next":
      return advance(s);
    default:
      return false;
  }
  return true;
}
// Once a decision stops expansion, skip only identical production cycles.
export function run(s, seconds) {
  if (s.manual < 5 || s.placed) return;
  let mark;
  while (seconds > 0) {
    if (seconds >= 912 && ready(s) && s.age % 912 === 0) {
      const key = [
        s.stock,
        s.mother,
        s.acid,
        ...s.bins,
        ...s.pop,
        s.tasted,
        s.other,
      ].join();
      if (mark?.key === key) {
        const dt = s.age - mark.age;
        const times = Math.floor(seconds / dt);
        if (times) {
          s.total += (s.total - mark.total) * BigInt(times);
          for (const k of ["age", "alive", "special", "quiet", "hungry"])
            s[k] += (s[k] - mark[k]) * times;
          s.votes = s.votes.map((n, i) => n + (n - mark.votes[i]) * times);
          seconds -= times * dt;
          continue;
        }
      }
      if (!mark || s.age - mark.age > 912 * 40)
        mark = { ...s, key, votes: [...s.votes] };
    }
    step(s);
    seconds--;
  }
}
