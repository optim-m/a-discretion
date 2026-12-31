import { fresh, ready } from "./progress.js";
import { target } from "./rules.js";
export const key = "adiscretion.01.";
export const pack = (s, date) =>
  JSON.stringify({ version: 2, date, s }, (_, v) =>
    typeof v === "bigint" ? String(v) : v,
  );
export function unpack(raw) {
  if (!raw || raw.length > 10000) throw Error();
  const { version, date, s } = JSON.parse(raw);
  if (version === 1) {
    s.smart = false;
    s.placed = !!s.end;
    s.tap = false;
    s.mother = 0;
  } else if (version !== 2) throw Error();
  const valid = (n, m = 9000000000000, min = 0) =>
    Number.isSafeInteger(n) && n >= min && n <= m;
  if (!valid(date, 8640000000000000)) throw Error();
  const limits = {
    p: 4,
    zone: 5,
    work: 70000,
    manual: 5,
    pin: 3,
    dir: 1,
    mode: 3,
    stock: 6000,
    level: 4,
    boost: 2,
    acid: 100,
    bins: 36,
    pop: 100,
    fav: 3,
    tasted: 15,
    end: 4,
    mother: 300,
  };
  const model = fresh();
  if (Object.keys(model).length !== Object.keys(s).length) throw Error();
  for (const [k, v] of Object.entries(model)) {
    const x = s[k];
    if (typeof v === "bigint") {
      if (typeof x !== "string" || !/^\d{1,48}$/.test(x)) throw Error();
      s[k] = BigInt(x);
    } else if (Array.isArray(v)) {
      if (
        !Array.isArray(x) ||
        x.length !== v.length ||
        !x.every((n) => valid(n, limits[k]))
      )
        throw Error();
    } else if (
      typeof v === "boolean"
        ? typeof x !== "boolean"
        : !valid(x, limits[k], ["dir", "pin"].includes(k) ? -1 : 0)
    )
      throw Error();
  }
  if (
    (s.smart && s.zone < 2) ||
    !s.dir ||
    s.work > target(s) ||
    (s.work === target(s) && !ready(s)) ||
    (s.reg && s.p !== 1) ||
    (s.mode === 3 && !s.reg) ||
    s.total < s.last ||
    (s.placed && (!ready(s) || s.p !== 4)) ||
    (s.end && (!s.placed || s.pin < 0)) ||
    (s.manual < 5 && (s.p || s.age || s.zone)) ||
    s.quiet > s.age ||
    s.hungry > s.age
  )
    throw Error();
  return { date, s };
}
