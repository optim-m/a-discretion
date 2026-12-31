export const ids = [0, 1, 2, 3],
  prices = [400, 1100, 2200, 4000];
export const cap = 6000;
export const clamp = (n, m = 100) => Math.min(m, Math.max(0, n));
export const high = (a) => a.indexOf(Math.max(...a));
export const scale = (s) => 10n ** BigInt(6 * s.p + s.zone);
export const target = (s) =>
  [23900, 30400, 34500, 30900, 33700][s.p] + s.zone * 4900;
export const ring = (i, d) => (i + d + 4) % 4;
export const clock = (s) => (s.manual < 5 ? s.manual * 38 : s.age);
export function context(s, offset = 0) {
  const t = clock(s) + offset;
  const a = Math.floor(t / 38) % 24,
    b = Math.floor(t / 57) % 16;
  const x =
    (a +
      [0, 0, 2, 2, 0, 0, 2, 2, 2, 0, 0, 2][Math.floor(a / 2)] +
      s.zone +
      s.p) %
    4;
  const y = (b * 3 + s.zone + 1 + Math.floor(a / 3)) % 4;
  const z = ring(x, 1 + (a % 3));
  const wind = [-1, 1, 0, 1, -1, 0, 1, -1][b % 8];
  const taste = ids.map((i) =>
    i === x ? 12 : i === z ? 2 : i === ring(x, 1) ? 8 : 5,
  );
  const pair = ids.map((i) => ring(i, (a * 7 + i * 3 + b) % 5 < 2 ? -1 : 1));
  const temp = 20 + 20 * x;
  const demand = ids.map((i) =>
    i === x ? 6 + (s.zone % 3) : i === z ? 1 : i === y ? 4 : 3,
  );
  const food = ids.map((i) => (i === x ? 6 : i === z ? 0 : i === y ? 4 : 2));
  const genes = ids.map((i) => (i === x ? 12 : i === z ? 3 : i === y ? 9 : 6));
  return { x, y, z, wind, taste, pair, temp, demand, food, genes };
}
export const nextChange = (s) =>
  Math.min(38 - (clock(s) % 38), 57 - (clock(s) % 57));
export function order(s, i) {
  return ids.map((j) => ring(i, s.dir * j));
}
export function lead(s, c) {
  if (s.pin !== -1) return s.pin;
  if (s.smart) return high(ids.map((i) => predict(s, c, i).rate));
  if (s.p === 3)
    return s.rare ? high(s.pop.map((n, i) => n + c.food[i] * 6)) : high(s.pop);
  if (s.p === 4) return s.rare ? c.z : c.x;
  return s.rare ? c.z : c.x;
}
export const position = (s) => [1, 3, 0, 2, 3, 1][s.zone];
export function predict(s, c = context(s), i = lead(s, c)) {
  const [first, second, third, last] = order(s, i);
  const k = s.mode;
  let score = 0,
    income = 2,
    delta = 0,
    list = [],
    detail = "",
    odd = false;
  const rare = s.rare;
  const accent = order(s, i)[position(s)];
  switch (s.p) {
    case 0: {
      const match = c.pair[i] === second;
      odd = rare && i === c.z;
      const crowd = c.y === accent || (s.zone < 3 && c.y === first);
      score =
        c.taste[i] +
        (match ? 11 : 0) +
        (odd ? 9 : rare ? 0 : 4) +
        (k === 0 ? 5 : k === 1 ? (crowd ? 15 : 0) : 0);
      income += (odd ? 2 : 0) + (k === 2 ? 3 : 0);
      detail =
        "Entrée +" +
        c.taste[i] +
        " · accord +" +
        (match ? 11 : 0) +
        " · " +
        (odd ? "exception +9" : rare ? "hors consigne +0" : "série +4") +
        " · salle +" +
        (k === 0 ? 5 : k === 1 && crowd ? 15 : 0);
      break;
    }
    case 1: {
      const dist = Math.abs(s.acid - c.temp);
      const yeast = i === c.x ? 10 : i === c.z ? 6 : 2;
      odd = rare && i === c.z;
      delta =
        c.wind +
        s.dir * (s.zone >= 3 ? 2 : 1) +
        (k === 0
          ? -3
          : k === 2
            ? 3
            : k === 3
              ? Math.sign(c.temp - s.acid) -
                c.wind -
                s.dir * (s.zone >= 3 ? 2 : 1)
              : 0);
      delta = clamp(s.acid + delta) - s.acid;
      const quality = Math.max(0, 24 - Math.floor(dist / (odd ? 3 : 2)) * 2);
      score = yeast + quality + (accent === c.y ? 16 : 0) + (k === 3 ? 0 : 6);
      income += odd ? 2 : 0;
      detail =
        "Souche +" +
        yeast +
        " · acidité +" +
        quality +
        " · mélange +" +
        (accent === c.y ? 16 : 0) +
        " · conduite +" +
        (k === 3 ? 0 : 6);
      break;
    }
    case 2: {
      const allot =
        k === 0 ? [5, 4, 3, 2] : k === 1 ? [8, 3, 2, 1] : [3, 3, 3, 3];
      const avail = ids.map(
        (j) =>
          s.bins[j] +
          allot[order(s, i).indexOf(j)] +
          (s.zone >= 3 && j === last && s.bins[j] === 0 ? 2 : 0),
      );
      if (rare) {
        let spare = 2;
        for (const j of [last, third, second, first]) {
          const extra = Math.min(spare, Math.max(0, c.demand[j] - avail[j]));
          avail[j] += extra;
          spare -= extra;
        }
      }
      let complete = 0,
        served = 0;
      list = avail.map((n, j) => {
        served += Math.min(n, c.demand[j]);
        if (n >= c.demand[j]) complete++;
        return clamp(n - c.demand[j], 36);
      });
      odd = complete === 4;
      score = served + complete * 4 + (odd ? 15 : 0) + (rare ? 0 : 6);
      income += (k === 2 ? 2 : 0) + (odd ? 1 : 0);
      detail =
        served +
        " livrés · " +
        complete +
        " tables comblées sur 4 · banquet +" +
        (odd ? 15 : 0) +
        " · série +" +
        (rare ? 0 : 6);
      break;
    }
    case 3: {
      const take = [4, 8, 2][k];
      const transfer = Math.min(
        3,
        Math.floor(s.pop[first] / 4),
        100 - s.pop[second],
      );
      const used = Math.min(s.pop[first] - transfer, take);
      list = s.pop.map((n, j) =>
        clamp(
          n +
            c.food[j] +
            (j === s.fav ? 1 : 0) +
            (j === second ? transfer : 0) -
            (j === first ? transfer + used : 0) -
            1,
        ),
      );
      odd = list.every((n) => n >= (s.zone >= 3 ? 35 : 20));
      const nest = second === c.z ? 13 : 0;
      score = used * 3 + (odd ? 18 : 0) + nest + (first === s.fav ? 6 : 0);
      income += k === 2 ? 3 : rare ? 1 : 0;
      detail =
        "Prélèvement +" +
        used * 3 +
        " · coexistence +" +
        (odd ? 18 : 0) +
        " · refuge +" +
        nest +
        " · mémoire +" +
        (first === s.fav ? 6 : 0);
      break;
    }
    case 4: {
      const effect = [-3, 2, -1, 3];
      const force =
        effect[first] +
        effect[second] +
        c.wind +
        (s.zone >= 3 ? effect[third] : 0);
      delta =
        clamp(
          s.acid +
            force +
            (k === 0 ? -3 : k === 1 ? 3 : -Math.sign(s.acid - 50) * 2),
        ) - s.acid;
      odd = s.acid >= 30 && s.acid <= 70;
      const harmony = odd ? 22 : 0;
      const pair = accent === c.y ? 16 : 0;
      score =
        c.genes[i] +
        pair +
        harmony +
        (first === s.fav ? 7 : 0) +
        (k === 2 ? 0 : 6);
      income += rare ? 2 : 0;
      detail =
        "Gène +" +
        c.genes[i] +
        " · liaison +" +
        pair +
        " · équilibre +" +
        harmony +
        " · mémoire +" +
        (first === s.fav ? 7 : 0) +
        " · greffe +" +
        (k === 2 ? 0 : 6);
      break;
    }
  }
  if (s.smart && s.pin === -1) income--;
  const spend =
    s.boost === 0 || s.stock < 6 + (s.boost === 1 ? 400 : 0) ? 0 : 6;
  const valid = [
    c.pair[first] === second && odd,
    Math.abs(s.acid - c.temp) <= 5 && accent === c.y,
    odd && list.every((n) => n > 0),
    odd && second === c.z,
    odd && first === s.fav,
  ][s.p];
  const draw = s.zone > 0 && s.tap && s.mother >= 2;
  const growth = s.zone > 0 ? (valid ? 2 : 0) - (draw ? 2 : 0) : 0;
  const extra = draw ? 22 : Math.floor(s.mother / 30);
  const rate =
    8 + extra + score + s.level[0] * 4 + (spend ? 16 + 8 * s.level[1] : 0);
  return {
    first,
    second,
    third,
    last,
    rate,
    income,
    spend,
    delta,
    list,
    detail,
    odd,
    growth,
    valid,
    extra,
  };
}
