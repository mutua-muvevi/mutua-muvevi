// Draws the pictures that only change when the words do: the six system cards, each system's automation,
// and the technology wall. Each wide picture has a phone version (-m). Run by hand: node scripts/visuals.mjs
// Logos: scripts/tech.json, from Simple Icons (CC0). The steps follow byzstack.com/systems.
import { readFileSync, writeFileSync } from "node:fs";

const OUT = new URL("../assets/", import.meta.url);
const C = { bg: "#0b1220", panel: "#121d33", line: "#22324f", text: "#f4f7fb", soft: "#a9b8d1", blue: "#3b8bff", sky: "#74caff", green: "#34d399", amber: "#fbbf24", violet: "#b197fc" };
const SANS = `font-family="'Segoe UI',Ubuntu,'Helvetica Neue',Helvetica,Arial,sans-serif"`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, s, size, fill, { w = 400, a = "start" } = {}) => `<text x="${x}" y="${y}" ${SANS} font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}">${esc(s)}</text>`;
const save = (name, w, h, label, body, style = "") =>
  writeFileSync(new URL(name, OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label).replace(/"/g, "&quot;")}"><style>@media (prefers-reduced-motion:reduce){.dot{display:none}*{animation:none!important}}${style}</style><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="${C.bg}" stroke="${C.line}"/>${body}</svg>\n`);

const KIND = {
  start: { c: C.green, l: "STARTS WHEN" },
  does: { c: C.blue, l: "DOES" },
  waits: { c: C.violet, l: "WAITS, THEN" },
  checks: { c: C.amber, l: "CHECKS" },
  result: { c: C.sky, l: "RESULT" },
};

// ---------- the six systems ----------
// nodes: id: [column, row, kind, title, detail]. edges: [from, to, label, route?]
const SYSTEMS = [
  {
    slug: "customer-catcher", name: "Customer Catcher", out: ["No customer lost", "to a slow reply"],
    nodes: {
      a: [0, 0, "start", "New enquiry", "Site, WhatsApp, Google"], b: [0, 1, "start", "Missed call", "Nobody could pick up"],
      c: [1, 0, "does", "Instant reply", "Within a minute"], d: [1, 1, "does", "Text back", "“Sorry we missed you”"],
      e: [2, 0, "does", "One list", "Who, what and when"], f: [3, 0, "does", "Phone alert", "To the right person"],
      g: [3, 1, "checks", "Answered?", "By a real person"], h: [2, 1, "waits", "Reminds you", "Before they give up"],
      i: [4, 1, "result", "Customer won", "Nothing forgotten"],
    },
    edges: [["a", "c"], ["b", "d"], ["c", "e"], ["d", "e"], ["e", "f"], ["f", "g"], ["g", "h", "no"], ["h", "e"], ["g", "i", "yes"]],
    order: "acbdefghi",
  },
  {
    slug: "lead-engine", name: "Lead Engine", out: ["New customers, and you", "know what brought them"],
    nodes: {
      a: [0, 0, "start", "Advert clicked", "Or a post, or a search"], b: [1, 0, "does", "Landing page", "One offer, one step"],
      c: [2, 0, "does", "Lead captured", "Form, call or message"], d: [3, 0, "waits", "Follows up", "Over the next days"],
      e: [4, 0, "checks", "Replied?", "Or bought, or said stop"], f: [4, 1, "does", "Pipeline", "New, quoted, won, lost"],
      g: [3, 1, "result", "New customer", "Won, not just clicked"], h: [2, 1, "does", "Traces it back", "Which advert, what cost"],
      i: [1, 1, "does", "Improves", "More of what works"],
    },
    edges: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"], ["e", "d", "not yet", "over"], ["e", "f", "yes"], ["f", "g"], ["g", "h"], ["h", "i"], ["i", "b", "monthly"]],
    order: "abcdefghi",
  },
  {
    slug: "front-desk", name: "Front Desk", out: ["Fewer no-shows,", "a fuller diary"],
    nodes: {
      a: [0, 0, "start", "Someone books", "Any hour, by phone"], b: [1, 0, "does", "Confirms", "Time, place, details"],
      c: [2, 0, "waits", "Reminds them", "The day before"], d: [3, 0, "waits", "Reminds again", "2 hours before"],
      e: [4, 0, "result", "They turn up", "No wasted slot"], f: [2, 1, "checks", "Plans changed?", "One tap to say so"],
      g: [1, 1, "does", "Moves booking", "To a free time"], h: [3, 1, "does", "Offers the slot", "To the waiting list"],
      i: [4, 1, "result", "Slot filled", "By the next person"],
    },
    edges: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"], ["c", "f"], ["f", "g", "move"], ["g", "b"], ["f", "h", "cancel"], ["h", "i"]],
    order: "abcdefghi",
  },
  {
    slug: "money-desk", name: "Money Desk", out: ["Paid on time,", "without chasing"],
    nodes: {
      a: [0, 0, "start", "Quote sent", "To your customer"], b: [1, 0, "checks", "Accepted?", "Or gone quiet"],
      c: [1, 1, "waits", "Friendly nudge", "So quotes don’t die"], d: [2, 0, "does", "Makes invoice", "Nothing typed twice"],
      e: [3, 0, "checks", "Paid?", "Card, M-Pesa or bank"], f: [3, 1, "waits", "Polite reminder", "On day 3, 7 and 14"],
      g: [4, 0, "result", "Receipt sent", "The moment it’s paid"], h: [2, 1, "does", "Who owes me", "How much, how late"],
    },
    edges: [["a", "b"], ["b", "c", "no"], ["c", "a"], ["b", "d", "yes"], ["d", "e"], ["e", "f", "no"], ["f", "g", "paid"], ["f", "h"], ["e", "g", "yes"]],
    order: "abcdefgh",
  },
  {
    slug: "growth-engine", name: "Growth Engine", out: ["More reviews, more", "repeat customers"],
    nodes: {
      a: [0, 0, "start", "A good visit", "A few hours ago"], b: [0, 1, "start", "60 days away", "A regular gone quiet"], c: [0, 2, "start", "A special day", "Birthday or season"],
      d: [1, 1, "checks", "OK to send?", "Good hour, no “stop”"],
      e: [2, 0, "does", "Asks for a review", "Thank you, and a link"], f: [2, 1, "does", "“We miss you”", "A reason to return"], g: [2, 2, "does", "Sends an offer", "To those it suits"],
      h: [3, 0, "result", "New review", "Others find you"], i: [3, 1, "result", "They come back", "One more visit"], j: [3, 2, "result", "Another sale", "At the right time"],
      k: [4, 1, "result", "More regulars", "Month after month"],
    },
    edges: [["a", "d"], ["b", "d"], ["c", "d"], ["d", "e"], ["d", "f", "yes"], ["d", "g"], ["e", "h"], ["f", "i"], ["g", "j"], ["h", "k"], ["i", "k"], ["j", "k"]],
    order: "abcdefghijk",
  },
  {
    slug: "owners-dashboard", name: "Owner’s Dashboard", out: ["The whole business", "at a glance"],
    nodes: {
      a: [0, 0, "start", "Bookings", "Everything today"], b: [0, 1, "start", "Sales", "And money received"], c: [0, 2, "start", "Reviews", "Good and bad"],
      d: [1, 1, "waits", "Closing time", "Every evening"], e: [2, 1, "does", "Adds it all up", "One short summary"], f: [3, 1, "result", "One message", "On your phone"],
      g: [4, 0, "does", "Needs you", "First, for tomorrow"], h: [4, 1, "does", "Who owes you", "How much, how late"], i: [4, 2, "does", "Nearby", "Prices, every week"],
    },
    edges: [["a", "d"], ["b", "d"], ["c", "d"], ["d", "e"], ["e", "f"], ["f", "g"], ["f", "h"], ["f", "i"]],
    order: "abcdefghi",
  },
];

const NW = 150, NH = 78, GX = 45, GY = 40, MX = 15;
const nodeBox = (x, y, w, h, [, , kind, title, sub]) => {
  const k = KIND[kind];
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${C.panel}" stroke="${k.c}" stroke-opacity=".7"/><rect x="${x}" y="${y + 12}" width="4" height="${h - 24}" rx="2" fill="${k.c}"/>${text(x + 14, y + 21, k.l, 10.5, k.c, { w: 700 })}${text(x + 14, y + 44, title, 16, C.text, { w: 700 })}${text(x + 14, y + 64, sub, 12.2, C.soft)}`;
};

function flow(s) {
  const rows = Math.max(...Object.values(s.nodes).map((n) => n[1])) + 1;
  const top = s.edges.some((e) => e[3] === "over") ? 50 : 22;
  const W = 960, H = top + rows * NH + (rows - 1) * GY + 22;
  const at = (id) => ({ x: MX + s.nodes[id][0] * (NW + GX), y: top + s.nodes[id][1] * (NH + GY), c: s.nodes[id][0], r: s.nodes[id][1] });
  let lines = "", dots = "", labels = "";
  s.edges.forEach(([from, to, label, route], i) => {
    const a = at(from), b = at(to), am = a.y + NH / 2, bm = b.y + NH / 2, ax = a.x + NW / 2, bx = b.x + NW / 2;
    let d, lx, ly;
    if (route === "over") { d = `M${ax} ${a.y}V${a.y - 20}H${bx}V${b.y - 3}`; lx = (ax + bx) / 2; ly = a.y - 20; }
    else if (a.r === b.r) { const dir = b.c > a.c ? 1 : -1; const x1 = dir > 0 ? a.x + NW : a.x, x2 = dir > 0 ? b.x - 3 : b.x + NW + 3; d = `M${x1} ${am}H${x2}`; lx = (x1 + x2) / 2; ly = am - 15; }
    else if (a.c === b.c) { const down = b.r > a.r; const y1 = down ? a.y + NH : a.y, y2 = down ? b.y - 3 : b.y + NH + 3; d = `M${ax} ${y1}V${y2}`; lx = ax + (label ? 0 : 0); ly = (y1 + y2) / 2; }
    else if (b.c > a.c && label !== "paid") { const mx = a.x + NW + GX / 2; d = `M${a.x + NW} ${am}H${mx}V${bm}H${b.x - 3}`; lx = mx; ly = (am + bm) / 2; }
    else { d = `M${b.c > a.c ? a.x + NW : a.x} ${am}H${bx}V${b.r < a.r ? b.y + NH + 3 : b.y - 3}`; lx = bx; ly = (Math.min(a.y, b.y) + NH + Math.max(a.y, b.y)) / 2; }
    const col = KIND[s.nodes[from][2]].c;
    lines += `<path id="p${i}" d="${d}" fill="none" stroke="${C.soft}" stroke-opacity=".6" stroke-width="1.8" stroke-linejoin="round" marker-end="url(#h)"/>`;
    dots += `<circle class="dot" r="4.5" fill="${col}"><animateMotion dur="2.6s" begin="-${((i * 0.45) % 2.6).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>`;
    if (label) { const w = label.length * 6 + 10; labels += `<rect x="${lx - w / 2}" y="${ly - 9}" width="${w}" height="18" rx="9" fill="${C.bg}" stroke="${C.line}"/>${text(lx, ly + 4, label, 11, C.text, { w: 600, a: "middle" })}`; }
  });
  const boxes = Object.keys(s.nodes).map((id) => { const p = at(id); return nodeBox(p.x, p.y, NW, NH, s.nodes[id]); }).join("");
  const label = `${s.name} automation: ` + [...s.order].map((id) => `${s.nodes[id][3]}, ${s.nodes[id][4]}`).join("; ");
  const head = `<defs><marker id="h" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="${C.soft}"/></marker></defs>`;
  save(`flow-${s.slug}.svg`, W, H, label, head + lines + dots + boxes + labels);

  // Phone: the same steps, top to bottom.
  const w = 380, sh = 66, g = 14, ids = [...s.order];
  let b = `<line x1="37" y1="40" x2="37" y2="${ids.length * (sh + g) - 10}" stroke="${C.line}" stroke-width="3"/><circle class="dot" r="6" cx="37" fill="${C.sky}"><animate attributeName="cy" values="40;${ids.length * (sh + g) - 10}" dur="${ids.length * 0.9}s" repeatCount="indefinite"/></circle>`;
  ids.forEach((id, i) => {
    const [, , kind, title, sub] = s.nodes[id], k = KIND[kind], y = 14 + i * (sh + g);
    const outs = s.edges.filter((e) => e[0] === id && e[2]).map((e) => `${e[2]}: ${s.nodes[e[1]][3].toLowerCase()}`);
    b += `<circle cx="37" cy="${y + sh / 2}" r="15" fill="${C.bg}" stroke="${k.c}" stroke-width="2"/>${text(37, y + sh / 2 + 5, String(i + 1), 14, k.c, { w: 700, a: "middle" })}<rect x="66" y="${y}" width="300" height="${sh}" rx="10" fill="${C.panel}" stroke="${k.c}" stroke-opacity=".6"/>${text(80, y + 19, k.l, 10.5, k.c, { w: 700 })}${text(80, y + 39, title, 17, C.text, { w: 700 })}${text(80, y + 57, outs.length ? outs.join(" · ") : sub, 13, C.soft)}`;
  });
  save(`flow-${s.slug}-m.svg`, w, 14 + ids.length * (sh + g), label, b);
}
SYSTEMS.forEach(flow);

// ---------- the cards: one small moving scene each, on a 280 x 118 stage ----------
const bar = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}"${extra}/>`;
const SCENE = {
  "customer-catcher": () =>
    `<rect x="24" y="20" width="136" height="32" rx="12" fill="#22324f"/>${text(38, 41, "Are you open today?", 12.5, C.text)}<g class="pop"><rect x="112" y="64" width="144" height="32" rx="12" fill="${C.green}"/>${text(126, 85, "Yes, until 8. Book?", 12.5, "#052e1f", { w: 600 })}</g>${text(256, 113, "answered in under a minute", 11, C.soft, { a: "end" })}`,
  "lead-engine": () =>
    [["New", 220, C.blue], ["Contacted", 168, "#5aa2ff"], ["Quote sent", 120, C.sky], ["Won", 78, C.green]].map(([l, w, c], i) => bar(30, 14 + i * 25, w, 19, c, ` class="grow" style="animation-delay:${i * 0.25}s"`) + text(40, 28 + i * 25, l, 12, "#04122b", { w: 700 })).join(""),
  "front-desk": () => {
    let g = "";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const on = ![2, 9, 13].includes(r * 6 + c), late = r * 6 + c === 9; g += bar(30 + c * 38, 14 + r * 32, 32, 26, on ? "#1d4ea3" : C.line, on ? "" : ` stroke="${C.soft}" stroke-dasharray="3 3"`); if (on) g += `<path d="M${40 + c * 38} ${27 + r * 32}l4 5 8-9" fill="none" stroke="${C.sky}" stroke-width="2.4"/>`; if (late) g += `<g class="pop">${bar(30 + c * 38, 14 + r * 32, 32, 26, C.green)}<path d="M${40 + c * 38} ${27 + r * 32}l4 5 8-9" fill="none" stroke="#052e1f" stroke-width="2.6"/></g>`; }
    return g;
  },
  "money-desk": () =>
    `<rect x="30" y="10" width="92" height="100" rx="8" fill="#e8eef8"/>${bar(42, 24, 44, 7, "#8aa0c4")}${[42, 54, 66].map((y) => bar(42, y, 68, 5, "#c3cfe3")).join("")}<g class="pop"><rect x="46" y="80" width="60" height="22" rx="5" fill="${C.green}"/>${text(76, 96, "PAID", 13, "#052e1f", { w: 800, a: "middle" })}</g><line x1="150" y1="52" x2="250" y2="52" stroke="${C.line}" stroke-width="3"/>${[["3", 154], ["7", 200], ["14", 246]].map(([d, x]) => `<circle cx="${x}" cy="52" r="15" fill="${C.panel}" stroke="${C.violet}" stroke-width="2"/>${text(x, 57, d, 13, C.text, { w: 700, a: "middle" })}`).join("")}${text(200, 92, "polite reminders, by day", 11, C.soft, { a: "middle" })}`,
  "growth-engine": () =>
    [0, 1, 2, 3, 4].map((i) => `<path class="star" style="animation-delay:${i * 0.2}s" transform="translate(${36 + i * 43} 14) scale(1.5)" d="M12 1.6l3.2 6.6 7.2 1-5.2 5.1 1.2 7.2L12 18.1l-6.4 3.4 1.2-7.2L1.6 9.2l7.2-1z" fill="${C.amber}"/>`).join("") + `<rect x="48" y="68" width="184" height="32" rx="12" fill="#22324f"/>${text(140, 89, "“We’ll be back next month”", 12.5, C.text, { a: "middle" })}`,
  "owners-dashboard": () =>
    `<rect x="30" y="8" width="220" height="104" rx="12" fill="#0d1729" stroke="${C.soft}" stroke-opacity=".5"/>${text(44, 29, "Today", 13, C.text, { w: 700 })}${text(236, 29, "7:30 pm", 11, C.soft, { a: "end" })}${["Bookings", "Sales", "Owed"].map((l, i) => text(44, 53 + i * 21, l, 12, C.soft)).join("")}${[[118, C.blue], [92, C.green], [44, C.amber]].map(([w, c], i) => bar(112, 43 + i * 21, w, 12, c, ` class="grow" style="animation-delay:${i * 0.25}s"`)).join("")}`,
};
for (const s of SYSTEMS) {
  save(`card-${s.slug}.svg`, 280, 226, `${s.name}: ${s.out.join(" ")}`,
    `<g>${SCENE[s.slug]()}</g><line x1="0" y1="128" x2="280" y2="128" stroke="${C.line}"/>${text(20, 160, s.name, 20, C.text, { w: 700 })}${text(20, 185, s.out[0], 14.5, C.soft)}${text(20, 205, s.out[1], 14.5, C.soft)}<path d="M246 196h14m-5-5l5 5-5 5" fill="none" stroke="${C.sky}" stroke-width="2"/>`,
    `.pop{animation:p 5s infinite}@keyframes p{0%,18%{opacity:0}26%,92%{opacity:1}100%{opacity:0}}.grow{transform-box:fill-box;transform-origin:left;animation:g 5s infinite}@keyframes g{0%{transform:scaleX(.15)}25%,92%{transform:scaleX(1)}100%{transform:scaleX(.15)}}.star{animation:s 5s infinite}@keyframes s{0%{opacity:.2}20%,92%{opacity:1}100%{opacity:.2}}`);
}

// ---------- the technology wall ----------
const tech = JSON.parse(readFileSync(new URL("tech.json", import.meta.url), "utf8"));
function wall(name, W, cols) {
  const pad = 18, tw = (W - pad * 2) / cols, th = 88;
  let y = 14, b = "";
  for (const { group, items } of tech) {
    b += text(pad + 4, y + 20, group, 16, C.text, { w: 700 }); y += 32;
    items.forEach((t, i) => {
      const x = pad + (i % cols) * tw, ty = y + Math.floor(i / cols) * th, cx = x + tw / 2;
      b += `<rect x="${(x + 3).toFixed(1)}" y="${ty}" width="${(tw - 6).toFixed(1)}" height="${th - 8}" rx="10" fill="${C.panel}" stroke="${C.line}"/>`;
      b += t.path ? `<path transform="translate(${(cx - 16).toFixed(1)} ${ty + 13}) scale(1.3333)" d="${t.path}" fill="#${t.hex}"/>` : `<rect x="${(cx - 16).toFixed(1)}" y="${ty + 13}" width="32" height="32" rx="8" fill="#${t.hex}"/>${text(cx.toFixed(1), ty + 35, t.mono, 17, "#06121f", { w: 800, a: "middle" })}`;
      b += text(cx.toFixed(1), ty + 66, t.label, t.label.length > 13 ? 10.4 : 12, C.soft, { a: "middle" });
    });
    y += Math.ceil(items.length / cols) * th + 14;
  }
  save(name, W, y, "Technology: " + tech.map((g) => `${g.group}: ${g.items.map((i) => i.label).join(", ")}`).join(". "), b);
}
wall("tech.svg", 900, 10);
wall("tech-m.svg", 380, 4);
console.log("drawn");
