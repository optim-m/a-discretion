import { act, run } from "./engine.js";
import { fresh, ready } from "./progress.js";
import { key, pack, unpack } from "./save.js";
import { render, fmt } from "./view.js";
import { places, lines } from "./story.js";
const $ = (id) => document.getElementById(id);
const status = $("status"),
  msg = $("notice");
let memory,
  latest,
  started = false,
  until = 0,
  broken = false;
function read() {
  if (broken && memory) return memory;
  try {
    return localStorage.getItem(key + "main") ?? memory;
  } catch {
    broken = true;
    return memory;
  }
}
function write(raw, old) {
  memory = raw;
  try {
    if (old) {
      unpack(old);
      const previous = localStorage.getItem(key + "copy");
      if (
        !previous ||
        Date.now() - Number(localStorage.getItem(key + "backupAt")) >= 60000
      ) {
        localStorage.setItem(key + "copy", old);
        localStorage.setItem(key + "backupAt", String(Date.now()));
      }
    }
    localStorage.setItem(key + "main", raw);
  } catch {
    broken = true;
  }
}
const locked = (fn) =>
  navigator.locks ? navigator.locks.request(key, fn) : fn();
const show = (s) => {
  render(s);
  document.documentElement.style.setProperty(
    "--offset",
    $("totals").offsetHeight + 10 + "px",
  );
};
function tick(command, n) {
  locked(() => {
    let raw = read(),
      now = Date.now(),
      state;
    if (!raw) state = { s: fresh(), date: now };
    else
      try {
        state = unpack(raw);
      } catch {
        try {
          state = unpack(localStorage.getItem(key + "copy"));
          raw = null;
          msg.textContent = "Copie de secours restaurée.";
        } catch {
          broken = true;
          state = memory ? unpack(memory) : { s: fresh(), date: now };
          raw = null;
        }
      }
    const { s } = state;
    let date = state.date;
    const dt = Math.max(0, Math.floor((now - date) / 1000));
    const total = s.total;
    if (dt) run(s, dt);
    if (dt >= 60 && s.total > total) {
      msg.textContent =
        "Retour · +" +
        fmt(s.total - total).replaceAll(" ", " \u200b") +
        " bouchées · " +
        places[s.p][s.zone] +
        " · " +
        (ready(s)
          ? "décision en attente"
          : "stock " + fmt(s.stock) + " miettes");
      until = now + 18000;
    } else if (until && now >= until) {
      msg.textContent = "";
      until = 0;
    }
    const manual = s.manual < 5;
    const changed = command && act(s, command, n);
    if ((dt && !s.placed && s.manual === 5) || !raw || changed) {
      date = manual && changed ? Math.max(date, now) : date + dt * 1000;
      const next = pack(s, date);
      write(next, raw);
      raw = next;
    }
    if (!started || latest !== raw || changed) {
      show(s);
      latest = raw;
      started = true;
    }
    status.textContent = broken
      ? "Stockage fragile · exportez votre partie"
      : now < date
        ? "Horloge reculée · gains suspendus"
        : "✓ Partie enregistrée ici";
  });
}
$("game").onclick = (e) => {
  const btn = e.target.closest("button");
  if (btn?.classList.contains("on") && btn.dataset.k !== "smart") return;
  if (btn && !btn.disabled) tick(btn.dataset.k, Number(btn.dataset.n));
};
function download(raw, title) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
  a.download = title + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const info = $("info");
$("options").onclick = () => {
  info.textContent = "";
  const box = $("archive");
  box.replaceChildren();
  const s = unpack(read()).s;
  const history = $("history");
  history.replaceChildren();
  for (let p = 0; p <= s.p; p++)
    for (let z = 0; z <= (p === s.p ? s.zone : 5); z++) {
      const line = document.createElement("p");
      line.textContent = places[p][z] + " — " + lines[p][z];
      history.prepend(line);
    }
  try {
    for (const k of Object.keys(localStorage).filter((k) =>
      k.startsWith(key + "end."),
    )) {
      const button = document.createElement("button");
      button.textContent =
        "Exporter la fin du " +
        new Date(+k.slice((key + "end.").length)).toLocaleString("fr");
      button.onclick = () => download(localStorage.getItem(k), "souvenir");
      box.append(button);
    }
  } catch {}
  $("settings").showModal();
};
$("export").onclick = () => download(read(), "a-discretion");
function replace(raw, reset = false) {
  try {
    const state = unpack(raw);
    if (state.date > Date.now() + 60000) throw Error();
    if (
      !confirm(
        reset
          ? "Recommencer et remplacer la partie en cours ? Une fin sera archivée."
          : "Remplacer la partie en cours par cette sauvegarde ?",
      )
    )
      return;
    locked(() => {
      const old = read();
      try {
        localStorage.setItem(key + "copy", old);
        localStorage.setItem(key + "backupAt", String(Date.now()));
        if (unpack(old).s.end)
          localStorage.setItem(key + "end." + Date.now(), old);
      } catch {
        info.textContent = "Impossible de conserver la partie. Exportez-la.";
        return;
      }
      write(pack(state.s, reset ? Date.now() : state.date), old);
      $("settings").close();
      msg.textContent = "";
      tick();
    });
  } catch {
    info.textContent = "Fichier invalide ou absent. Partie inchangée.";
  }
}
$("restore").onclick = () => replace(localStorage.getItem(key + "copy"));
$("reset").onclick = () => replace(pack(fresh(), Date.now()), true);
$("import").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = "";
  try {
    replace(f.size > 10000 ? "" : await f.text());
  } catch {
    info.textContent = "Lecture impossible.";
  }
};
tick();
setInterval(() => {
  if (!document.hidden) tick();
}, 500);
addEventListener("pageshow", () => tick());
document.addEventListener("visibilitychange", () => tick());
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {
    msg.textContent = "Cache hors connexion indisponible.";
  });
