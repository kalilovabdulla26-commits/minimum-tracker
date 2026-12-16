// Минимум — жалпы отчёт CSV түрүндө (Google Sheets'тин IMPORTDATA() функциясы үчүн)
// /api/csv?t=rating | houses | totals | weeks
// Эсептөөлөр тиркемедегидей (report.js менен бирдей).
const fs = require("fs"), path = require("path"), vm = require("vm");

const G = {};
vm.runInNewContext(fs.readFileSync(path.join(process.cwd(), "group.js"), "utf8"), G);
const CFG = vm.runInNewContext(fs.readFileSync(path.join(process.cwd(), "config.js"), "utf8") + ";window", { window: {} });
const API = String(CFG.SHEET_API || "").trim();
const { OUT, ALIAS, HIDE } = G;
const canon = id => ALIAS[id] || id;
const hidden = id => !!HIDE[canon(id)];

const ITEMS = [["kk","Курани Карим",5,"бет"],["jvsh","Жевшен",1,"бап"],["rus","Рисале-и Нур",21,"бет"],["prt","Пырланта",35,"бет"],
  ["thj","Тахажжуд",2,"жолу"],["orz","Орозо",1,"күн"],["kino","Уаз",30,"мүн"],["avb","Авабин намазы",3,"жолу"],
  ["kn","Каза намаз",1,"күндүк"],["adb","Адабият",30,"бет"],["jto","Жаттоо",1,""],["sbk","Сабак кароо",5,""]].map(([k,n,min,u])=>({k,n,min,u}));
const ZK = [["z_istg","Истигфар","жолу"],["z_slv","Салават","жолу"],["z_tsb","Тасбихат","жолу"]].map(([k,n,u])=>({k,n,u}));
const FIELDS = ["kk","jvsh","rus","prt","thj","orz","kino","mzk","avb","kn","adb","jto","sbk","z_istg","z_slv","z_tsb"];
const TZ_OFF = 6 * 3600e3; // Бишкек (UTC+6)

const pad = n => String(n).padStart(2, "0");
const iso = d => d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
const fromIso = s => { const [a, b, c] = s.split("-").map(Number); return new Date(Date.UTC(a, b - 1, c)); };
const addDays = (d, n) => new Date(d.getTime() + n * 864e5);
const weekStartOf = d => { const x = fromIso(iso(d)); return addDays(x, -((x.getUTCDay() + 6) % 7)); };
const fmt = d => pad(d.getUTCDate()) + "." + pad(d.getUTCMonth() + 1) + "." + d.getUTCFullYear();
const todayD = () => fromIso(iso(new Date(Date.now() + TZ_OFF)));
const proper = s => String(s || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("ru").replace(/(^|[^a-zа-яёөүң])([a-zа-яёөүң])/gi, (m, a, b) => a + b.toLocaleUpperCase("ru"));
const pidOf = (n, h) => proper(n) + "|" + String(h || "").trim();

function compute(rows, users, uy, per) {
  const E = {}, P = new Map();
  const add = id => { if (hidden(id)) return; if (!P.has(id)) { const [n, h] = id.split("|"); P.set(id, { id, name: n, house: h || "" }); } };
  const put = (pid, d, vals) => { const k = pid + "_" + d, e = E[k] || (E[k] = { person: pid, date: d, values: {} });
    for (const f in vals) { const x = +vals[f] || 0; if (!x) continue; const g = f === "mzk" ? "z_tsb" : f; e.values[g] = (e.values[g] || 0) + x; } };
  rows.forEach(r => { const raw = pidOf(r.n, r.h), pid = canon(raw); if (hidden(pid)) return; add(pid);
    if (r.k && raw === pid && r.j) put(pid, r.d, r.j);
    else { const v = {}; FIELDS.forEach((f, i) => { v[f] = +(r.v || [])[i] || 0; }); put(pid, r.d, v); } });
  (users || []).forEach(u => add(canon(u.id)));
  const valsOn = (pid, ds) => (E[pid + "_" + ds] || {}).values || {};
  const weekSums = (pid, ws) => { const t = {}; for (let i = 0; i < 7; i++) { const v = valsOn(pid, iso(addDays(ws, i))); for (const k in v) t[k] = (t[k] || 0) + v[k]; } return t; };
  const weekPct = (pid, ws) => { const t = weekSums(pid, ws); return Math.round(ITEMS.reduce((a, it) => a + Math.min(1, (t[it.k] || 0) / it.min), 0) / ITEMS.length * 100); };
  const activeIn = (pid, ws) => { for (let i = 0; i < 7; i++) if (Object.values(valsOn(pid, iso(addDays(ws, i)))).some(x => x > 0)) return true; return false; };
  const today = iso(todayD()), wk = new Map();
  for (const k in E) { const e = E[k]; if (e.date > today || !Object.values(e.values).some(x => x > 0)) continue;
    const w = iso(weekStartOf(fromIso(e.date))); if (!wk.has(w)) wk.set(w, new Set()); wk.get(w).add(e.person); }
  const ks = [...wk.keys()].sort(); if (!ks.length) return null;
  const start = ks.find(w => wk.get(w).size >= 2) || ks[0];
  const weeks = []; for (let w = fromIso(start), end = weekStartOf(todayD()); w <= end; w = addDays(w, 7)) weeks.push(w);
  const ppl = [...P.values()].filter(p => (!uy || String(p.house || "") === uy) && weeks.some(w => activeIn(p.id, w)));
  const rank = ppl.map(p => { const allP = weeks.map(w => weekPct(p.id, w)), allA = weeks.map(w => activeIn(p.id, w));
    const i0 = allA.indexOf(true), done = weeks.length - 1, cut = i0 >= 0 && i0 < done ? done : weeks.length;
    const pc = i0 < 0 ? [] : allP.slice(i0, cut), ac = i0 < 0 ? [] : allA.slice(i0, cut);
    return { p, avg: Math.round(pc.reduce((a, b) => a + b, 0) / (pc.length || 1)), span: pc.length, activeN: ac.filter(Boolean).length, full: pc.filter(x => x >= 100).length,
      last: weeks.length > 1 ? allP[weeks.length - 2] : null }; })
    .sort((x, y) => y.avg - x.avg || y.full - x.full || y.activeN - x.activeN || x.p.name.localeCompare(y.p.name, "ky"));
  const hm = new Map(); rank.forEach(x => { const h = x.p.house || "—"; const o = hm.get(h) || { s: 0, n: 0 }; o.s += x.avg; o.n++; hm.set(h, o); });
  const houses = [...hm.entries()].map(([h, o]) => ({ h, avg: Math.round(o.s / o.n), n: o.n })).sort((a, b) => b.avg - a.avg);
  const f0 = iso(weeks[0]), tot = {}, ids = new Set(ppl.map(p => p.id));
  for (const k in E) { const e = E[k]; if (e.date < f0 || e.date > today || !ids.has(e.person)) continue; for (const f in e.values) tot[f] = (tot[f] || 0) + e.values[f]; }
  const wks = weeks.map((w, i) => { const act = ppl.filter(p => activeIn(p.id, w));
    return { w, cur: i === weeks.length - 1, n: act.length, avg: act.length ? Math.round(act.reduce((a, p) => a + weekPct(p.id, w), 0) / act.length) : 0 }; });
  // ар бир адамдын сандары
  let lastW = weeks[weeks.length - 1];
  for (let i = weeks.length - 1; i >= 0; i--) if (ppl.some(p => activeIn(p.id, weeks[i]))) { lastW = weeks[i]; break; }
  const sumsAll = pid => { const t = {}; for (const k in E) { const e = E[k]; if (e.person !== pid || e.date > today || e.date < f0) continue; for (const f in e.values) t[f] = (t[f] || 0) + e.values[f]; } return t; };
  const nums = per === "week"
    ? ppl.filter(p => activeIn(p.id, lastW)).map(p => ({ p, t: weekSums(p.id, lastW), pct: weekPct(p.id, lastW) })).sort((a, b) => b.pct - a.pct || a.p.name.localeCompare(b.p.name, "ky"))
    : rank.map(x => ({ p: x.p, t: sumsAll(x.p.id), pct: x.avg }));
  return { weeks, ppl, rank, houses, tot, wks, nums, lastW };
}

const q = v => { const s = String(v == null ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csv = rows => rows.map(r => r.map(q).join(",")).join("\n") + "\n";
const MED = ["🥇", "🥈", "🥉"];
const houseName = h => h === OUT ? "Үйдө жашабагандар" : h;

const KEY = "e4f55ca07ab4";

module.exports = async (req, res) => {
  if (String((req.query || {}).key || "") !== KEY) { res.status(404).send("Not found"); return; }
  const t = String((req.query && req.query.t) || "rating");
  const uy = String((req.query && req.query.uy) || "").trim();
  const per = String((req.query && req.query.p) || "all");
  try {
    const r = await fetch(API + (API.includes("?") ? "&" : "?") + "days=all&t=" + Date.now()).then(x => x.json());
    if (!r || !r.ok) throw new Error(r && r.error || "no data");
    const R = compute(r.rows, r.users, uy, per);
    let out;
    if (!R) out = [["Азырынча маалымат жок"]];
    else if (t === "rating") {
      out = [["Орун", "Аты", "Үй", "Жалпы %", "Катышкан жума", "Бардык жума", "100% жума", "Өткөн жума %"]];
      R.rank.forEach((x, i) => out.push([i < 3 && x.avg > 0 ? MED[i] : i + 1, x.p.name, houseName(x.p.house), x.avg, x.activeN, x.span, x.full, x.last == null ? "" : x.last]));
    } else if (t === "houses") {
      out = [["Орун", "Үй", "Орточо %", "Адам"]];
      R.houses.forEach((x, i) => out.push([i < 3 ? MED[i] : i + 1, houseName(x.h), x.avg, x.n]));
    } else if (t === "totals") {
      out = [["Мезгил", fmt(R.weeks[0]) + " – " + fmt(todayD()), ""], ["Катышкан адам", R.ppl.length, ""], ["Бүткөн жума", R.wks.filter(x => !x.cur).length, ""], ["", "", ""], ["Иш", "Бардыгы бирге", "Бирдиги"]];
      [...ITEMS, ...ZK].forEach(it => out.push([it.n, Math.round(R.tot[it.k] || 0), it.u]));
    } else if (t === "weeks") {
      out = [["Жума", "Катышкандардын орточо %", "Катышкан адам", ""]];
      R.wks.forEach(x => out.push([fmt(x.w) + " – " + fmt(addDays(x.w, 6)), x.avg, x.n, x.cur ? "ушул жума (бүтө элек)" : ""]));
    } else if (t === "numbers") {
      const cols = [...ITEMS, ...ZK];
      out = [["Орун", "Аты", "Үй", ...cols.map(c => c.n + (per === "week" && c.min ? ` (мин. ${c.min})` : c.u ? ` (${c.u})` : "")), "%"]];
      R.nums.forEach((x, i) => out.push([i + 1, x.p.name, houseName(x.p.house), ...cols.map(c => Math.round(x.t[c.k] || 0)), x.pct]));
      if (R.nums.length) {
        const tt = {}; R.nums.forEach(x => cols.forEach(c => tt[c.k] = (tt[c.k] || 0) + (x.t[c.k] || 0)));
        out.push([], ["", "БААРЫ БИРГЕ", R.nums.length + " адам", ...cols.map(c => Math.round(tt[c.k] || 0)), ""]);
      }
      out.unshift([per === "week" ? ("Жума: " + fmt(R.lastW) + " – " + fmt(addDays(R.lastW, 6))) : ("Бардык убакыт: " + fmt(R.weeks[0]) + " – " + fmt(todayD()))], []);
    } else out = [["Белгисиз t"]];
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    res.status(200).send(csv(out));
  } catch (e) {
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.status(200).send(csv([["Ката: маалымат алынган жок, бир аздан кийин жаңыланат"], [String(e.message || e)]]));
  }
};
