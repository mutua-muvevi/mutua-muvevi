// Draws the profile's graphics from live GitHub data. No dependencies.
// GITHUB_TOKEN=… node scripts/build.mjs   (the workflow runs it every day)
import { writeFileSync } from "node:fs";

const LOGIN = "mutua-muvevi";
const OUT = new URL("../assets/", import.meta.url);
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("Set GITHUB_TOKEN");

const LINES = [
  "Systems that bring your business customers",
  "WhatsApp ordering with M-Pesa payment built in",
  "Automations that do the routine work for you",
  "Web, Android and iOS apps, from idea to launch",
  "Games in Godot, native audio in Kotlin",
];

const C = { bg: "#0b1220", panel: "#101a2e", line: "#1f2d4a", text: "#f4f7fb", soft: "#9fb0cc", blue: "#126ef4", sky: "#74caff" };
const SANS = "font-family=\"'Segoe UI',Ubuntu,'Helvetica Neue',Helvetica,Arial,sans-serif\"";
const MONO = "font-family=\"ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace\"";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const n = (x) => x.toLocaleString("en-US");

async function gql(query) {
  const r = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": "profile-readme" },
    body: JSON.stringify({ query }),
  });
  const j = await r.json();
  if (!r.ok || j.errors) throw new Error(JSON.stringify(j.errors ?? j));
  return j.data.user;
}

const thisYear = new Date().getUTCFullYear();
const years = Array.from({ length: thisYear - 2018 + 1 }, (_, i) => 2018 + i);
const user = await gql(`{ user(login:"${LOGIN}") {
  now: contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { contributionCount } } } }
  ${years.map((y) => `y${y}: contributionsCollection(from:"${y}-01-01T00:00:00Z", to:"${y}-12-31T23:59:59Z") { contributionCalendar { totalContributions } }`).join("\n")}
} }`);

const cal = user.now.contributionCalendar;
const weeks = cal.weeks.map((w) => w.contributionDays.reduce((s, d) => s + d.contributionCount, 0));
const activeDays = cal.weeks.flatMap((w) => w.contributionDays).filter((d) => d.contributionCount > 0).length;
const perYear = years.map((y) => user[`y${y}`].contributionCalendar.totalContributions);
const allTime = perYear.reduce((a, b) => a + b, 0);

// ---------- header: name, typed lines, and the last year of work as a skyline ----------
function header() {
  const W = 900, H = 320, base = H;
  const max = Math.max(...weeks, 1);
  const bw = W / weeks.length;
  let city = "";
  weeks.forEach((v, i) => {
    const h = 14 + Math.sqrt(v / max) * 84;
    const x = i * bw;
    city += `<rect x="${(x + 1).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" fill="url(#b)"/>`;
    for (let y = base - h + 8, r = 0; y < base - 6; y += 12, r++)
      for (let c = 0; c < 1; c++)
        if ((i * 7 + r * 5 + c * 3) % 4 === 0)
          city += `<rect x="${(x + 5 + c * 8).toFixed(1)}" y="${y.toFixed(1)}" width="4" height="5" fill="${C.sky}" opacity=".75"${(i + r) % 9 === 0 ? ` class="w" style="animation-delay:${(i % 7) * 0.6}s"` : ""}/>`;
  });

  // Each line types in, holds, then clears; textLength keeps the caret in step whatever font is installed.
  const CH = 13.8, slot = 4.2, total = slot * LINES.length;
  const typed = LINES.map((l, i) => {
    const w = l.length * CH, x0 = (W - w) / 2;
    const t = (s) => ((i * slot + s) / total).toFixed(5);
    const kt = `0;${t(0.01)};${t(1.5)};${t(3.6)};${t(4.0)};1`;
    const a = (attr, from, to) => `<animate attributeName="${attr}" dur="${total}s" repeatCount="indefinite" keyTimes="${kt}" values="${from};${from};${to};${to};${from};${from}"/>`;
    const show = i === 0 ? `0;${t(4.1)};1` : `0;${t(0)};${t(4.1)};1`;
    const vis = i === 0 ? "1;0;0" : "0;1;0;0";
    return `<g opacity="${i === 0 ? 1 : 0}"><animate attributeName="opacity" calcMode="discrete" dur="${total}s" repeatCount="indefinite" keyTimes="${show}" values="${vis}"/>
<clipPath id="c${i}"><rect x="${x0}" y="150" width="${w}" height="44">${a("width", 0, w)}</rect></clipPath>
<text x="${x0}" y="180" textLength="${w}" lengthAdjust="spacingAndGlyphs" clip-path="url(#c${i})" ${MONO} font-size="23" font-weight="600" fill="${C.sky}">${esc(l)}</text>
<rect x="${x0 + w + 4}" y="159" width="3" height="27" fill="${C.text}">${a("x", x0 + 4, x0 + w + 4)}</rect></g>`;
  }).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Joseph Muvevi, founder of ByzStack. End-to-end systems, automation, apps and games. Nairobi, Kenya.">
<style>.w{animation:f 5s infinite}@keyframes f{0%,60%,100%{opacity:.8}75%{opacity:.1}}</style>
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg}"/><stop offset="1" stop-color="#0d2554"/></linearGradient>
<linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.blue}"/><stop offset="1" stop-color="#0a2f6e"/></linearGradient>
<clipPath id="r"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="url(#s)"/>${city}
<text x="450" y="80" text-anchor="middle" ${SANS} font-size="54" font-weight="700" fill="${C.text}">Joseph Muvevi</text>
<text x="450" y="121" text-anchor="middle" ${SANS} font-size="21" fill="${C.soft}">Founder of ByzStack · Systems, automation, apps and games · Nairobi, Kenya</text>
${typed}</g></svg>`;
}

// ---------- activity: three figures and every year since 2018 ----------
function activity() {
  const W = 900, H = 320, max = Math.max(...perYear);
  const fig = [[n(cal.totalContributions), "contributions, last 12 months"], [n(activeDays), "active days, last 12 months"], [n(allTime), "contributions since 2018"]];
  const left = fig.map(([v, l], i) => `<text x="34" y="${76 + i * 92}" ${SANS} font-size="44" font-weight="700" fill="${C.text}">${v}</text><text x="34" y="${102 + i * 92}" ${SANS} font-size="17" fill="${C.soft}">${l}</text>`).join("");
  const x0 = 312, cw = (W - x0 - 22) / years.length;
  const bars = years.map((y, i) => {
    const h = Math.max(3, (perYear[i] / max) * 200), x = x0 + i * cw + 6, w = cw - 12, top = 276 - h;
    return `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${y === thisYear ? C.sky : C.blue}"/>
<text x="${(x + w / 2).toFixed(1)}" y="${(top - 8).toFixed(1)}" text-anchor="middle" ${SANS} font-size="17" font-weight="600" fill="${C.text}">${n(perYear[i])}</text>
<text x="${(x + w / 2).toFixed(1)}" y="302" text-anchor="middle" ${SANS} font-size="17" fill="${C.soft}">${y}</text>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${n(cal.totalContributions)} contributions in the last 12 months, ${n(allTime)} since 2018">
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${C.bg}" stroke="${C.line}"/>${left}<line x1="296" y1="32" x2="296" y2="288" stroke="${C.line}"/>${bars}</svg>`;
}

// ---------- how an automation runs, with a job moving through it ----------
function flow() {
  const W = 900, H = 236;
  const steps = [["A customer asks", "WhatsApp, website,", "phone or social"], ["Answered", "by your rules or AI,", "day and night"], ["Booked, paid", "M-Pesa or card,", "receipt sent"], ["Followed up", "reminders, reviews,", "repeat offers"], ["You see it all", "one summary on", "your phone"]];
  const bw = 158, gap = (W - 40 - bw * 5) / 4;
  const boxes = steps.map(([t, a, b], i) => {
    const x = 20 + i * (bw + gap);
    return `<g><rect x="${x}" y="62" width="${bw}" height="112" rx="10" fill="${C.panel}" stroke="${C.blue}" stroke-width="1.5"><animate attributeName="stroke" dur="7.5s" repeatCount="indefinite" keyTimes="0;${(i * 0.2 + 0.001).toFixed(3)};${(i * 0.2 + 0.03).toFixed(3)};${(i * 0.2 + 0.17).toFixed(3)};${(i * 0.2 + 0.199).toFixed(3)};1" values="${C.blue};${C.blue};${C.sky};${C.sky};${C.blue};${C.blue}"/></rect>
<text x="${x + bw / 2}" y="98" text-anchor="middle" ${SANS} font-size="18" font-weight="700" fill="${C.text}">${t}</text><text x="${x + bw / 2}" y="127" text-anchor="middle" ${SANS} font-size="15.5" fill="${C.soft}">${a}</text><text x="${x + bw / 2}" y="149" text-anchor="middle" ${SANS} font-size="15.5" fill="${C.soft}">${b}</text></g>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${steps.map((s) => s.join(" ")).join("; then ")}">
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${C.bg}" stroke="${C.line}"/>
<line x1="20" y1="118" x2="880" y2="118" stroke="${C.blue}" stroke-width="2"/>${boxes}
<path d="M801 174 V206 H99 V180" fill="none" stroke="${C.line}" stroke-width="2" stroke-dasharray="5 5"/><path d="M93 185 L99 175 L105 185" fill="none" stroke="${C.soft}" stroke-width="2"/>
<text x="450" y="40" text-anchor="middle" ${SANS} font-size="17" fill="${C.soft}">One enquiry, handled from first message to repeat customer</text>
<circle r="6" cy="62" cx="99" fill="${C.sky}"><animate attributeName="cx" dur="7.5s" repeatCount="indefinite" values="20;880"/></circle></svg>`;
}

const svgs = { "flow.svg": flow(), "header.svg": header(), "activity.svg": activity() };

// ---------- contact buttons ----------
const button = (label, fill) => {
  const w = Math.round(label.length * 9.6 + 44);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="40" role="img" aria-label="${esc(label)}"><rect width="${w}" height="40" rx="8" fill="${fill}"/><text x="${w / 2}" y="26" text-anchor="middle" ${SANS} font-size="16" font-weight="600" fill="#fff">${esc(label)}</text></svg>`;
};
svgs["btn-quote.svg"] = button("Get a quote", C.blue);
svgs["btn-whatsapp.svg"] = button("WhatsApp me", "#0f7a4d");
svgs["btn-email.svg"] = button("Email", "#33415c");
svgs["btn-portfolio.svg"] = button("Portfolio", "#33415c");

for (const [f, s] of Object.entries(svgs)) writeFileSync(new URL(f, OUT), s + "\n");
console.log({ last12: cal.totalContributions, activeDays, allTime, perYear });
