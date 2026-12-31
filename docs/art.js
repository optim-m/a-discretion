const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const path = (d, fill = "none", other = "") =>
  '<path d="' + d + '" fill="' + fill + '" ' + other + "/>";
const dot = (x, y, r, f) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="none"/>`;
const fruit = [
  path("M82 34Q90 17 81 9", "none", 'stroke-width="5"') +
    path("M83 29Q49 34 39 15Q71 5 83 29Z", "#477852") +
    path("M81 28L48 17") +
    path(
      "M81 28C57 25 62 56 33 79C-4 115 56 159 99 135Q139 112 108 77C92 56 106 34 81 28Z",
      "#edb638",
    ) +
    path(
      "M84 33C77 61 125 96 87 126Q60 142 34 117Q52 146 92 134Q136 114 106 79Q97 69 95 50Z",
      "#d68633",
      'stroke="none"',
    ) +
    path(
      "M69 51Q65 67 50 80T38 103",
      "none",
      'stroke="#ffe697" stroke-width="8"',
    ) +
    many(68, (i) =>
      dot(
        53 + ((i * 31) % 49),
        70 + ((i * 73) % 51),
        (i % 3) * 0.45 + 0.45,
        "#81502e",
      ),
    ),
  path("M15 81L78 25Q130 30 142 76L132 112L18 130Z", "#e7ad58") +
    path("M15 81L77 25Q129 29 142 76Z", "#f8eaca") +
    path("M15 81L142 76L132 112L18 130Z", "#ffde93") +
    path(
      "M74 32Q109 34 131 75M19 123L132 106",
      "none",
      'stroke="#b87337" stroke-width="3"',
    ) +
    many(16, (i) =>
      path(
        "M" +
          (27 + ((i * 37) % 91)) +
          " " +
          (i < 8 ? 71 - ((i * 23) % 19) : 91 + ((i * 23) % 20)) +
          "l4 -3 3 2 5 -4 -3 6 -4 1 -2 5Z",
        "#558477",
        'stroke-width=".7"',
      ),
    ) +
    path(
      "M43 81l9 5 -1 8 10 5 6 -3 9 10 9 1M105 78l-8 9 -7 1 -2 7",
      "none",
      'stroke="#46756a" stroke-width="3"',
    ),
  path("M59 19C55 59 8 44 14 95Q25 135 73 111Q113 95 75 54L66 18Z", "#684367") +
    many(5, (i) =>
      path(
        "M61 30Q" + (i * 19 - 10) + " 91 45 109",
        "none",
        'stroke="#a07c98" stroke-width="1.5"',
      ),
    ) +
    path(
      "M119 28C106 53 60 49 47 93C32 137 108 158 130 117C149 81 118 68 125 31Z",
      "#f5d5a5",
      'stroke-width="4"',
    ) +
    path(
      "M114 53C101 74 68 67 57 98C49 124 102 145 121 112C136 87 112 80 114 53Z",
      "#b32f46",
      'stroke-width="1"',
    ) +
    many(70, (i) =>
      dot(
        93 + Math.sin(i * 4.8) * (i % 29),
        101 + Math.cos(i * 4.8) * (i % 25),
        1.25,
        "#ffc471",
      ),
    ),
  many(
    2,
    (i) =>
      `<g transform="translate(${i ? 84 : 5} ${i ? 48 : 32}) rotate(${i ? 18 : -20} 33 45)">` +
      path(
        "M32 0Q-5 5 4 41Q-5 73 34 90Q68 77 63 48Q74 7 32 0Z",
        i ? "#d59051" : "#eab66e",
      ) +
      path(
        "M33 1Q25 26 33 54T33 89M29 9Q17 7 12 28L21 23Q11 39 20 52L11 48Q13 68 27 72M40 11Q58 20 49 35L58 29Q59 50 45 54L53 56Q50 68 40 77M23 15L19 19M40 27L42 42M22 60L28 63",
        "none",
        'stroke="#774329" stroke-width="3"',
      ) +
      "</g>",
  ),
];
export function art(i, p, n) {
  const dish = p < 3;
  let inside = fruit[i];
  if (p === 1)
    inside =
      '<g transform="translate(30 34) scale(.64)">' +
      inside +
      "</g>" +
      many(13, (j) =>
        dot(
          34 + ((j * 43) % 87),
          31 + ((j * 61) % 92),
          (j % 4) + 2,
          "#94612588",
        ),
      );
  if (p === 2)
    inside =
      '<g transform="translate(37 34) scale(.56)">' +
      inside +
      "</g>" +
      many(
        16,
        (j) =>
          `<g transform="rotate(${22.5 * j} 76 76)">` +
          dot(76, 19, 4, j * 36 < 16 * n ? "#a82e21" : "#d7c8aa") +
          "</g>",
      );
  if (p === 3)
    inside = many(
      4 + Math.floor(n / 5),
      (j) =>
        `<g transform="translate(${76 + Math.sin(j * 2.4) * Math.sqrt(j) * 12} ${76 + Math.cos(j * 2.4) * Math.sqrt(j) * 12}) rotate(${j * 79})"><rect x="-10" y="-6" width="21" height="12" rx="6" fill="${["#e6b337", "#5ebcb1", "#f17da3", "#fa9045"][i]}"/>` +
        dot(-4, 0, 2, "#243731") +
        path("M8 4q12 2 10 -6t10 -4") +
        "</g>",
    );
  if (p === 4)
    inside = many(12, (j) => {
      let dx = 36 * Math.sin((j + i) * 0.54);
      return (
        path(
          "M" + (76 - dx) + " " + (20 + j * 10) + "h" + 2 * dx,
          "none",
          'stroke="#eedbad" stroke-width="5"',
        ) +
        dot(76 - dx, 20 + j * 10, 6, "#ed7052") +
        dot(76 + dx, 20 + j * 10, 6, "#7bd3a9")
      );
    });
  return `<svg aria-hidden="true" viewBox="0 0 180 180" stroke="#302a21" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="90" cy="90" r="87" fill="${dish ? "#fff9e9" : "#17443b"}"/><circle cx="90" cy="90" r="80" fill="none" stroke="${dish ? "#20554b" : "#9ec9ac"}" stroke-width="3"/><circle cx="90" cy="90" r="73" fill="none" stroke="#bcae8c" stroke-width="1"/><g transform="translate(15 15)">${inside}</g></svg>`;
}
export const fork = `<svg viewBox="0 0 30 200" aria-hidden="true"><path d="M4 3L3 56Q3 64 12 70L8 189Q14 203 22 189L18 70Q27 64 27 56L26 3L22 51L19 3L15 51L11 3L8 51Z"/></svg>`;
export const knife = `<svg viewBox="0 0 30 200" aria-hidden="true"><path d="M21 1Q2 12 4 99L14 103L10 189Q16 201 25 189Z"/></svg>`;
