import {
  predict,
  context,
  order,
  scale,
  high,
  prices,
  position,
  ids,
  nextChange,
  target,
} from "./rules.js";
import { ready } from "./progress.js";
import {
  plates as names,
  note,
  actions,
  bridges,
  ending,
  places,
} from "./story.js";
import { fork, knife, art } from "./art.js";
export const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
const sign = (n) => (n > 0 ? "+" + n : String(n).replace("-", "−"));
const count = (n) => fmt(n).split("\u202f").join("\u202f<wbr>");
const idx = ["I", "II", "III", "IV"];
const b = (key, label, n = 0, on = false, off = false) =>
  `<button data-k="${key}" data-n="${n}" ${["mode", "boost", "rare", "smart"].includes(key) ? 'aria-pressed="' + on + '"' : ""} class="${on ? "on" : ""}" ${off ? "disabled" : ""}>${label}</button>`;
const hint = (s) =>
  [
    "Choisissez une entrée. Touchez une assiette pour la faire passer en tête.",
    "Visez l’acidité demandée. La souche en tête et le sens modifient la cuve.",
    "Faites passer un buffet en tête pour changer la répartition des portions.",
    "Prélevez en tête. Jusqu’à 3 cellules passent de la première colonie à la deuxième.",
    (s.zone >= 3 ? "Les trois" : "Les deux") +
      " premiers gènes s’additionnent. Gardez la satiété entre 30 et 70.",
  ][s.p];
function line(s, c, i, v) {
  const tag = i === c.z && s.manual >= 5 ? " ⁕" : "";
  return [
    "+" + c.taste[i] + tag + " → " + names[c.pair[i]],
    "Souche +" + (i === c.x ? 10 : i === c.z ? 6 : 2) + tag,
    s.bins[i] +
      "/36 · besoin " +
      c.demand[i] +
      " · " +
      sign((v.list[i] ?? 0) - s.bins[i]),
    s.pop[i] +
      "/100 · vivres " +
      c.food[i] +
      tag +
      " · " +
      sign((v.list[i] ?? 0) - s.pop[i]),
    "+" + c.genes[i] + tag + " · satiété " + sign([-3, 2, -1, 3][i]),
  ][s.p];
}
function surface(s, c, v, final) {
  const seq = order(s, v.first);
  const hand = s.manual < 5;
  const text = final
    ? "Une dernière fois, à vous de choisir ce qui vient en premier. Ce geste clôt la partie."
    : hand
      ? hint(s)
      : [
          "Touchez une assiette pour fixer l’entrée. La flèche indique la suite idéale (+11).",
          hint(s),
          hint(s),
          hint(s),
          hint(s),
        ][s.p];
  return `<section class="table"><div class="top"><h2>${places[s.p][s.zone]}</h2><strong>${hand ? "À vous" : final ? "Service final" : s.pin < 0 ? (s.smart ? "Miette · meilleur score" : "Miette choisit") : "Tête fixée"}</strong></div>
 <p class="hint">${text}</p>
 <div class="cloth">${fork}${seq.map((i, j) => `<button data-k="plate" data-n="${i}" class="dish ${!j && !hand && !final ? "lead" : ""}" aria-label="${names[i]} en tête, ${predict(s, c, i).rate} points"><span>${idx[j]} · ${names[i]}</span>${art(i, final ? 0 : s.p, s.p === 2 ? s.bins[i] : s.pop[i])}${final ? "" : `<small>${line(s, c, i, v)}</small><b>${predict(s, c, i).rate} pts en tête</b>`}</button>`).join("")}${knife}</div>
 <div class="under">${!s.manual ? "Chaque série donne des bouchées. Cherchez le meilleur ordre." : final ? "Le couvert est à votre nom." : `${b("dir", "Inverser " + (s.dir > 0 ? "↷" : "↶"))}${hand ? "Suite idéale après l’entrée → +11 points" : b("auto", "Confier à Miette", 0, s.pin < 0, s.pin < 0)}${s.zone >= 2 ? b("smart", s.smart ? (s.pin < 0 ? "Score auto · −1 miette/s" : "Score auto suspendu") : "Score auto · −1 miette/s", 0, s.smart) : ""}<span>${hand ? "Ordre libre" : "Variation dans " + nextChange(s) + " s"}</span>`}</div></section>`;
}
function ledger(s, c, v) {
  const hand = s.manual < 5;
  const z = target(s);
  const title = [
    "Service",
    "Fermentation",
    "Expédition",
    "Symbiose",
    "Hérédité",
  ][s.p];
  return `<aside><h3>${title} <i>✳</i></h3>
 <div class="row"><strong>${hand ? "Dernier gain" : "Points / s"}</strong><em>${hand ? "+" + fmt(s.last) : v.rate}</em></div>
 ${!s.manual ? "<p>La première assiette donne le ton. Son voisin idéal est indiqué après la flèche.</p><p>Le total prévu pour chaque entrée figure sous le plat.</p>" : `<p>${hand ? "Si vous gardez cet ordre : " : ""}${v.detail}</p><p>Base 8 · outils +${s.level[0] * 4} · dépense +${v.spend ? 16 + s.level[1] * 8 : 0}${s.zone ? " · mère +" + v.extra : ""}</p>`}
 <div class="rule"></div><div class="row"><strong>${hand ? "Gestes appris" : "Expansion"}</strong><b>${hand ? s.manual + " / 5" : fmt(s.work) + " / " + fmt(z)}</b></div>
 <meter min="0" max="${hand ? 5 : z}" value="${hand ? s.manual : s.work}"></meter>
 <p>${hand ? "Après 5 services, Miette pourra choisir seule." : ready(s) ? "Décision en attente · activité maintenue." : s.zone === 5 ? "Au seuil, Miette sollicitera votre avis." : "Au seuil, une même série vaudra dix fois plus."}</p>
 ${hand ? "" : `<div class="row"><strong>Bouchées par point</strong></div><div class="unit">${count(scale(s))}</div>`}</aside>`;
}
function desk(s, c, v) {
  const hand = s.manual < 5;
  const name = names[c.y],
    a = idx[position(s)];
  const modes = [
    ["Fixe +5", "Pari +15", "Épargne"],
    ["−3", "Neutre", "+3"],
    ["5·4·3·2", "8·3·2·1", "3 partout"],
    ["Prendre 4", "Prendre 8", "Prendre 2"],
    ["−3", "+3", "Frein"],
  ][s.p];
  const info = [
    "Pari si " +
      name +
      (s.zone >= 3 ? " en " + a : a === "I" ? " en I" : " en I ou " + a) +
      ". Épargne : +3 miettes.",
    "Acidité " +
      s.acid +
      " / cible " +
      c.temp +
      " · " +
      sign(v.delta) +
      "/s. Air " +
      sign(c.wind) +
      ", sens " +
      sign(s.dir * (s.zone >= 3 ? 2 : 1)) +
      ". " +
      name +
      " en " +
      a +
      " : +16. Manuel +6.",
    (s.zone >= 3
      ? "IV vide reçoit 2 de plus. "
      : "Envoi par rang et par seconde. ") +
      "3 partout : +2 miettes. Chaque table satisfaite +4, toutes +15 et +1 miette.",
    "Perte 1 par colonie et par seconde. Toutes à " +
      (s.zone >= 3 ? 35 : 20) +
      " minimum : +18. " +
      names[c.z] +
      " en II : +13. Prendre 2 : +3 miettes.",
    "Satiété " +
      s.acid +
      " · " +
      sign(v.delta) +
      "/s. Hôte " +
      sign(c.wind) +
      ". Frein vers 50 (±2), sinon +6 pts. " +
      name +
      " en " +
      a +
      " : +16. Équilibre +22.",
  ][s.p];
  const policies = [
    "Série +4 pts. Exception ⁕ en tête : +9 pts et +2 miettes.",
    "Série : souche forte. Exception ⁕ en tête : plus tolérante, +2 miettes.",
    "Série : plus gros besoin, +6 pts. Exception : petit besoin et 2 dépannages depuis IV.",
    "Série : plus peuplée. Exception : ajoute 6 fois les vivres au tri et +1 miette.",
    "Série : gène fort. Exception : gène faible et +2 miettes.",
  ];
  const goal = [
    "Accord idéal avec exception ⁕ en tête",
    "Écart ≤ 5 et mélange +16",
    "Toutes servies avec des restes",
    "Coexistence et refuge +13",
    "Équilibre avec " + names[s.fav] + " en tête",
  ][s.p];
  return `<div class="desk"><section><h3>${["La salle", "La cuve", "Le convoi", "La récolte", "La greffe"][s.p]}</h3>
 <div class="buttons">${modes.map((m, i) => b("mode", m, i, s.mode === i)).join("")}</div>
 <p>${info}</p>
 ${s.p === 1 ? (s.reg ? b("mode", "Suivre la cible · ±1/s", 3, s.mode === 3) : b("reg", "Régulateur ±1/s · 500 miettes", 0, false, s.stock < 500)) : ""}
 ${hand ? "" : `<div class="buttons">${b("rare", "Série", 0, !s.rare)}${b("rare", "Exception ⁕", 1, s.rare)}</div><p>${policies[s.p]}</p>`}
 ${s.p >= 3 ? "<strong>Mémoire · " + names[s.fav] + " en tête +" + (s.p === 3 ? "6 · vivres +1" : "7") + "</strong>" : ""}
 </section>
 <section><h3>Miettes <small>${fmt(s.stock)} / 6 000</small></h3>
 <p>${hand ? "Par geste" : "Par seconde"} +${v.income} − ${v.spend} · excédent perdu</p>
 ${
   hand
     ? "Conservez-les pour équiper Miette."
     : `<div class="buttons">${["Garder", "Seuil 400", "Dépenser"].map((m, i) => b("boost", m, i, s.boost === i)).join("")}</div>
 <p>6 miettes → +${16 + 8 * s.level[1]} pts si le solde le permet. Seuil : laisser 400 en réserve.</p>
 ${s.level.map((l, i) => b("buy", `${i ? "Dépense +8" : "Base +4"} · niv. ${l} &nbsp; ${l === 4 ? "max." : fmt(prices[l]) + " miettes"}`, i, false, l === 4 || s.stock < prices[l])).join("")}`
 }
 </section>
 <section>${
   s.zone
     ? `<h3>La mère <small>${s.mother} / 300</small></h3><p>${goal} → +2/s. Solde ${sign(v.growth)}/s.</p>
 ${b("tap", s.tap ? "Puiser · revenir à la garde" : "Garder · passer au puisage")}
 <p>Garde +1 pt par 30. Puisage : 2/s pour +22 pts.</p>`
     : ""
 }
 <p class="quote"><b>Miette</b> &nbsp;${note(s)}</p>
 ${s.p === 0 && s.tasted ? "<small>Sur la mie · " + ids.map((i) => (s.tasted & (1 << i) ? "MIET"[i] : "·")).join(" ") + "</small>" : ""}
 ${s.p === 3 && s.other ? "<small>Gravé dans le pain · MIETTE</small>" : ""}
 </section></div>`;
}
function endingView(s) {
  const [title, text, voice] = ending[s.end];
  return `<section class="end">${art(s.pin, 0, 0)}<h2>${title}</h2><p>${text}</p><p><i>${voice}</i></p><strong>Fin · ${names[s.pin]} en tête</strong><p>Votre partie est conservée. Pour recommencer, ouvrez Sauvegarde.</p></section>`;
}
function patch(old, node) {
  if (old.isEqualNode(node)) return;
  if (old.nodeName !== node.nodeName) {
    old.replaceWith(node);
    return;
  }
  if (old.nodeType === 3) {
    old.data = node.data;
    return;
  }
  if (old.tagName === "svg") {
    old.replaceWith(node);
    return;
  }
  for (const a of [...old.attributes])
    if (!node.hasAttribute(a.name)) old.removeAttribute(a.name);
  for (const a of node.attributes)
    if (old.getAttribute(a.name) !== a.value) old.setAttribute(a.name, a.value);
  while (old.childNodes.length > node.childNodes.length) old.lastChild.remove();
  [...node.childNodes].forEach((child, i) =>
    old.childNodes[i] ? patch(old.childNodes[i], child) : old.append(child),
  );
}
function put(el, html) {
  const tmp = el.cloneNode(false);
  tmp.innerHTML = html;
  patch(el, tmp);
}
let digits = 1;
export function render(s) {
  const c = context(s),
    v = predict(s, c),
    gate = ready(s),
    final = s.placed;
  const game = document.getElementById("game"),
    tot = document.getElementById("totals");
  document.body.className = s.p >= 3 ? "night" : "";
  const old = [...game.querySelectorAll(".dish")].map((e) => [
    e.dataset.n,
    e.getBoundingClientRect(),
  ]);
  const active = document.activeElement;
  put(
    tot,
    `<div><div class="label">Bouchées redemandées</div><div id="number">${count(s.total)}</div></div><div class="pace">${s.placed ? "Service terminé" : s.manual < 5 ? "Service à la main" : `<strong>+${count(BigInt(v.rate) * scale(s))} / s</strong><br>${gate ? "À vous de décider" : "Encore " + fmt(target(s) - s.work) + " points"}`}</div>`,
  );
  if (
    String(s.total).length > digits &&
    tot.animate &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    tot.animate([{ background: "#ffda7d" }, { background: "#fff9e9" }], 600);
  digits = String(s.total).length;
  const focus = active.classList.contains("dish") ? active.dataset.n : null;
  put(
    game,
    s.end
      ? endingView(s)
      : final
        ? surface(s, c, v, true)
        : `${gate && !final ? `<div class="choice"><span>${s.p === 4 ? "Prendre place arrête définitivement la production. Il restera à composer votre propre service." : bridges[s.p] + "<br>Choix définitif · outils et mère remplacés · 600 miettes transférables."}</span>${b("next", actions[s.p] || "Prendre place")}</div>` : ""}
 <div class="spread">${surface(s, c, v, final)}${ledger(s, c, v)}</div>
 ${s.manual ? desk(s, c, v) : '<p class="intro"><b>Miette</b> &nbsp; ' + note(s) + "</p>"}`,
  );
  for (const el of game.querySelectorAll(".dish")) {
    if (el.dataset.n === focus && el !== active)
      el.focus({ preventScroll: true });
    const r = old.find(([i]) => i === el.dataset.n)?.[1],
      t = el.getBoundingClientRect();
    if (
      r &&
      (r.x !== t.x || r.y !== t.y) &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      el.animate(
        [
          {
            transform: "translate(" + (r.x - t.x) + "px," + (r.y - t.y) + "px)",
          },
          { transform: "none" },
        ],
        280,
      );
  }
}
