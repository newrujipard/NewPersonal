/* ร้านที่เราไป · ฟีม × นิว */
{
/* ============ ตั้งค่า ============ */
const API = "https://script.google.com/macros/s/AKfycbzR3lsyg7umfVlKn6G4RGInyogRdmDBuzRBgamKD_GckINQCOJfsUXbSeDPs4ZVE1edpg/exec";
const PEOPLE = { feem: "ฟีม", new: "นิว" };
const TYPES = ["คาเฟ่","ชานม","เบเกอรี่","ของหวาน","ไอศกรีม","อาหารไทย","ญี่ปุ่น","เกาหลี","จีน","ชาบู ปิ้งย่าง","สเต๊ก","อิตาเลียน","เบอร์เกอร์","ไก่ทอด","สลัด สุขภาพ","ก๋วยเตี๋ยว ราเมน","บาร์"];
const TRIPS = ["ทะเล เกาะ","ภูเขา","ธรรมชาติ น้ำตก","วัด ศาลเจ้า","จุดชมวิว","พิพิธภัณฑ์","สวนสนุก","สวนสัตว์","ห้าง ตลาด","ที่พัก","แคมป์ปิ้ง","ออนเซ็น สปา","คอนเสิร์ต งาน","กีฬา","เดินเล่นในเมือง"];
const GO = "#1f9d8b";
const PRICE = ["", "฿", "฿฿", "฿฿฿", "฿฿฿฿"];
const PRICE_MID = [0, 200, 500, 1100, 2000];
const HOME = [13.7466, 100.5393];
/* ================================= */

const $ = i => document.getElementById(i);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const demo = !API;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = () => matchMedia("(max-width:599px)").matches;
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const other = k => k === "feem" ? "new" : "feem";
let items = [], me = null, pin = "", pinWho = "feem", pinSet = {feem: true, new: true}, loaded = false;
let kind = "", tab = "been", q = "", type = "", sort = "date", openId = null, selId = null, busy = false, view = "map";
try { pin = localStorage.getItem("eats_pin") || ""; pinWho = localStorage.getItem("eats_who") || "feem"; } catch (e) {}
if (!PEOPLE[pinWho]) pinWho = "feem";

/* ---------- ไอคอน ---------- */
const I = (d, fill) => `<svg viewBox="0 0 24 24" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${d}</svg>`;
const HEART = I('<path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/>', 1);
const HEART_O = I('<path d="M12 20s-7.5-4.9-7.5-10.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.7C19.5 15.1 12 20 12 20z"/>');
const LOCK = I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
const FOOD = {
  cafe: '<path d="M5 9h11v4a5.5 5.5 0 0 1-11 0z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 5.5c0-1 1-1 1-2M12 5.5c0-1 1-1 1-2"/><path d="M4 21h14"/>',
  jp: '<path d="M3 15.5c0-3 4-5 9-5s9 2 9 5-4 4.5-9 4.5-9-1.5-9-4.5z"/><path d="M6 11.6c1.5-3.2 10.5-3.2 12 0"/><path d="M9 11v8.5M15 11v8.5"/>',
  noodle: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M9 3l2 8M15 3l-2 8"/><path d="M8 21h8"/>',
  hotpot: '<path d="M4 11h16v2a8 6.5 0 0 1-16 0z"/><path d="M2 11h20"/><path d="M8 7.5c0-1 1-1.2 1-2.5M12 7.5c0-1 1-1.2 1-2.5M16 7.5c0-1 1-1.2 1-2.5"/>',
  pizza: '<path d="M12 21 3.5 6.5a14 14 0 0 1 17 0z"/><path d="M5.6 9.8a11 11 0 0 1 12.8 0"/><circle cx="10.5" cy="12.5" r="1"/><circle cx="13.5" cy="15.5" r="1"/>',
  cake: '<path d="M4 20h16v-7.5H4z"/><path d="M4 15.5c2.6 1.4 5.4 1.4 8 0s5.4-1.4 8 0"/><path d="M12 12.5V8"/><path d="M12 8c-1.2-1 0-3.5 0-3.5s1.2 2.5 0 3.5z"/>',
  bar: '<path d="M5 4h14l-7 8z"/><path d="M12 12v8M8 20h8"/><path d="M8.5 7.5h7"/>',
  thai: '<path d="M19 6.5c-1.8 0-3.2 1.6-4 3.6C13.2 14.8 9 18 4 19c6.2 1.6 13.2-1.8 15-9 .4-1.8.2-3.5 0-3.5z"/><path d="M19 6.5c0-1.7.8-2.8 2-3"/>',
  chinese: '<path d="M3.5 14.5a8.5 5.5 0 0 0 17 0c-1.7-.8-2.9-2.6-3.6-4.6-.9 1-2 1-2.9 0-.9 1-2.1 1-3 0-.9 1-2 1-2.9 0-.7 2-1.9 3.8-4.6 4.6z"/><path d="M12 10V7"/>',
  korea: '<path d="M4 12h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5z"/><path d="M8 12c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5"/><path d="M18 3l-4 7M21 5l-6 6"/>',
  steak: '<path d="M4 11a8 5.5 0 0 1 16 0z"/><path d="M3 14h18"/><path d="M5 17h14a2 2 0 0 1-2 2.5H7A2 2 0 0 1 5 17z"/>',
  dish: '<path d="M7 3v7M5 3v4.5a2 2 0 0 0 4 0V3M7 10v11"/><path d="M17 21V3c-2.5 1.6-3.5 5.5-3 9h3"/>'
};
// ภาพอาหาร: Fluent Emoji 3D © Microsoft (MIT) อยู่ในโฟลเดอร์ food/
const FOOD_KEYS = [
  ["bubbletea", /ชานม|ชาไข่มุก|ไข่มุก|bubble ?tea|boba|milk ?tea/i],
  ["icecream", /ไอศกรีม|ไอติม|gelato|ice ?cream|soft ?serve|ซอฟต์เสิร์ฟ/i],
  ["bakery", /เบเกอรี่|bakery|ครัวซองต์|croissant|ขนมปัง|bread|โดนัท|donut|ทาร์ต/i],
  ["cake", /ของหวาน|เค้ก|ขนม|dessert|cake|บิงซู|bingsu|pancake|แพนเค้ก|วาฟเฟิล|waffle/i],
  ["cafe", /คาเฟ่|กาแฟ|coffee|cafe|café|espresso|latte|ชา(?!บู)|tea|matcha|มัทฉะ/i],
  ["beer", /เบียร์|beer|craft|คราฟต์|brewery|pub/i],
  ["bar", /บาร์|bar|ไวน์|wine|cocktail|ค็อกเทล|izakaya|อิซากายะ|rooftop/i],
  ["hotpot", /ชาบู|สุกี้|หมูกระทะ|ปิ้งย่าง|บุฟเฟ่ต์|shabu|suki|bbq|ยากินิกุ|yakiniku|หม่าล่า|mala|hotpot|จิ้มจุ่ม/i],
  ["bento", /เบนโตะ|bento|ข้าวกล่อง|คัตสึ|katsu|ทงคัตสึ|ดงบุริ|donburi|ด้ง|teishoku|เทมปุระ|tempura|ยากิโทริ/i],
  ["jp", /ญี่ปุ่น|ซูชิ|sushi|โอมากาเสะ|omakase|ซาชิมิ|sashimi|japan|โรล/i],
  ["noodle", /ราเมน|ramen|ก๋วยเตี๋ยว|บะหมี่|noodle|อุด้ง|udon|โซบะ|soba|เฝอ|pho|เย็นตาโฟ|เกาเหลา/i],
  ["korea", /เกาหลี|korea|kimchi|กิมจิ|บิบิมบับ|ต๊อกบกกี/i],
  ["chicken", /ไก่ทอด|fried chicken|ไก่ย่าง|wings|ปีกไก่/i],
  ["chinese", /จีน|ติ่มซำ|dim ?sum|เป็ดย่าง|chinese|เสี่ยวหลง|ข้าวมันไก่|เกี๊ยว/i],
  ["pizza", /อิตาเลียน|italian|พิซซ่า|pizza|พาสต้า|pasta|trattoria/i],
  ["steak", /สเต๊ก|steak|เนื้อวากิว|wagyu|grill|ย่างเนื้อ/i],
  ["burger", /เบอร์เกอร์|burger|ฝรั่ง|western|brunch|บรันช์|แซนด์วิช|sandwich/i],
  ["salad", /สลัด|salad|สุขภาพ|healthy|vegan|วีแกน|มังสวิรัติ|poke|โพเคะ/i],
  ["curry", /ข้าวแกง|แกง|curry|กะหรี่|ข้าวราด|อาหารตามสั่ง/i],
  ["thai", /อาหารไทย|ไทย|thai|ส้มตำ|อีสาน|ต้มยำ|สตรีทฟู้ด|street/i]
];
const TRIP_KEYS = [
  ["beach", /ทะเล|หาด|เกาะ|beach|island|bay|อ่าว/i], ["onsen", /ออนเซ็น|สปา|onsen|spa|น้ำพุร้อน|hot ?spring/i], ["camp", /แคมป์|camp|กางเต็นท์/i],
  ["view", /จุดชมวิว|ชมวิว|view|หอคอย|tower|ถ่ายรูป/i], ["temple", /วัด|ศาลเจ้า|temple|shrine|เจดีย์|พระธาตุ|โบสถ์/i], ["zoo", /สวนสัตว์|zoo|safari|ซาฟารี|aquarium|อควาเรียม/i],
  ["park", /สวนสนุก|theme ?park|disney|universal|ดิสนีย์|สวนน้ำ/i], ["museum", /พิพิธภัณฑ์|museum|gallery|แกลเลอรี|หอศิลป์|วัง|ปราสาท|castle/i], ["hotel", /ที่พัก|โรงแรม|hotel|resort|รีสอร์ต|hostel|พูลวิลล่า/i],
  ["shop", /ห้าง|ตลาด|market|mall|ช้อป|shopping|outlet/i], ["show", /คอนเสิร์ต|งาน|concert|เทศกาล|festival|โรงหนัง|cinema|โชว์/i], ["sport", /กีฬา|สนาม|stadium|sport|วิ่ง|ฟุตบอล/i],
  ["mount", /ภูเขา|ดอย|ภู|เขา|mount|hill/i], ["nature", /ธรรมชาติ|น้ำตก|อุทยาน|ป่า|park|สวน|แม่น้ำ|ทะเลสาบ|waterfall|lake/i], ["city", /เมือง|เดินเล่น|city|street|ถนน|ย่าน/i]
];
const isTrip = it => it.kind === "trip";
const norm = a => (a || []).map(it => { const m = /^เที่ยว(?::\s*(.*))?$/.exec(it.type || ""); return m ? {...it, kind: "trip", type: m[1] || "", price: 0} : {...it, kind: "food"}; });
const tripKey = it => { for (const s of [it.type || "", it.name || ""]) if (s.trim()) for (const [k, re] of TRIP_KEYS) if (re.test(s)) return "go-" + k; return "go-pin"; };
const foodKey = it => { if (isTrip(it)) return tripKey(it); for (const s of [it.type || "", `${it.name || ""} ${it.dish || ""}`]) if (s.trim()) for (const [k, re] of FOOD_KEYS) if (re.test(s)) return k; return "dish"; };
const foodSrc = k => `food/${k}.png`;
const foodIcon = it => `<img class="fi" src="${foodSrc(foodKey(it))}" alt="" draggable="false">`;

/* ---------- คะแนนและสี ---------- */
const avg = it => it.revealed ? (it.feem.stars + it.new.stars) / 2 : 0;
const gap = it => it.revealed ? Math.abs(it.feem.stars - it.new.stars) : -1;
const match = it => it.revealed && it.feem.stars >= 4.5 && it.new.stars >= 4.5;
const TIERS = [["t1", 4.5, "อร่อยมาก", "#b3164f"], ["t2", 4, "อร่อย", "#e5457a"], ["t3", 3, "พอใช้", "#f59ab8"], ["t4", 0, "ไม่ปัง", "#a99aa1"]];
const tier = it => isTrip(it) ? (it.status === "wish" ? "wish trip" : "trip") : it.status === "wish" ? "wish" : !it.revealed ? "wait" : TIERS.find(t => avg(it) >= t[1])[0];
const tierColor = it => isTrip(it) ? GO : (TIERS.find(t => t[0] === tier(it)) || [0, 0, 0, "#f59ab8"])[3];
const f1 = n => n ? (Math.round(n * 10) / 10).toFixed(1) : "–";
const stars = (v, s = 15) => `<span class="stars" style="--v:${+v || 0};--s:${s}px" role="img" aria-label="${f1(v)} จาก 5 ดาว"></span>`;
const thDate = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString("th-TH", {day: "numeric", month: "short", year: "2-digit"}) : ""; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const hasGeo = it => it.lat != null && it.lng != null && it.lat !== "" && Number.isFinite(+it.lat) && Number.isFinite(+it.lng);
const pUrl = (p, w) => p.startsWith("data:") ? p : /^[\w-]+$/.test(p) ? `https://lh3.googleusercontent.com/d/${p}=w${w}` : "";
const pImg = (p, w, alt, lazy = true) => `<img src="${esc(pUrl(p, w))}" alt="${esc(alt)}" ${lazy ? 'loading="lazy"' : ""} decoding="async" data-fb="${p.startsWith("data:") ? "" : esc(p)}" data-w="${w}">`;
const tile = it => { const t = tier(it); return `<div class="tile ${t}" style="--tc:${tierColor(it)}">${foodIcon(it)}</div>`; };
const thumb = (it, w = 300) => it.photos[0] ? pImg(it.photos[0], w, it.name) : tile(it);
const metaHtml = (it, withDate = true) => [it.type, it.area, it.price ? PRICE[it.price] : "", withDate && it.status !== "wish" ? thDate(it.date) : ""].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("");
const visited = () => items.filter(i => i.status !== "wish");
const been = () => visited().filter(i => !isTrip(i));      // ร้านอาหารที่ไปแล้ว (ใช้คิดดาวและสถิติ)
const trips = () => visited().filter(isTrip);
const inKind = it => !kind || it.kind === kind;
const unit = () => kind === "food" ? "ร้าน" : "ที่";
const noteHtml = it => it.dish ? `<div class="meta">${isTrip(it) ? "" : "อยากลอง: "}${esc(it.dish)}</div>` : "";
const bodyHtml = (it, ...a) => isTrip(it) || it.status === "wish" ? noteHtml(it) : `<div class="rows">${rowHtml(it, "feem", ...a)}${rowHtml(it, "new", ...a)}</div>`;
const route = () => visited().filter(i => inKind(i) && hasGeo(i) && i.date).sort((a, b) => a.date.localeCompare(b.date));
const fmtB = n => "฿" + Math.round(n).toLocaleString("th-TH");
const MONTHS = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];

/* ---------- โหมดทดลองในเครื่อง (API ว่าง) ---------- */
const DEMO_PIN = { feem: "1111", new: "2222" };
let DB = [];
function dView(v) {
  return JSON.parse(JSON.stringify(DB)).map(r => {
    const both = r.feem.stars > 0 && r.new.stars > 0;
    const one = k => { const show = both || k === v; return {stars: show ? r[k].stars : 0, review: show ? r[k].review : "", rated: r[k].stars > 0, hidden: !show && r[k].stars > 0}; };
    return {...r, feem: one("feem"), new: one("new"), revealed: both, guess: {feem: both || v === "feem" ? r.guess.feem : 0, new: both || v === "new" ? r.guess.new : 0}};
  });
}
function demoApi(action, p) {
  const who = DEMO_PIN[pinWho] === pin ? pinWho : null;
  if (!who) throw new Error("pin");
  const it = DB.find(x => x.id === p.id);
  if (action === "resolve") { const n = p.q.replace(/https?:\S+/, "").trim() || "ร้านจากลิงก์"; const P = [["วัฒนา", 13.735, 100.57], ["ปทุมวัน", 13.745, 100.534], ["เชียงใหม่", 18.79, 98.98]]; return {ok: true, places: P.map(([a, la, ln], i) => ({name: n, lat: la + Math.random() * .01, lng: ln + Math.random() * .01, address: i < 2 ? `ถนนตัวอย่าง แขวงตัวอย่าง เขต${a} กรุงเทพมหานคร` : "ตำบลศรีภูมิ อำเภอเมืองเชียงใหม่ เชียงใหม่", area: a, map: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(n)}))}; }
  if (action === "save") {
    const geo = {lat: p.item.lat === "" ? null : p.item.lat, lng: p.item.lng === "" ? null : p.item.lng, address: p.item.addr};
    if (p.item.id) Object.assign(DB.find(x => x.id === p.item.id), p.item, geo);
    else DB.push({...p.item, ...geo, id: "d" + Date.now() + Math.random().toString(36).slice(2, 5), feem: {stars: 0, review: ""}, new: {stars: 0, review: ""}, guess: {feem: 0, new: 0}, photos: []});
  }
  if (action === "rate") { const both = it.feem.stars > 0 && it.new.stars > 0; if (!both && p.guess >= .5) it.guess[who] = p.guess; it[who] = {stars: p.stars, review: p.review}; }
  if (action === "photo") it.photos.push("data:image/jpeg;base64," + p.data);
  if (action === "delPhoto") it.photos = it.photos.filter(x => x !== p.photo);
  if (action === "delete") DB = DB.filter(x => x.id !== p.id);
  return {ok: true, who, items: dView(who)};
}

/* ---------- เชื่อมต่อ ---------- */
async function api(action, payload = {}) {
  if (demo) { const d = demoApi(action, payload); if (d.items) d.items = norm(d.items); return d; }
  let r;
  try { r = await fetch(API, {method: "POST", body: JSON.stringify({action, pin, who: pinWho, ...payload})}); }
  catch (e) { throw new Error("net"); }
  const j = await r.json().catch(() => ({ok: false, error: "net"}));
  if (!j.ok) throw new Error(j.error || "error");
  if (j.items) j.items = norm(j.items);
  return j;
}
async function publicList() {
  if (demo) return norm(dView(null));
  const j = await (await fetch(API)).json();
  if (!j.ok) throw new Error(j.error);
  if (j.pinSet) pinSet = j.pinSet;
  return norm(j.items);
}
const ERR = {pin: "รหัสไม่ถูกต้อง", pinshort: "รหัสต้องเป็นตัวเลข 4–12 หลัก", locked: "ใส่รหัสผิดหลายครั้ง รอ 10 นาทีแล้วลองใหม่", notfound: "ไม่พบร้านนี้แล้ว ลองรีเฟรชหน้า", toomany: "ร้านนี้มีรูปครบ 30 รูปแล้ว", noname: "ใส่ชื่อร้านก่อนนะ", net: "เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่"};
const em = e => ERR[e.message] || "ทำไม่สำเร็จ ลองใหม่อีกครั้ง";
let tT;
function toast(t, keep) { const el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(tT); if (!keep) tT = setTimeout(() => el.hidden = true, 2800); }
function load(btn, on, label) { if (!btn) return; if (on) { btn.dataset.l = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spin"></span><span>${esc(label || "กำลังบันทึก")}</span>`; } else if (btn.dataset.l != null) { btn.disabled = false; btn.innerHTML = btn.dataset.l; delete btn.dataset.l; } }
function burst(el) {
  if (calm || !el) return;
  const b = el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
  for (let i = 0; i < 14; i++) {
    const h = document.createElement("div"); h.className = "burst"; h.innerHTML = HEART;
    const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 90;
    h.style.left = cx - 9 + "px"; h.style.top = cy - 9 + "px";
    h.style.setProperty("--dx", Math.cos(a) * r + "px"); h.style.setProperty("--dy", Math.sin(a) * r - 30 + "px"); h.style.setProperty("--r", (Math.random() * 80 - 40) + "deg");
    h.style.color = i % 2 ? "#e5457a" : "#ffc2d4";
    (el.closest("dialog") || document.body).appendChild(h); setTimeout(() => h.remove(), 1100);
  }
}

/* ---------- ขอบเขตจังหวัด / เขต ---------- */
let TH = null, BKK = null, geoP = null;
function loadGeo() {
  if (!geoP) geoP = Promise.all(["geo/th.json", "geo/bkk.json"].map(u => fetch(u).then(r => r.json()))).then(([a, b]) => {
    const prep = fc => fc.features.forEach(f => { let x0 = 999, y0 = 999, x1 = -999, y1 = -999; const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates; f.polys = polys; for (const p of polys) for (const [x, y] of p[0]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } f.bb = [x0, y0, x1, y1]; });
    prep(a); prep(b); TH = a; BKK = b; placeCache.clear();
  }).catch(() => { geoP = null; });
  return geoP;
}
function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function hit(fc, x, y) { for (const f of fc.features) { const b = f.bb; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue; for (const p of f.polys) if (inRing(x, y, p[0]) && !p.slice(1).some(h => inRing(x, y, h))) return f; } return null; }
const placeCache = new Map();
function place(it) {
  if (!hasGeo(it) || !TH) return {pro: "", khet: ""};
  const key = it.lat + "," + it.lng;
  if (placeCache.has(key)) return placeCache.get(key);
  const p = hit(TH, +it.lng, +it.lat), pro = p ? p.properties.pro_th : "";
  let khet = "";
  if (p && p.properties.pro_code === "10") { const d = hit(BKK, +it.lng, +it.lat); khet = d ? d.properties.amp_th : ""; }
  const out = {pro, khet}; placeCache.set(key, out); return out;
}

/* ---------- แผนที่หลัก ---------- */
const OSM_ATTR = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
function osm(m) { return L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom: 19, attribution: OSM_ATTR}).addTo(m); }
// แผนที่โทนสว่างของ OpenFreeMap (ฟรี ไม่ต้องใช้ key) ป้ายชื่อเป็นภาษาไทย ถ้าโหลดไม่ได้จะใช้ OpenStreetMap แทน
const GL_ATTR = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> ' + OSM_ATTR;
let glStyle = null;
function getStyle() {
  if (!glStyle) glStyle = fetch("https://tiles.openfreemap.org/styles/positron").then(r => { if (!r.ok) throw new Error("style"); return r.json(); }).then(st => {
    for (const ly of st.layers) {
      if (ly.type === "symbol" && ly.layout && ly.layout["text-field"]) ly.layout["text-field"] = ["coalesce", ["get", "name:th"], ["get", "name:nonlatin"], ["get", "name"], ["get", "name_en"]];
      if (ly.type === "background") ly.paint = {...ly.paint, "background-color": "#faf7f8"};
      if (ly.type === "fill" && /^water/.test(ly.id)) ly.paint = {...ly.paint, "fill-color": "#dde8f0"};
    }
    return st;
  });
  return glStyle;
}
function baseMap(m) {
  if (!L.maplibreGL || !window.maplibregl) { osm(m); return; }
  getStyle().then(st => { try { L.maplibreGL({style: st, attribution: GL_ATTR}).addTo(m); } catch (e) { osm(m); } }).catch(() => osm(m));
}
let map = null, layer = null, line = null, marks = {}, fitted = false, popId = null;
function initMap() {
  if (!window.L) { $("noMap").hidden = false; $("mtools").hidden = true; $("legend").hidden = true; return; }
  map = L.map("map", {zoomControl: false}).setView(HOME, 12);
  L.control.zoom({position: "bottomright"}).addTo(map);
  baseMap(map);
  layer = L.layerGroup().addTo(map);
  map.on("click", () => select(null));
  map.on("zoomanim", e => pinSize(e.zoom)); map.on("zoom zoomend", () => pinSize(map.getZoom())); pinSize(map.getZoom());
}
/* ยิ่งซูมออกหมุดยิ่งเล็ก จะได้ไม่บังแผนที่ */
const PIN_Z = [[5, .36], [8, .44], [10, .54], [12, .7], [14, .88], [15, 1]];
function pinSize(z) {
  let k = z <= 5 ? PIN_Z[0][1] : 1;
  for (let i = 1; i < PIN_Z.length; i++) { const [a, p] = PIN_Z[i - 1], [b, q] = PIN_Z[i]; if (z > a && z <= b) k = p + (q - p) * (z - a) / (b - a); }
  const el = map.getContainer(); el.style.setProperty("--z", k.toFixed(3)); el.classList.toggle("far", z < 10.5);
}
function pinHtml(it) {
  const t = tier(it);
  return `<div class="pin ${t}" data-pid="${esc(it.id)}"><div class="c">${foodIcon(it)}</div>${t === "trip" ? "" : t.startsWith("wish") ? `<b class="im"><img src="${foodSrc("wish")}" alt=""></b>` : t === "wait" ? `<b class="im"><img src="${foodSrc("lock")}" alt=""></b>` : `<b>${f1(avg(it))}</b>`}</div>`;
}
let legendOpen = !matchMedia("(max-width:899px)").matches;
function legend() {
  $("legend").classList.toggle("open", legendOpen);
  const go = kind !== "food" && items.some(i => isTrip(i) && i.status === tab) ? `<span><i class="${tab === "wish" ? "h go" : "sq"}"></i><em>${tab === "wish" ? "ที่เที่ยวที่อยากไป" : "ที่เที่ยว"}</em></span>` : "";
  $("legend").hidden = kind === "trip";
  $("legend").innerHTML = tab === "wish" ? `<span><i class="h"></i><em>ร้านที่อยากไป</em></span>${go}` :
    `<b>ความอร่อย</b>${TIERS.map(t => `<span><i style="--c:${t[3]}"></i><em>${t[2]}${t[1] ? ` ${t[1]}+` : ""}</em></span>`).join("")}<span><i class="w"></i><em>รอเปิดดาว</em></span>${go}`;
}
$("legend").onclick = () => { legendOpen = !legendOpen; legend(); };
function drawMap(shown) {
  if (!map) return;
  layer.clearLayers(); marks = {};
  const pts = [];
  for (const it of shown) {
    if (!hasGeo(it)) continue;
    const m = L.marker([+it.lat, +it.lng], {icon: L.divIcon({className: "pw", html: pinHtml(it), iconSize: [52, 60], iconAnchor: [26, 60]}), title: it.name, riseOnHover: true});
    m.on("click", e => { L.DomEvent.stopPropagation(e); select(it.id, true); });
    m.addTo(layer); marks[it.id] = m; pts.push([+it.lat, +it.lng]);
  }
  const r = tab === "been" ? route().filter(i => shown.includes(i)) : [];
  line = r.length > 1 ? L.polyline(r.map(i => [+i.lat, +i.lng]), {color: "#e5457a", weight: 3, opacity: .45, dashArray: "2 8", lineCap: "round"}).addTo(layer) : null;
  if (popId && marks[popId]) { const el = marks[popId].getElement()?.querySelector(".pin"); if (el) el.classList.add("pop"); }
  popId = null;
  if (selId) hiPin(selId);
  if (!fitted && pts.length) { fit(pts, false); fitted = true; }
  $("tourBtn").hidden = route().length < 2;
  legend();
}
function fit(pts, anim = true) {
  pts = pts || Object.values(marks).map(m => m.getLatLng());
  if (!map || !pts.length) return;
  if (pts.length === 1) map.setView(pts[0], 15, {animate: anim && !calm});
  else { const pw = sheetMode() ? 0 : (document.body.classList.contains("panel-on") ? 432 : 0), sh = sheetMode() ? sheetH(sheetState) : 0;
    map.fitBounds(L.latLngBounds(pts), {paddingTopLeft: [60, 130], paddingBottomRight: [60 + pw, 60 + sh], maxZoom: 16, animate: anim && !calm}); }
}
function hiPin(id) {
  document.querySelectorAll(".pin").forEach(p => p.classList.toggle("on", p.dataset.pid === id));
  for (const k in marks) marks[k].setZIndexOffset(k === id ? 1000 : 0);
}
function select(id, fromMap) {
  selId = id; hiPin(id);
  document.querySelectorAll("#list .card").forEach(c => c.classList.toggle("on", c.dataset.id === id));
  const it = items.find(x => x.id === id);
  if (!it) { $("peek").hidden = true; return; }
  if (map && hasGeo(it)) map.panTo([+it.lat, +it.lng], {animate: !calm});
  $("peek").innerHTML = `<div class="th">${it.photos[0] ? pImg(it.photos[0], 300, it.name, false) : tile(it)}</div>
    <div><h3>${esc(it.name)}</h3><div class="meta">${metaHtml(it)}</div>
      ${bodyHtml(it, 13, false)}</div>
    <button class="x" data-close-peek aria-label="ปิด">×</button>`;
  $("peek").dataset.id = id; $("peek").hidden = false;
  if (fromMap && sheetMode() && sheetState !== "peek") setSheet("peek");
  if (fromMap && !sheetMode()) { const c = document.querySelector(`#list .card[data-id="${CSS.escape(id)}"]`); if (c) c.scrollIntoView({block: "nearest", behavior: calm ? "auto" : "smooth"}); }
}
function showOnMap(id) {
  const it = items.find(x => x.id === id);
  if (!it || !map || !hasGeo(it)) return false;
  if (view !== "map") go("map");
  if (it.status !== tab || !inKind(it)) { tab = it.status; type = ""; if (!inKind(it)) kind = ""; render(); }
  if (sheetMode()) setSheet("peek");
  setTimeout(() => { map.invalidateSize(); map.flyTo([+it.lat, +it.lng], 16, {duration: calm ? 0 : 1}); select(id); }, 30);
  return true;
}

/* ---------- ย้อนดูเส้นทาง ---------- */
let tourT = null;
function stopTour() { clearTimeout(tourT); tourT = null; $("tour").hidden = true; if (line) line.setStyle({opacity: .45, dashArray: "2 8"}); }
function startTour() {
  if (tab !== "been" || q || type) { tab = "been"; type = ""; q = ""; $("q").value = ""; render(); }
  const r = route();
  if (r.length < 2 || !map) return;
  select(null);
  if (sheetMode()) setSheet("peek");
  if (line) line.setStyle({opacity: .9, dashArray: null});
  $("tour").hidden = false;
  let i = 0;
  const step = () => {
    if (i >= r.length) { $("tourTxt").textContent = `${r.length} ${unit()}ที่ไปด้วยกัน`; hiPin(null); fit(); tourT = setTimeout(stopTour, 2600); return; }
    const it = r[i];
    $("tourTxt").textContent = `${i + 1}/${r.length} · ${thDate(it.date)} · ${it.name}`;
    map.flyTo([+it.lat, +it.lng], 15, {duration: calm ? 0 : 1.1});
    hiPin(it.id);
    i++; tourT = setTimeout(step, calm ? 1600 : 2100);
  };
  step();
}

/* ---------- วันนี้กินไหนดี ---------- */
let slotT = null, slotPick = null;
function spin() {
  const wish = items.filter(i => i.status === "wish" && !isTrip(i));
  const pool = wish.length ? wish : items.filter(i => avg(i) >= 4);
  $("slotK").textContent = wish.length ? "วันนี้ไปลองร้านใหม่ที่..." : "วันนี้กลับไปกินร้านโปรดที่...";
  $("slotGo").hidden = true; $("slotMeta").innerHTML = "";
  if (!$("spinDlg").open) $("spinDlg").showModal();
  if (!pool.length) { $("reelTxt").textContent = "ยังไม่มีร้านให้สุ่ม"; $("slotMeta").innerHTML = "<span>เพิ่มร้านในแท็บอยากไปก่อนนะ</span>"; $("slotAgain").hidden = true; return; }
  $("slotAgain").hidden = false;
  clearTimeout(slotT);
  slotPick = pool[Math.floor(Math.random() * pool.length)];
  let n = calm || pool.length < 2 ? 0 : 16, d = 60;
  const roll = () => {
    const show = n > 0 ? pool[Math.floor(Math.random() * pool.length)] : slotPick;
    const r = $("reel"); r.classList.remove("go"); void r.offsetWidth; r.classList.add("go");
    $("reelTxt").textContent = show.name;
    if (n-- > 0) { d *= 1.13; slotT = setTimeout(roll, d); }
    else { $("slotMeta").innerHTML = metaHtml(slotPick); $("slotGo").hidden = false; burst($("reel")); }
  };
  roll();
}

/* ---------- รายการร้าน ---------- */
function rowHtml(it, k, size = 13, withText = true) {
  const x = it[k];
  let mid;
  if (x.stars) mid = stars(x.stars, size) + (!it.revealed ? `<span class="lock">${LOCK}เห็นคนเดียว</span>` : "");
  else if (x.hidden) mid = `<span class="lock">${LOCK}ให้ดาวแล้ว ปิดไว้</span>`;
  else mid = '<span class="none">ยังไม่ให้ดาว</span>';
  return `<div class="row"><b>${PEOPLE[k]}</b>${mid}<span class="t">${withText && x.stars && it.revealed ? esc(x.review) : ""}</span></div>`;
}
function list() {
  const s = q.trim().toLowerCase();
  const by = {date: (x, y) => (y.date || "").localeCompare(x.date || ""), avg: (x, y) => avg(y) - avg(x), feem: (x, y) => (y.revealed ? y.feem.stars : 0) - (x.revealed ? x.feem.stars : 0), new: (x, y) => (y.revealed ? y.new.stars : 0) - (x.revealed ? x.new.stars : 0), gap: (x, y) => gap(y) - gap(x), name: (x, y) => x.name.localeCompare(y.name, "th")};
  return items.filter(it => it.status === tab && inKind(it) && (!type || it.type === type) && (!s || [it.name, it.area, it.type, it.dish, it.address, it.feem.review, it.new.review, place(it).pro].join(" ").toLowerCase().includes(s))).sort(tab === "wish" ? by.name : (kind === "trip" ? by.date : by[sort] || by.date));
}
const card = it => `
  <article class="card${it.id === selId ? " on" : ""}" tabindex="0" role="button" data-id="${esc(it.id)}" aria-label="${esc(it.name)}">
    <div class="th">${thumb(it)}</div>
    <div class="cb"><h3><span>${esc(it.name)}</span>${match(it) ? "<em>ชอบตรงกัน</em>" : ""}</h3>
      <div class="meta">${metaHtml(it)}</div>
      ${bodyHtml(it)}
      ${hasGeo(it) ? "" : `<div class="nopin">ยังไม่ได้ปักหมุด</div>`}
    </div></article>`;
function emptyState() {
  const art = `<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="30" cy="36" r="22" fill="#ffc2d4"/><circle cx="42" cy="36" r="22" fill="#e5457a" fill-opacity=".85"/><path d="M36 26c-3-5-11-3-10 3 1 5 10 11 10 11s9-6 10-11c1-6-7-8-10-3z" fill="#fff"/></svg>`;
  if (items.some(i => i.status === tab && inKind(i))) return `<div class="empty">${art}<h2>ไม่เจอที่ค้นหา</h2><p>ลองเปลี่ยนคำค้น หรือเลือกทุกประเภท</p></div>`;
  const go = kind === "trip";
  const m = go ? (tab === "wish" ? ["ยังไม่มีที่เที่ยวที่อยากไป", "เจอที่น่าไปใน Google Maps วางลิงก์เก็บไว้ที่นี่ก่อน"] : ["ปักหมุดที่เที่ยวแรกของเรา", "วางลิงก์สถานที่จาก Google Maps แล้วใส่วันที่ไปกับรูป ไม่ต้องให้ดาว"]) : tab === "wish" ? ["ยังไม่มีร้านที่อยากไป", "เจอร้านน่าลองใน Google Maps หรือไอจี วางลิงก์เก็บไว้ที่นี่ก่อน"] : ["ปักหมุดร้านแรกของเรา", "วางลิงก์ร้านจาก Google Maps ระบบจะปักหมุดบนแผนที่ให้ แล้วให้ดาวกันคนละเสียง"];
  return `<div class="empty">${art}<h2>${m[0]}</h2><p>${m[1]}</p>${me ? `<button class="btn" data-add>+ เพิ่ม${go ? "ที่เที่ยว" : "ร้าน"}แรก</button>` : `<button class="btn ghost" data-login>เข้าสู่ระบบเพื่อเพิ่ม${go ? "ที่เที่ยว" : "ร้าน"}</button>`}</div>`;
}
function renderSummary() {
  const b = been();
  $("sumBox").hidden = tab !== "been" || kind === "trip" || !b.length;
  if ($("sumBox").hidden) return;
  const rv = b.filter(i => i.revealed);
  const mean = k => rv.length ? rv.reduce((a, i) => a + i[k].stars, 0) / rv.length : 0;
  $("sN").textContent = b.length; $("sF").textContent = f1(mean("feem")); $("sW").textContent = f1(mean("new"));
  const top = [...rv].sort((a, c) => avg(c) - avg(a))[0];
  const far = [...rv].sort((a, c) => gap(c) - gap(a))[0];
  const areas = {}; b.forEach(i => { const a = place(i).khet || i.area; if (a) areas[a] = (areas[a] || 0) + 1; });
  const ar = Object.entries(areas).sort((a, c) => c[1] - a[1])[0];
  $("facts").innerHTML = [
    top ? `<div class="fact g" data-id="${esc(top.id)}" role="button" tabindex="0"><b>ชอบที่สุดทั้งคู่</b><span>${esc(top.name)} · ${f1(avg(top))}</span></div>` : "",
    far && gap(far) >= 1 ? `<div class="fact" data-id="${esc(far.id)}" role="button" tabindex="0"><b>เถียงกันหนักสุด</b><span>${esc(far.name)} · ห่าง ${f1(gap(far))} ดาว</span></div>` : "",
    ar && ar[1] > 1 ? `<div class="fact" data-area="${esc(ar[0])}" role="button" tabindex="0"><b>ย่านที่ไปบ่อยสุด</b><span>${esc(ar[0])} · ${ar[1]} ร้าน</span></div>` : ""
  ].join("");
}
function renderOtd() {
  const now = new Date(); let best = null;
  for (const it of visited().filter(inKind)) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(it.date || ""); if (!m) continue;
    const y = +m[1], mo = +m[2] - 1, d = +m[3];
    const yrs = now.getFullYear() - y - ((now.getMonth() < mo || (now.getMonth() === mo && now.getDate() < d)) ? 1 : 0);
    const md = Math.abs(new Date(now.getFullYear(), mo, d) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5;
    if (yrs >= 1 && md <= 3) { if (!best || md < best.md) best = {it, md, label: `${yrs} ปีก่อน`}; continue; }
    const months = (now.getFullYear() - y) * 12 + now.getMonth() - mo;
    if ([1, 3, 6].includes(months) && Math.abs(now.getDate() - d) <= 1 && !best) best = {it, md: 9, label: `${months} เดือนก่อน`};
  }
  $("otd").innerHTML = best && tab === "been" ? `<button class="otd" data-id="${esc(best.it.id)}"><div class="th">${thumb(best.it, 160)}</div><div><small>วันนี้เมื่อ ${best.label} · ${thDate(best.it.date)}</small><b>เราไป ${esc(best.it.name)} ด้วยกัน</b></div></button>` : "";
}
function render() {
  $("cBeen").textContent = visited().filter(inKind).length;
  $("cWish").textContent = items.filter(i => i.status === "wish" && inKind(i)).length;
  segSetEl($("kinds"), kind); $("vMap").dataset.kind = kind;
  for (const b of document.querySelectorAll(".tabs button")) b.setAttribute("aria-selected", b.dataset.tab === tab);
  $("sort").hidden = tab === "wish" || kind === "trip";
  $("toolBox").hidden = !items.some(i => i.status === tab && inKind(i));
  renderSummary(); renderOtd();
  const ts = [...new Set(items.filter(i => i.status === tab && inKind(i)).map(i => i.type).filter(Boolean))];
  if (type && !ts.includes(type)) type = "";
  $("chips").innerHTML = ts.length > 1 ? ["", ...ts].map(t => `<button data-t="${esc(t)}" aria-pressed="${t === type}">${esc(t || "ทุกประเภท")}</button>`).join("") : "";
  const a = list();
  $("list").innerHTML = a.length ? a.map(card).join("") : emptyState();
  drawMap(a);
  if (selId && !a.some(x => x.id === selId)) select(null); else if (selId) select(selId);
  $("meBox").hidden = !me; $("loginBtn").hidden = !!me; $("fab").hidden = !me;
  if (me) { $("meAv").textContent = PEOPLE[me][0]; $("meAv").className = "av" + (me === "new" ? " n" : ""); $("meName").textContent = PEOPLE[me]; }
  sheetFit();
  $("spinBtn").hidden = kind === "trip" || !items.some(i => !isTrip(i));
  if (view !== "map") renderView();
  checkBadges();
  if (openId && $("dlg").open) detail(openId, true);
}

/* ---------- หน้าร้าน ---------- */
let rDraft = null;
function detail(id, keep) {
  const it = items.find(x => x.id === id);
  if (!it) { if ($("dlg").open) $("dlg").close(); return; }
  openId = id;
  const sx = keep ? $("dlg").scrollTop : 0;
  const st0 = keep ? $("dlg").querySelector(".strip") : null, gx = st0 ? st0.scrollLeft : 0;
  if (me && (!rDraft || rDraft.id !== id || rDraft.who !== me)) rDraft = {id, who: me, stars: it[me].stars, review: it[me].review, guess: it.guess[me] || 0};
  const trip = isTrip(it), went = it.status !== "wish", isBeen = went && !trip, w = trip ? "ที่เที่ยว" : "ร้าน";
  const picker = (pid, sm) => `<div class="pick${sm ? " sm" : ""}" id="${pid}" role="group" aria-label="ให้ดาว">${[1,2,3,4,5].map(n => `<button type="button" data-n="${n}" aria-label="${n} ดาว">★</button>`).join("")}</div>`;
  const rv = k => {
    const o = other(k), x = it[k];
    if (k === me && isBeen) return `
    <div class="rv mine"><div class="rvh"><b>${PEOPLE[k]} (คุณ)</b><span id="pickV" class="num"></span></div>
      ${picker("pick")}<div class="hint">แตะดาวดวงเดิมซ้ำเพื่อให้ครึ่งดาว</div>
      <textarea id="rvText" maxlength="2000" placeholder="อร่อยไหม อะไรควรสั่ง" aria-label="รีวิวของคุณ"></textarea>
      ${!it.revealed ? `<div class="guess"><div class="lbl">ทายใจ: ${PEOPLE[o]}ให้กี่ดาว <span class="num" id="gV" style="color:var(--muted)"></span></div>${picker("gpick", 1)}
        <div class="hint">${it[o].rated ? `${PEOPLE[o]}ให้ดาวแล้วแต่ปิดไว้ บันทึกของคุณแล้วจะเปิดดูพร้อมกัน` : `ดาวของคุณจะปิดไว้จนกว่า${PEOPLE[o]}จะให้ดาว`}</div></div>` : ""}
      <button class="btn" id="rvSave" style="margin-top:10px;width:100%">${!it.revealed && it[o].rated ? "บันทึกแล้วเปิดดาวพร้อมกัน" : "บันทึกดาวและรีวิว"}</button></div>`;
    if (x.hidden) return `<div class="rv lockd"><div class="rvh"><b>${PEOPLE[k]}</b><span class="lock">${LOCK}ให้ดาวแล้ว ปิดไว้</span></div><p class="muted">${me && isBeen ? "ให้ดาวของคุณก่อน แล้วจะเปิดดูพร้อมกัน" : "จะเห็นเมื่อให้ดาวครบทั้งสองคน"}</p></div>`;
    const g = it.revealed && it.guess[k] ? Math.abs(it.guess[k] - it[o].stars) : null;
    return `<div class="rv"><div class="rvh"><b>${PEOPLE[k]}</b>${x.stars ? `${stars(x.stars, 17)}<span class="num">${f1(x.stars)}</span>` : '<span class="none">ยังไม่ให้ดาว</span>'}</div>
      ${x.review ? `<p>${esc(x.review)}</p>` : ""}${g !== null ? `<div class="gline">${PEOPLE[k]}ทายว่า${PEOPLE[o]}ให้ ${f1(it.guess[k])} · <b>${g === 0 ? "ทายเป๊ะ!" : `ห่าง ${f1(g)} ดาว`}</b></div>` : ""}</div>`;
  };
  const n = it.photos.length, pl = place(it), tg = TIERS.find(t => t[0] === tier(it));
  $("dlg").innerHTML = `
    <div class="dh"><h2 id="dName">${esc(it.name)}</h2><button class="x" data-close aria-label="ปิด">×</button></div>
    ${n ? `<div class="gal"><div class="strip">${it.photos.map((p, i) => `<figure>${pImg(p, 1400, `${it.name} รูปที่ ${i + 1}`, i > 1)}${me ? `<button class="del" data-p="${esc(p)}">ลบรูป</button>` : ""}</figure>`).join("")}</div>
      ${n > 1 ? `<button class="gnav p" data-g="-1" aria-label="รูปก่อนหน้า">‹</button><button class="gnav n" data-g="1" aria-label="รูปถัดไป">›</button><div class="dots">${it.photos.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>` : ""}</div>` : ""}
    <div class="dp">
      <div class="dtitle"><h2>${esc(it.name)}</h2><div class="meta">${metaHtml(it)}${pl.pro && pl.pro !== "กรุงเทพมหานคร" ? `<span>${esc(pl.pro)}</span>` : ""}</div>${it.address ? `<div class="addr">${esc(it.address)}</div>` : ""}</div>
      ${isBeen ? (it.revealed ? `<div class="score"><span class="n">${f1(avg(it))}</span>${stars(avg(it), 22)}${match(it) ? `<span class="match">${HEART}ชอบตรงกัน</span>` : tg ? `<span class="tg" style="--c:${tg[3]}">${tg[2]}</span>` : ""}</div>` : `<div class="score"><span class="wait">${LOCK}ดาวปิดไว้ จะเปิดเมื่อให้ครบทั้งสองคน</span></div>`) : ""}
      ${it.dish ? trip ? `<p class="tnote">${esc(it.dish)}</p>` : `<div class="kv"><span>${isBeen ? "เมนูเด็ด" : "อยากลอง"}: ${esc(it.dish)}</span></div>` : ""}
      ${isBeen ? `<div class="revs">${rv("feem")}${rv("new")}</div>` : ""}
      <div class="acts">
        ${/^https:\/\//.test(it.map) ? `<a class="btn soft" href="${esc(it.map)}" target="_blank" rel="noopener">เปิด Google Maps</a>` : ""}
        ${hasGeo(it) && map ? `<button class="btn ghost" id="dMap">ดูบนแผนที่</button>` : ""}
        ${isBeen ? `<button class="btn ghost" id="dShare">การ์ดรีวิว</button>` : ""}
        ${me ? `${!went ? `<button class="btn" id="dGo">${trip ? "ไปมาแล้ว" : "ไปมาแล้ว ให้ดาวเลย"}</button>` : ""}
          <label class="btn ghost" style="margin:0;font-size:15px">+ รูป<input id="dFile" type="file" accept="image/*" multiple hidden></label>
          <button class="btn ghost" id="dEdit">แก้ข้อมูล</button><button class="btn ghost" id="dDel">ลบ${w}</button>` : ""}
      </div></div>`;
  if (me && isBeen) {
    $("rvText").value = rDraft.review;
    $("rvText").oninput = e => rDraft.review = e.target.value;
    const paint = () => {
      for (const b of $("pick").children) b.style.setProperty("--f", Math.max(0, Math.min(1, rDraft.stars - (b.dataset.n - 1))));
      $("pickV").textContent = rDraft.stars ? f1(rDraft.stars) + " / 5" : "";
      if ($("gpick")) { for (const b of $("gpick").children) b.style.setProperty("--f", Math.max(0, Math.min(1, rDraft.guess - (b.dataset.n - 1)))); $("gV").textContent = rDraft.guess ? f1(rDraft.guess) : ""; }
    };
    const tap = key => e => { const b = e.target.closest("button"); if (!b) return; const k = +b.dataset.n; rDraft[key] = rDraft[key] === k ? k - .5 : k; paint(); };
    $("pick").onclick = tap("stars");
    if ($("gpick")) $("gpick").onclick = tap("guess");
    paint();
    $("rvSave").onclick = async e => {
      if (busy) return;
      if (!rDraft.stars) { toast("ให้ดาวก่อนนะ"); return; }
      busy = true; load(e.currentTarget, true);
      const wasOpen = it.revealed;
      try {
        const r = await api("rate", {id, stars: rDraft.stars, review: rDraft.review.trim(), guess: wasOpen ? null : (rDraft.guess || null)});
        items = r.items; render();
        const now = items.find(x => x.id === id);
        if (now && now.revealed && !wasOpen) reveal(now);
        else { toast(now && !now.revealed ? `บันทึกแล้ว ปิดไว้จนกว่า${PEOPLE[other(me)]}จะให้ดาว` : "บันทึกแล้ว"); if (now && match(now)) burst(document.querySelector("#dlg .score")); }
      } catch (x) { toast(em(x)); if (x.message === "pin") logout(); load($("rvSave"), false); }
      finally { busy = false; }
    };
  }
  if ($("dMap")) $("dMap").onclick = () => { $("dlg").close(); showOnMap(id); };
  if ($("dShare")) $("dShare").onclick = e => shareCard(it, e.currentTarget);
  if (me) {
    $("dFile").onchange = e => uploadAll(id, [...e.target.files]);
    $("dEdit").onclick = () => openEdit(it);
    if ($("dGo")) $("dGo").onclick = () => openEdit(it, "been");
    $("dDel").onclick = e => { const b = e.currentTarget; twice(b, "แตะอีกครั้งเพื่อลบ", () => act(b, "delete", {id}, `ลบ${w}แล้ว`, () => $("dlg").close())); };
    $("dlg").querySelectorAll(".del").forEach(b => b.onclick = () => twice(b, "แตะอีกครั้ง", () => act(null, "delPhoto", {id, photo: b.dataset.p}, "ลบรูปแล้ว")));
  }
  const st = $("dlg").querySelector(".strip");
  if (st && n > 1) {
    const dots = $("dlg").querySelectorAll(".dots i");
    st.onscroll = () => { const i = Math.round(st.scrollLeft / st.clientWidth); dots.forEach((d, j) => d.classList.toggle("on", i === j)); };
    $("dlg").querySelectorAll(".gnav").forEach(b => b.onclick = () => st.scrollBy({left: st.clientWidth * b.dataset.g, behavior: calm ? "auto" : "smooth"}));
  }
  if (!$("dlg").open) $("dlg").showModal();
  if (keep) { $("dlg").scrollTop = sx; if (st) st.scrollLeft = gx; }
}
function reveal(it) {
  $("revName").textContent = it.name;
  const g = gap(it), lines = [];
  for (const k of ["feem", "new"]) { const gs = it.guess[k]; if (gs) { const d = Math.abs(gs - it[other(k)].stars); lines.push(`${PEOPLE[k]}ทายว่า${PEOPLE[other(k)]}ให้ ${f1(gs)} · ${d === 0 ? "ทายเป๊ะ!" : `ห่าง ${f1(d)} ดาว`}`); } }
  const head = g === 0 ? "ให้ดาวเท่ากันเป๊ะ ใจตรงกัน" : match(it) ? "ชอบตรงกันทั้งคู่" : g >= 2 ? `ห่างกัน ${f1(g)} ดาว เถียงกันหน่อยไหม` : `ใกล้เคียงกัน ห่าง ${f1(g)} ดาว`;
  for (const k of ["feem", "new"]) { const c = $("fc_" + k); c.classList.remove("on"); c.querySelector(".fr").innerHTML = `<b>${PEOPLE[k]}</b><span class="n">${f1(it[k].stars)}</span>${stars(it[k].stars, 18)}`; }
  $("revMsg").innerHTML = "";
  $("revDlg").showModal();
  const t = calm ? 0 : 450;
  setTimeout(() => $("fc_feem").classList.add("on"), t);
  setTimeout(() => $("fc_new").classList.add("on"), t * 2.2);
  setTimeout(() => { $("revMsg").innerHTML = `${esc(head)}${lines.map(l => `<p>${esc(l)}</p>`).join("")}`; if (g <= .5 || match(it)) burst($("revMsg")); }, t * 2.2 + (calm ? 0 : 700));
}
async function act(btn, action, payload, done, after) {
  if (busy) return; busy = true; load(btn, true, "กำลังทำ");
  try { const r = await api(action, payload); items = r.items; if (after) after(); render(); toast(done); }
  catch (x) { toast(em(x)); if (x.message === "pin") logout(); load(btn, false); }
  finally { busy = false; }
}
function twice(btn, label, fn) { if (btn.dataset.sure) return fn(); btn.dataset.sure = 1; const old = btn.innerHTML; btn.textContent = label; setTimeout(() => { if (btn.isConnected && !btn.disabled) { delete btn.dataset.sure; btn.innerHTML = old; } }, 3000); }

/* ---------- รูป ---------- */
function shrink(file) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", .82).split(",")[1]); };
    im.onerror = () => { URL.revokeObjectURL(url); no(new Error("img")); };
    im.src = url;
  });
}
async function uploadAll(id, files) {
  if (!files.length || busy) return;
  busy = true; let n = 0, ok = 0;
  try {
    for (const f of files) {
      toast(`กำลังอัปโหลดรูป ${++n}/${files.length}`, true);
      let data; try { data = await shrink(f); } catch (e) { continue; }
      try { const r = await api("photo", {id, data}); items = r.items; ok++; }
      catch (x) { toast(em(x)); if (x.message === "pin") logout(); return; }
    }
    render(); toast(ok ? `เพิ่มรูปแล้ว ${ok} รูป` : "เปิดไฟล์รูปไม่ได้");
  } finally { busy = false; }
}

/* ---------- เพิ่ม / แก้ร้าน ---------- */
let eKind = "food", eId = null, eStatus = "been", ePrice = 0, eStars = 0, eFiles = [], eGeo = null, eMap = "", gList = [];
function segSet(box, v) { for (const b of $(box).children) b.setAttribute("aria-pressed", String(b.dataset.v) === String(v)); }
const paintTypes = () => $("fTypes").innerHTML = (eKind === "trip" ? TRIPS : TYPES).map(t => `<button type="button" data-v="${esc(t)}"><img class="ti" src="${foodSrc(foodKey({type: t, kind: eKind}))}" alt="">${esc(t)}</button>`).join("");
$("fPick").innerHTML = [1,2,3,4,5].map(n => `<button type="button" data-n="${n}" aria-label="${n} ดาว">★</button>`).join("");
const paintE = () => { for (const b of $("fPick").children) b.style.setProperty("--f", Math.max(0, Math.min(1, eStars - (b.dataset.n - 1)))); };
const paintThumbs = () => { $("fThumbs").innerHTML = eFiles.map((f, i) => `<div><img src="${f.u}" alt=""><button type="button" data-i="${i}" aria-label="เอารูปออก">×</button></div>`).join("") + `<label class="addph">+ เพิ่มรูป<input type="file" id="fFile" accept="image/*" multiple hidden></label>`; $("fFile").onchange = e => { for (const f of e.target.files) eFiles.push({f, u: URL.createObjectURL(f)}); paintThumbs(); }; };
const PINSVG = I('<path d="M12 22s-7.5-6.6-7.5-12.2a7.5 7.5 0 0 1 15 0C19.5 15.4 12 22 12 22zm0-9.3a2.9 2.9 0 1 0 0-5.8 2.9 2.9 0 0 0 0 5.8z"/>', 1);
function paintGeo() {
  $("picked").hidden = !eGeo; $("gres").innerHTML = ""; $("ghint").hidden = !!eGeo;
  if (eGeo) $("picked").innerHTML = `${PINSVG}<div><b>ปักหมุดแล้ว</b>${esc(eGeo.addr || `${eGeo.lat}, ${eGeo.lng}`)}</div><button type="button" id="gClear">เปลี่ยน</button>`;
}
function syncEdit() {
  const go = eKind === "trip", w = go ? "ที่เที่ยว" : "ร้าน";
  $("dateBox").style.visibility = eStatus === "been" ? "" : "hidden"; $("mineBox").hidden = !!eId || eStatus !== "been"; segSet("fStatus", eStatus);
  segSet("fKind", eKind); paintTypes(); segSet("fTypes", $("fType").value);
  $("priceBox").hidden = $("starBox").hidden = go; $("editDlg").classList.toggle("go", go);
  $("eT").textContent = eGoing ? "ไปมาแล้ว" : (eId ? "แก้ข้อมูล" : "เพิ่ม") + w;
  $("eSave").textContent = eId ? "บันทึก" : "บันทึก" + w;
  $("gLbl").textContent = `หา${w}จาก Google Maps`; $("gq").placeholder = `วางลิงก์ที่แชร์จาก Google Maps หรือพิมพ์ชื่อ${w}`;
  $("nameLbl").textContent = go ? "ชื่อสถานที่" : "ชื่อร้าน"; $("dishLbl").textContent = go ? "โน้ต" : "เมนูเด็ด"; $("fDish").placeholder = go ? "ไปทำอะไร ประทับใจตรงไหน" : "เมนูที่ต้องสั่ง"; $("fArea").placeholder = go ? "เช่น เขาใหญ่" : "เช่น อารีย์";
}
let eGoing = false;
$("fKind").onclick = e => { const b = e.target.closest("button"); if (!b || b.dataset.v === eKind) return; eKind = b.dataset.v; if ([...TYPES, ...TRIPS].includes($("fType").value)) $("fType").value = ""; syncEdit(); };
function openEdit(it, asStatus) {
  eKind = it ? it.kind : kind || "food"; eGoing = asStatus === "been"; eId = it ? it.id : null; eStatus = asStatus || (it ? it.status : (view === "map" ? tab : "been")); ePrice = it ? it.price : 0; eStars = 0;
  eGeo = it && hasGeo(it) ? {lat: +it.lat, lng: +it.lng, addr: it.address} : null; eMap = it ? it.map : "";
  eFiles.forEach(x => URL.revokeObjectURL(x.u)); eFiles = [];
  $("gq").value = ""; $("fName").value = it?.name || ""; $("fType").value = it?.type || ""; $("fArea").value = it?.area || ""; $("fDish").value = it?.dish || "";
  $("fDate").value = it?.date || today(); $("fReview").value = ""; $("eErr").textContent = "";
  $("mineLbl").textContent = `ดาวของ${PEOPLE[me]}`;
  segSet("fTypes", $("fType").value); segSet("fPrice", ePrice); paintE(); paintThumbs(); paintGeo(); syncEdit();
  if ($("dlg").open && !asStatus) $("dlg").close();
  $("editDlg").showModal();
  if (!it) setTimeout(() => $("gq").focus(), 60);
}
async function gSearch() {
  const v = $("gq").value.trim();
  if (!v) { $("gq").focus(); return; }
  load($("gGo"), true, "กำลังหา"); $("gres").innerHTML = "";
  try {
    const r = await api("resolve", {q: v}); gList = r.places || [];
    if (!gList.length) $("gres").innerHTML = `<div class="ghint">ไม่เจอที่นี่ ลองวางลิงก์จาก Google Maps แทน หรือพิมพ์ชื่อพร้อมย่าน</div>`;
    else if (gList.length === 1 && /https?:/.test(v)) usePlace(0);
    else $("gres").innerHTML = gList.map((p, i) => `<button type="button" data-i="${i}"><b>${esc(p.name)}</b><span>${esc(p.address || p.area)}</span></button>`).join("");
  } catch (x) { $("gres").innerHTML = `<div class="ghint">${esc(em(x))}</div>`; if (x.message === "pin") logout(); }
  finally { load($("gGo"), false); }
}
function usePlace(i) {
  const p = gList[i]; if (!p) return;
  eGeo = {lat: p.lat, lng: p.lng, addr: p.address}; eMap = p.map;
  if (!eId || !$("fName").value.trim()) $("fName").value = p.name;
  if (p.area && (!eId || !$("fArea").value.trim())) $("fArea").value = p.area;
  paintGeo();
}
$("gGo").onclick = gSearch;
$("gq").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); gSearch(); } };
$("gq").addEventListener("paste", () => setTimeout(() => { if (/https?:\/\//.test($("gq").value)) gSearch(); }, 30));
$("gres").onclick = e => { const b = e.target.closest("button[data-i]"); if (b) usePlace(+b.dataset.i); };
$("picked").onclick = e => { if (e.target.id === "gClear") { eGeo = null; paintGeo(); $("gq").focus(); } };
$("fStatus").onclick = e => { const b = e.target.closest("button"); if (b) { eStatus = b.dataset.v; syncEdit(); } };
$("fTypes").onclick = e => { const b = e.target.closest("button"); if (b) { $("fType").value = $("fType").value === b.dataset.v ? "" : b.dataset.v; segSet("fTypes", $("fType").value); } };
$("fType").oninput = () => segSet("fTypes", $("fType").value);
$("fPrice").onclick = e => { const b = e.target.closest("button"); if (b) { ePrice = ePrice === +b.dataset.v ? 0 : +b.dataset.v; segSet("fPrice", ePrice); } };
$("fPick").onclick = e => { const b = e.target.closest("button"); if (b) { const k = +b.dataset.n; eStars = eStars === k ? k - .5 : k; paintE(); } };
$("fThumbs").addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (b) { URL.revokeObjectURL(eFiles[b.dataset.i].u); eFiles.splice(b.dataset.i, 1); paintThumbs(); } });
$("editForm").onsubmit = async e => {
  e.preventDefault();
  if (busy) return;
  const name = $("fName").value.trim();
  if (!name) { $("eErr").textContent = ERR.noname; $("fName").focus(); return; }
  const item = {id: eId, name, status: eStatus, type: eKind === "trip" ? ("เที่ยว: " + $("fType").value.trim()).slice(0, 40).trim() : $("fType").value.trim(), area: $("fArea").value.trim(), date: eStatus === "been" ? $("fDate").value : "", map: eMap, price: eKind === "trip" ? 0 : ePrice, dish: $("fDish").value.trim(),
    lat: eGeo ? eGeo.lat : "", lng: eGeo ? eGeo.lng : "", addr: eGeo ? eGeo.addr : "", clearGeo: !eGeo};
  const before = new Set(items.map(x => x.id));
  busy = true; load($("eSave"), true);
  try {
    let r = await api("save", {item}); items = r.items;
    const id = eId || (items.find(x => !before.has(x.id)) || {}).id;
    if (!eId && id && eStatus === "been") {
      const rv = $("fReview").value.trim();
      if (eKind !== "trip" && (eStars || rv)) { r = await api("rate", {id, stars: eStars, review: rv}); items = r.items; }
      let n = 0;
      for (const x of eFiles) { $("eSave").lastChild.textContent = `อัปโหลดรูป ${++n}/${eFiles.length}`; try { r = await api("photo", {id, data: await shrink(x.f)}); items = r.items; } catch (er) { if (er.message !== "img") throw er; } }
    }
    $("editDlg").close();
    if (item.status !== tab) { tab = item.status; type = ""; }
    if (kind && kind !== eKind) { kind = eKind; type = ""; }
    popId = id; render(); toast(eId ? "บันทึกแล้ว" : eKind === "trip" ? "ปักหมุดที่เที่ยวแล้ว" : "ปักหมุดร้านใหม่แล้ว");
    if (!showOnMap(id) && id) detail(id);
  } catch (x) { $("eErr").textContent = em(x); if (x.message === "pin") logout(); }
  finally { busy = false; load($("eSave"), false); }
};

/* ---------- เข้าสู่ระบบ ---------- */
function logout() { me = null; pin = ""; rDraft = null; try { localStorage.removeItem("eats_pin"); } catch (e) {} render(); publicList().then(x => { items = x; render(); }).catch(() => {}); }
function paintWho() {
  $("whoPick").innerHTML = Object.keys(PEOPLE).map(k => `<button type="button" data-v="${k}" aria-pressed="${k === pinWho}">${esc(PEOPLE[k])}</button>`).join("");
  const fresh = !pinSet[pinWho];
  $("pinLbl").textContent = fresh ? "ตั้งรหัสใหม่ (ตัวเลข 4–12 หลัก)" : `รหัสของ${PEOPLE[pinWho]}`;
  $("pin2Box").hidden = !fresh;
  $("pinHint").textContent = fresh ? `${PEOPLE[pinWho]}ยังไม่มีรหัส ตั้งครั้งเดียว ครั้งต่อไปใช้รหัสนี้เข้าสู่ระบบ` : "สำหรับฟีมกับนิว เพื่อให้ดาว รีวิว และเพิ่มร้าน";
  $("pinGo").textContent = fresh ? "ตั้งรหัสและเข้าสู่ระบบ" : "เข้าสู่ระบบ";
}
$("whoPick").onclick = e => { const b = e.target.closest("button"); if (b) { pinWho = b.dataset.v; $("pinErr").textContent = ""; paintWho(); $("pin").focus(); } };
function openLogin() { $("pin").value = ""; $("pin2").value = ""; $("pinErr").textContent = ""; paintWho(); $("pinDlg").showModal(); setTimeout(() => $("pin").focus(), 60); }
$("loginBtn").onclick = openLogin;
$("outBtn").onclick = () => { logout(); toast("ออกจากระบบแล้ว"); };
$("pinForm").onsubmit = async e => {
  e.preventDefault();
  const v = $("pin").value.trim(), err = t => $("pinErr").textContent = t;
  if (!v) return err("ใส่รหัสก่อนนะ");
  if (!pinSet[pinWho]) { if (!/^\d{4,12}$/.test(v)) return err(ERR.pinshort); if (v !== $("pin2").value.trim()) return err("รหัสสองช่องไม่ตรงกัน"); }
  pin = v; load($("pinGo"), true, "กำลังตรวจ");
  try {
    const r = await api("login"); me = r.who; pinSet[me] = true; if (r.items) items = r.items;
    try { localStorage.setItem("eats_pin", pin); localStorage.setItem("eats_who", me); } catch (x) {}
    $("pinDlg").close(); render(); toast(r.created ? `ตั้งรหัสของ${PEOPLE[me]}แล้ว` : `สวัสดี ${PEOPLE[me]}`);
  } catch (x) { pin = ""; err(em(x)); }
  finally { load($("pinGo"), false); }
};

/* ================= หน้าต่างๆ ================= */
const NAV = ["map", "conq", "battle", "near", "sum"];
/* ติดตั้งเป็นแอป */
let instEv = null;
const isApp = () => matchMedia("(display-mode:standalone)").matches || navigator.standalone === true;
$("instBtn").hidden = isApp();
addEventListener("beforeinstallprompt", e => { e.preventDefault(); instEv = e; });
addEventListener("appinstalled", () => { instEv = null; $("instBtn").hidden = true; toast("ติดตั้งแล้ว ดูไอคอนที่หน้าจอหลัก"); });
$("instBtn").onclick = async () => {
  if (instEv) { const ev = instEv; instEv = null; ev.prompt(); await ev.userChoice; return; }
  const ua = navigator.userAgent;
  $("instHow").textContent = /Line\//i.test(ua) ? "ตอนนี้เปิดอยู่ในไลน์ ติดตั้งไม่ได้ กดเมนูแล้วเลือกเปิดในเบราว์เซอร์ก่อน"
    : /iPhone|iPad/.test(ua) ? "กดปุ่มแชร์ของ Safari แล้วเลือก เพิ่มไปยังหน้าจอโฮม"
    : /SamsungBrowser/.test(ua) ? "กดเมนู ≡ ล่างขวา เลือก เพิ่มหน้าไปยัง แล้วเลือก หน้าจอหลัก"
    : /Android/.test(ua) ? "กด ⋮ มุมขวาบนของ Chrome แล้วเลือก เพิ่มลงในหน้าจอหลัก หรือ ติดตั้งแอป ถ้าไม่มี แปลว่าอาจติดตั้งไว้แล้ว"
    : "เปิดลิงก์นี้ในมือถือเพื่อติดตั้ง หรือกดไอคอนติดตั้งที่แถบที่อยู่ของ Chrome";
  $("instHow").hidden = false;
};
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
function go(v, push = true) {
  if (v === "wrap") v = "sum";
  if (!NAV.includes(v)) v = "map";
  if (v === "map" && view === "map" && sheetMode()) setSheet("peek");
  view = v; document.body.dataset.view = v;
  document.querySelectorAll(".view").forEach(s => s.hidden = s.dataset.v !== v);
  document.querySelectorAll("[data-go]").forEach(b => { if (b.dataset.go === v) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  if (push && location.hash !== "#" + v) history.pushState(null, "", v === "map" ? location.pathname + location.search : "#" + v);
  if (v !== "map") stopTour();
  if (v === "map" && map) setTimeout(() => map.invalidateSize(), 30);
  const pv = document.querySelector(`.view[data-v="${v}"]`); if (pv && v !== "map") pv.scrollTop = 0;
  renderView(true);
}
document.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });
addEventListener("keydown", e => { if (e.key === "Escape" && view !== "map" && !document.querySelector("dialog[open]")) go("map"); });
addEventListener("popstate", () => go((location.hash || "#map").slice(1), false));
function renderView(enter) {
  if (view === "conq") renderConq(enter);
  if (view === "sum") renderSum(enter);
  if (view === "battle" && (enter || !bt)) renderBattleStart();
  if (view === "near" && enter) renderNear();
}

/* ---------- พิชิตประเทศไทย ---------- */
let cmap = null, cLayer = null, cMode = "th", cSel = "";
const CSCALE = [[0, "#f3e8ec", "ยังไม่ได้ไป"], [1, "#ffc2d4", "1 ที่"], [2, "#f585a8", "2–3"], [4, "#e5457a", "4–9"], [10, "#a3164a", "10+"]];
const ccol = n => [...CSCALE].reverse().find(s => n >= s[0])[1];
function counts(mode) {
  const c = {};
  for (const it of visited()) { const p = place(it); const k = mode === "th" ? p.pro : p.khet; if (k) c[k] = (c[k] || 0) + 1; }
  return c;
}
async function renderConq() {
  if (!TH) { $("cKpi").innerHTML = `<div class="kpi"><span>กำลังโหลดแผนที่...</span></div>`; await loadGeo(); if (!TH) { $("cKpi").innerHTML = `<div class="kpi"><span>โหลดแผนที่ไม่ได้ ลองรีเฟรช</span></div>`; return; } }
  const cp = counts("th"), cb = counts("bkk"), nP = Object.keys(cp).length, nB = Object.keys(cb).length, bs = badges(), got = bs.reduce((a, x) => a + x.lv, 0), all = bs.reduce((a, x) => a + x.need.length, 0);
  $("cKpi").innerHTML = [[nP, 77, "จังหวัดที่ไปแล้ว"], [nB, 50, "เขตในกรุงเทพฯ"], [got, all, "เหรียญรางวัล"]].map(([a, b, l]) => `<div class="kpi"><b>${a}<small>/ ${b}</small></b><span>${l}</span><div class="bar"><i style="width:${a / b * 100}%"></i></div></div>`).join("");
  segSetEl($("cSeg"), cMode);
  $("cTitle").textContent = cMode === "th" ? "ทั้งประเทศ" : "กรุงเทพมหานคร";
  $("cLegend").innerHTML = CSCALE.map(s => `<span><i style="--c:${s[1]}"></i>${s[2]}</span>`).join("");
  if (window.L) {
    if (!cmap) {
      cmap = L.map("cmap", {zoomControl: true, attributionControl: false, scrollWheelZoom: false, zoomSnap: .25, dragging: !L.Browser.mobile, tap: false});
      cmap.on("click", () => { cSel = ""; drawCList(); styleC(); });
    }
    setTimeout(() => { cmap.invalidateSize(); drawCLayer(); }, 20);
  }
  drawCList();
  $("bGrid").innerHTML = bs.map((x, i) => [x, i]).sort((a, c) => c[0].lv - a[0].lv || a[1] - c[1]).map(([x]) => {
    const nx = x.need[x.lv] || 0;
    if (x.one) return `<button type="button" class="badge${x.lv ? "" : " no"}" data-m="${x.id}"><img class="mimg" src="${mImg(x)}" width="336" height="336" loading="lazy" alt=""><b>${esc(x.name)}</b><small class="spc">เหรียญพิเศษ</small><small>${esc(x.desc())}</small></button>`;
    return `<button type="button" class="badge${x.lv ? "" : " no"}" data-m="${esc(x.id)}"><img class="mimg" src="${mImg(x, Math.max(0, x.lv - 1))}" width="336" height="336" loading="lazy" alt=""><b>${esc(x.name)}</b><span class="lvs">${LV.map((v, i) => `<i class="l${i}${x.lv > i ? " on" : ""}"></i>`).join("")}</span><small>${x.lv ? `ขั้น${LV[x.lv - 1][0]}` : "ยังไม่ได้เหรียญ"}</small>${nx ? `<div class="pb"><i style="width:${Math.min(1, x.n / nx) * 100}%"></i></div><small>${x.n}/${nx} ${x.unit} → ${LV[x.lv][0]}</small>` : `<small>${x.n} ${x.unit} ครบทุกขั้นแล้ว</small>`}</button>`;
  }).join("");
  $("bTitle").textContent = `เหรียญรางวัล ${got}/${all}`;
}
function segSetEl(el, v) { for (const b of el.children) b.setAttribute("aria-pressed", b.dataset.v === v); }
function styleC() { if (!cLayer) return; const c = counts(cMode); cLayer.setStyle(f => { const name = cMode === "th" ? f.properties.pro_th : f.properties.amp_th, n = c[name] || 0; return {fillColor: ccol(n), fillOpacity: 1, color: name === cSel ? "#2a1720" : "#fff", weight: name === cSel ? 2.5 : cMode === "th" ? .8 : 1.2}; }); }
function drawCLayer() {
  if (cLayer) cLayer.remove();
  const fc = cMode === "th" ? TH : BKK, c = counts(cMode), key = f => cMode === "th" ? f.properties.pro_th : f.properties.amp_th;
  cLayer = L.geoJSON(fc, {
    style: () => ({}),
    onEachFeature: (f, l) => {
      const name = key(f), n = c[name] || 0;
      l.bindTooltip(`${esc(cMode === "bkk" ? "เขต" + name : name)}<small>${n ? `${n} ที่` : "ยังไม่ได้ไป"}</small>`, {sticky: true, className: "ctip", direction: "top"});
      l.on("click", e => { L.DomEvent.stopPropagation(e); cSel = cSel === name ? "" : name; styleC(); drawCList(); });
      l.on("mouseover", () => l.setStyle({weight: 2.5, color: "#2a1720"}));
      l.on("mouseout", () => styleC());
    }
  }).addTo(cmap);
  styleC();
  cmap.fitBounds(cLayer.getBounds(), {padding: [10, 10]});
  cmap.setMaxBounds(cLayer.getBounds().pad(.25));
}
function drawCList() {
  const c = counts(cMode), rows = Object.entries(c).sort((a, b) => b[1] - a[1]), mx = rows.length ? rows[0][1] : 1;
  $("cListT").textContent = cSel ? (cMode === "bkk" ? "เขต" + cSel : cSel) : cMode === "th" ? "จังหวัดที่ไปบ่อยที่สุด" : "เขตที่ไปบ่อยที่สุด";
  $("cList").innerHTML = cSel ? "" : rows.length ? rows.slice(0, 10).map(([k, n]) => `<div class="prow" data-k="${esc(k)}"><b>${esc(cMode === "bkk" ? "เขต" + k : k)}</b><span class="n">${n} ที่</span><div class="bar"><i style="width:${n / mx * 100}%"></i></div></div>`).join("")
    : `<div class="empty"><h2 style="font-size:17px">ยังไม่มีที่ปักหมุดไว้</h2><p>เพิ่มร้านหรือที่เที่ยวจาก Google Maps แล้วแผนที่จะเริ่มมีสี</p></div>`;
  const pick = cSel ? visited().filter(it => (cMode === "th" ? place(it).pro : place(it).khet) === cSel) : [];
  $("cPicked").innerHTML = cSel ? (pick.length ? pick.map(it => `<article class="card" data-id="${esc(it.id)}" role="button" tabindex="0"><div class="th">${thumb(it, 160)}</div><div class="cb"><h3><span>${esc(it.name)}</span></h3><div class="meta">${metaHtml(it)}</div></div></article>`).join("") : `<p class="hint" style="margin:6px 0">ยังไม่ได้ไปที่นี่ ไว้ไปด้วยกันนะ</p>`) + `<button class="btn ghost" id="cBack" style="justify-self:start">ดูทั้งหมด</button>` : "";
}
$("cSeg").onclick = e => { const b = e.target.closest("button"); if (!b) return; cMode = b.dataset.v; cSel = ""; renderConq(); };
$("cList").onclick = e => { const r = e.target.closest(".prow"); if (r) { cSel = r.dataset.k; styleC(); drawCList(); } };
$("cPicked").onclick = e => { if (e.target.id === "cBack") { cSel = ""; styleC(); drawCList(); return; } const c = e.target.closest("[data-id]"); if (c) detail(c.dataset.id); };

/* ---------- เหรียญรางวัล ---------- */
/* เหรียญ 3D ปั้นด้วย Blender แต่ละหมวดมี 4 ขั้น: ภาพนิ่ง medals/<หมวด>_<ขั้น>.webp, ชิ้นส่วน 3D medals/p/*.glb */
const LV = [["ทองแดง", "#c47a45", .27], ["เงิน", "#c9ced4", .2], ["ทอง", "#f2b84b", .19], ["แพลทินัม", "#e4eef6", .1]];
const MCOL = {b: "#e5457a", d: "#2b74bd", p: "#c23030", go: "#0f7466", m: "#ff9fbd", f: "#2a1720", g: "#1c3f86", ph: "#4a3a42", lux: "#0d8f9e"};
const FCOL = {"bakery":"#f6d9a8","bar":"#9adbd3","bubbletea":"#f3d7c0","burger":"#ffd36b","cafe":"#ead2bd","cake":"#ffd3df","chicken":"#ffe0a0","chinese":"#d8473f","curry":"#ffe3b0","dish":"#ffc2d4","hotpot":"#ffb59a","icecream":"#cfeaf7","jp":"#cfe9e2","korea":"#ffd9c9","noodle":"#ffcf9e","pizza":"#bfe3b4","salad":"#e6f3c4","steak":"#f4c9c2","thai":"#c8e6c9","beer":"#ffe6a6","bento":"#ffd9c9"};
const mImg = (x, l) => x.one ? `medals/${x.k}.webp?v=2` : `medals/${x.k}_${l}.webp?v=2`;
let m3 = null, mTurn = 0, mLv = 0;
async function openMedal(id, l) {
  const x = badges().find(q => q.id === id); if (!x) return;
  const again = l != null; if (!again) l = Math.max(0, x.lv - 1);
  mLv = l;
  const got = x.lv > l, need = x.need[l], box = $("medBox"), my = ++mTurn;
  $("medDlg").dataset.m = id;
  $("medT").textContent = x.name; $("medD").textContent = (x.one ? "" : `ขั้น${LV[l][0]} · `) + x.desc(need);
  $("medLv").innerHTML = x.one ? "" : LV.map((v, i) => `<button type="button" data-l="${i}" class="${x.lv > i ? "" : "no"}" aria-pressed="${i === l}"><img src="${mImg(x, i)}" alt=""><b>${v[0]}</b><small>${x.need[i]} ${x.unit}</small></button>`).join("");
  $("medS").innerHTML = got ? `<span class="mok">ได้เหรียญนี้แล้ว</span>` : `<div class="pb"><i style="width:${Math.min(1, x.n / need) * 100}%"></i></div><small>ตอนนี้ ${x.n} ${x.unit} อีก ${need - x.n} ${x.unit}จะได้${x.one ? "เหรียญ" : "ขั้น"}นี้</small>`;
  $("medDlg").classList.toggle("no", !got); $("medHint").textContent = "กำลังโหลดเหรียญ 3D...";
  if (m3) m3.stop();
  box.innerHTML = `<img src="${mImg(x, l)}" alt="${esc(x.name)}">`;
  if (!$("medDlg").open) $("medDlg").showModal();
  try {
    m3 = m3 || await import("./medals/medal3d.js?v=2");
    if (my !== mTurn || !$("medDlg").open) return;
    await m3.show(box, x.one ? [`medals/${x.k}.glb?v=2`] : [`body${l}`, `c_${x.k}`, (x.k === "b" ? "N" : "n") + need].map(p => `medals/p/${p}.glb?v=2`), {locked: !got, calm, soft: again, metal: x.one ? null : LV[l][1], rough: LV[l][2], enamel: x.one ? null : x.k.startsWith("f_") ? FCOL[x.k.slice(2)] : MCOL[x.k]});
    if (my !== mTurn) return;
    box.querySelector("img")?.remove(); $("medHint").textContent = "ลากเพื่อหมุน แตะเพื่อปั่น";
    if (got && !again) burst(box);
  } catch (e) { if (my === mTurn) $("medHint").textContent = "เครื่องนี้แสดง 3D ไม่ได้ ดูเป็นภาพแทน"; }
}
$("medLv").onclick = e => { const b = e.target.closest("[data-l]"); if (b && +b.dataset.l !== mLv) openMedal($("medDlg").dataset.m, +b.dataset.l); };
$("bGrid").onclick = e => { const b = e.target.closest("[data-m]"); if (b) openMedal(b.dataset.m); };
function badges() {
  const b = been(), rv = b.filter(i => i.revealed);
  const vs = visited(), tn = trips().length;
  const pros = new Set(vs.map(i => place(i).pro).filter(Boolean)).size, ks = new Set(vs.map(i => place(i).khet).filter(Boolean)).size;
  const types = {}; b.forEach(i => { if (i.type) types[i.type] = (types[i.type] || 0) + 1; });
  const exact = rv.filter(i => ["feem", "new"].some(k => i.guess[k] && i.guess[k] === i[other(k)].stars)).length;
  const photos = items.reduce((a, i) => a + i.photos.length, 0);
  const F = (id, name, unit, need, n, desc, k = id) => ({id, k, name, unit, need, n, desc, lv: need.filter(v => n >= v).length});
  const L2 = [
    F("b", "นักกินตัวยง", "ร้าน", [10, 25, 50, 100], b.length, v => `ไปกินด้วยกันครบ ${v} ร้าน`),
    F("p", "พิชิตประเทศไทย", "จังหวัด", [5, 15, 40, 77], pros, v => v === 77 ? "ไปครบทั้ง 77 จังหวัด" : `ไปครบ ${v} จังหวัด`),
    F("d", "เจ้าถิ่นกรุงเทพฯ", "เขต", [5, 15, 30, 50], ks, v => v === 50 ? "ไปครบทั้ง 50 เขต" : `ไปครบ ${v} เขต`),
    F("go", "นักเดินทาง", "ที่", [5, 20, 50, 100], tn, v => `ไปเที่ยวด้วยกันครบ ${v} ที่`),
    F("m", "ใจตรงกัน", "ร้าน", [3, 10, 30, 60], rv.filter(match).length, v => `ชอบตรงกัน ${v} ร้าน`),
    F("g", "ตาทิพย์", "ครั้ง", [3, 10, 25, 50], exact, v => `ทายดาวอีกคนถูกเป๊ะ ${v} ครั้ง`),
    F("f", "คู่กัดสายกิน", "ร้าน", [3, 10, 20, 40], rv.filter(i => gap(i) >= 2).length, v => `ให้ดาวห่างกัน 2 ดาวขึ้นไป ${v} ร้าน`),
    F("ph", "ช่างภาพประจำโต๊ะ", "รูป", [30, 100, 300, 1000], photos, v => `เก็บรูปครบ ${v} รูป`),
    F("lux", "มื้อพิเศษ", "ร้าน", [1, 5, 15, 30], b.filter(i => i.price === 4).length, v => `ไปร้านราคา ฿฿฿฿ ครบ ${v} ร้าน`)
  ];
  for (const [t, n] of Object.entries(types).sort((a, c) => c[1] - a[1])) L2.push(F("t_" + t, "สาย" + t, "ร้าน", [5, 20, 50, 100], n, v => `ไปร้าน${t}ครบ ${v} ร้าน`, "f_" + foodKey({type: t})));
  const one = (id, name, unit, n, d) => L2.push({...F(id, name, unit, [1], n, () => d), one: true});
  one("b1", "ร้านแรกของเรา", "ร้าน", b.length, "ปักหมุดร้านแรกด้วยกัน");
  one("p2", "ข้ามจังหวัด", "จังหวัด", Math.max(0, pros - (vs.some(i => place(i).pro === "กรุงเทพมหานคร") ? 1 : 0)), "ไปนอกกรุงเทพฯ ครั้งแรก");
  one("go1", "ทริปแรกของเรา", "ที่", tn, "ปักหมุดที่เที่ยวแรก");
  return L2;
}
function checkBadges() {
  if (!loaded || !TH) return;
  const got = badges().flatMap(x => x.one ? (x.lv ? [{id: x.id + ":0", t: x.name}] : []) : LV.slice(0, x.lv).map((v, i) => ({id: `${x.id}:${i}`, t: `${x.name} ขั้น${v[0]}`})));
  const prev = store("eats_badges4");
  store("eats_badges4", got.map(x => x.id));
  if (!prev) return;
  const fresh = got.filter(x => !prev.includes(x.id));
  if (fresh.length) setTimeout(() => { toast(`ปลดล็อกเหรียญ: ${fresh.map(x => x.t).join(", ")}`); burst($("toast")); }, 900);
}

/* ---------- ศึกร้านโปรด ---------- */
let bt = null;
const TROPHY = I('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/>');
function battlePool() { return been().filter(i => i.revealed).sort((a, c) => avg(c) - avg(a)).slice(0, 16); }
function renderBattleStart() {
  bt = null;
  const pool = battlePool(), ch = store("eats_champ"), champ = ch && items.find(i => i.id === ch.id);
  $("bBody").innerHTML = `<div class="bstart"><div class="trophy">${TROPHY}</div>
    ${pool.length >= 4 ? `<h2 style="font-size:24px">${pool.length} ร้านพร้อมลงแข่ง</h2><p class="hint" style="font-size:15px">ร้านที่ให้ดาวครบสองคน คะแนนสูงสุด ${pool.length} อันดับ จับคู่แบบสุ่ม</p>
      <button class="btn" id="btGo" style="margin-top:8px">เริ่มศึก</button>` : `<h2 style="font-size:22px">ยังจัดศึกไม่ได้</h2><p class="hint" style="font-size:15px">ต้องมีร้านที่ให้ดาวครบสองคนอย่างน้อย 4 ร้าน ตอนนี้มี ${pool.length} ร้าน</p>`}
    ${champ ? `<p class="hint" style="margin-top:16px">แชมป์ล่าสุด: <b style="color:var(--pink-d)">${esc(champ.name)}</b></p>` : ""}</div>`;
  if ($("btGo")) $("btGo").onclick = () => { bt = {round: [...pool].sort(() => Math.random() - .5), next: [], i: 0, done: 0, total: pool.length - 1}; btDraw(); };
}
const rName = n => n === 2 ? "รอบชิงชนะเลิศ" : n <= 4 ? "รอบรองชนะเลิศ" : `รอบ ${n} ร้าน`;
function btDraw() {
  if (bt.i >= bt.round.length - 1) {
    if (bt.i === bt.round.length - 1) bt.next.push(bt.round[bt.i]);
    if (bt.next.length === 1) return btWin(bt.next[0]);
    bt = {...bt, round: bt.next, next: [], i: 0};
  }
  const a = bt.round[bt.i], b = bt.round[bt.i + 1];
  const vc = (it, s) => `<button class="vc" data-s="${s}"><div class="im">${thumb(it, 600)}</div><div class="tx"><b>${esc(it.name)}</b><small>★ ${f1(avg(it))} · ${esc(it.area || it.type || "")}</small></div></button>`;
  $("bBody").innerHTML = `<div class="bt"><div class="rd">${rName(bt.round.length)} · คู่ที่ ${bt.i / 2 + 1}/${Math.floor(bt.round.length / 2)}</div><h2 style="font-size:24px;margin-top:4px">ชอบร้านไหนมากกว่า</h2>
    <div class="vs">${vc(a, 0)}<span class="o">VS</span>${vc(b, 1)}</div>
    <div class="bracket">${Array.from({length: bt.total}, (_, i) => `<i class="${i < bt.done ? "d" : ""}"></i>`).join("")}</div></div>`;
  $("bBody").querySelectorAll(".vc").forEach(el => el.onclick = () => { bt.next.push(el.dataset.s === "0" ? a : b); bt.i += 2; bt.done++; btDraw(); });
}
function btWin(it) {
  store("eats_champ", {id: it.id, name: it.name});
  $("bBody").innerHTML = `<div class="bt champ"><div class="rd">แชมป์ร้านโปรดตลอดกาลของเรา</div><div class="im">${thumb(it, 600)}</div><h2>${esc(it.name)}</h2><p class="hint" style="font-size:15px">★ ${f1(avg(it))} · ${esc([it.type, it.area].filter(Boolean).join(" · "))}</p>
    <div class="acts" style="justify-content:center;border:0"><button class="btn" id="btAgain">แข่งใหม่</button><button class="btn ghost" id="btSee">ดูร้านนี้</button></div></div>`;
  burst($("bBody").querySelector(".im"));
  $("btAgain").onclick = renderBattleStart;
  $("btSee").onclick = () => detail(it.id);
}

/* ---------- ใกล้ฉัน ---------- */
let meMark = null, myPos = null, nearMode = "wish";
const km = (a, b) => { const R = 6371, t = x => x * Math.PI / 180, dl = t(b[0] - a[0]), dn = t(b[1] - a[1]); const h = Math.sin(dl / 2) ** 2 + Math.cos(t(a[0])) * Math.cos(t(b[0])) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const LOC = I('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/>');
function renderNear() {
  segSetEl($("nearSeg"), nearMode);
  if (myPos) return nearDraw();
  $("nBody").innerHTML = `<div class="locbox">${LOC}<h2 style="font-size:20px">กำลังหาตำแหน่งของคุณ...</h2><p class="hint">ถ้าเบราว์เซอร์ถาม ให้กดอนุญาตตำแหน่ง</p></div>`;
  if (!navigator.geolocation) { $("nBody").innerHTML = `<div class="locbox">${LOC}<h2 style="font-size:20px">เครื่องนี้หาตำแหน่งไม่ได้</h2></div>`; return; }
  navigator.geolocation.getCurrentPosition(p => {
    myPos = [p.coords.latitude, p.coords.longitude];
    if (map) { if (meMark) meMark.remove(); meMark = L.marker(myPos, {icon: L.divIcon({className: "", html: '<div class="me-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9]}), interactive: false}).addTo(map); }
    if (view === "near") nearDraw();
  }, e => {
    $("nBody").innerHTML = `<div class="locbox">${LOC}<h2 style="font-size:20px">${e.code === 1 ? "ยังไม่ได้อนุญาตให้ใช้ตำแหน่ง" : "หาตำแหน่งไม่สำเร็จ"}</h2><p class="hint">${e.code === 1 ? "เปิดสิทธิ์ตำแหน่งให้เบราว์เซอร์นี้ แล้วกดลองใหม่" : "ลองใหม่อีกครั้ง"}</p><button class="btn" id="nearAgain">ลองใหม่</button></div>`;
    $("nearAgain").onclick = renderNear;
  }, {enableHighAccuracy: true, timeout: 12000, maximumAge: 60000});
}
function nearDraw() {
  const pool = (nearMode === "wish" ? items.filter(i => i.status === "wish") : been().filter(i => avg(i) >= 4)).filter(hasGeo).map(it => ({it, d: km(myPos, [+it.lat, +it.lng])})).sort((a, b) => a.d - b.d);
  $("nBody").innerHTML = pool.length ? `<div class="nlist">${pool.map(({it, d}) => `<div class="nr"><div class="th">${thumb(it, 200)}</div><div><b>${esc(it.name)}</b><span class="km">${d < 1 ? Math.round(d * 1000) + " ม." : d.toFixed(1) + " กม."}</span> <span class="meta" style="display:inline">${esc(it.area || "")}</span></div>
      <div class="acts2"><a class="btn soft" href="https://www.google.com/maps/dir/?api=1&destination=${+it.lat},${+it.lng}" target="_blank" rel="noopener">นำทาง</a><button class="btn ghost" data-map="${esc(it.id)}">บนแผนที่</button><button class="btn ghost" data-id="${esc(it.id)}">ดูข้อมูล</button></div></div>`).join("")}</div>`
    : `<div class="locbox">${LOC}<h2 style="font-size:20px">${nearMode === "wish" ? "ยังไม่มีที่อยากไปที่ปักหมุดไว้" : "ยังไม่มีร้านโปรด 4 ดาวขึ้นไป"}</h2><p class="hint">${nearMode === "wish" ? "เพิ่มร้านหรือที่เที่ยวในแท็บอยากไปจากหน้าแผนที่" : "ให้ดาวครบสองคนแล้วร้านโปรดจะขึ้นที่นี่"}</p></div>`;
}
$("nearSeg").onclick = e => { const b = e.target.closest("button"); if (b) { nearMode = b.dataset.v; segSetEl($("nearSeg"), nearMode); if (myPos) nearDraw(); } };
$("nBody").onclick = e => { const m = e.target.closest("[data-map]"); if (m) { showOnMap(m.dataset.map); return; } const d = e.target.closest("[data-id]"); if (d) detail(d.dataset.id); };

/* ---------- สรุปของเรา ---------- */
let sumMode = "m", mKey = null;
$("sumSeg").onclick = e => { const b = e.target.closest("button"); if (!b) return; sumMode = b.dataset.v; renderSum(true); };
function renderSum(enter) {
  segSetEl($("sumSeg"), sumMode);
  $("sumM").hidden = sumMode !== "m"; $("sumY").hidden = sumMode !== "y";
  if (sumMode === "y") renderWrap(enter); else renderMonth();
}
const MONTHS_FULL = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const ymLabel = (k, full) => { const [y, m] = k.split("-").map(Number); return full ? `${MONTHS_FULL[m - 1]} ${y + 543}` : `${MONTHS[m - 1]} ${String(y + 543).slice(2)}`; };
const prevKey = k => { let [y, m] = k.split("-").map(Number); m--; if (!m) { m = 12; y--; } return `${y}-${String(m).padStart(2, "0")}`; };
function monthStats(k) {
  const b = been().filter(i => (i.date || "").startsWith(k)).sort((a, c) => a.date.localeCompare(c.date));
  const rv = b.filter(i => i.revealed);
  const prev = been().filter(i => (i.date || "").startsWith(prevKey(k))).length;
  const mean = kk => rv.length ? rv.reduce((a, i) => a + i[kk].stars, 0) / rv.length : 0;
  const before = new Set(been().filter(i => i.date && i.date < k + "-01").map(i => place(i).khet || place(i).pro).filter(Boolean));
  const fresh = new Set(b.map(i => place(i).khet || place(i).pro).filter(x => x && !before.has(x)));
  const types = {}; b.forEach(i => { if (i.type) types[i.type] = (types[i.type] || 0) + 1; });
  const tp = Object.entries(types).sort((a, c) => c[1] - a[1])[0];
  const priced = b.filter(i => i.price);
  const go = trips().filter(i => (i.date || "").startsWith(k)).sort((a, c) => a.date.localeCompare(c.date));
  return {k, b, go, all: [...b, ...go], rv, n: b.length, prev, best: [...rv].sort((a, c) => avg(c) - avg(a))[0], fight: [...rv].sort((a, c) => gap(c) - gap(a))[0], mF: mean("feem"), mN: mean("new"),
    fresh: fresh.size, type: tp, spend: priced.reduce((a, i) => a + PRICE_MID[i.price] * 2, 0), priced: priced.length, photos: b.reduce((a, i) => a + i.photos.length, 0), matches: rv.filter(match).length};
}
const dayColor = it => it.revealed || isTrip(it) ? tierColor(it) : "#f3c6d5";
function renderMonth() {
  const now = today().slice(0, 7);
  const ks = [...new Set([...visited().map(i => (i.date || "").slice(0, 7)).filter(Boolean), now])].sort().reverse();
  if (!mKey || !ks.includes(mKey)) mKey = ks.find(k => visited().some(i => (i.date || "").startsWith(k))) || now;
  $("mMonths").innerHTML = ks.map(k => `<button data-k="${k}" aria-pressed="${k === mKey}">${ymLabel(k)}</button>`).join("");
  const s = monthStats(mKey);
  $("mActs").hidden = !s.all.length;
  if (!s.all.length) { $("mBody").innerHTML = `<div class="mempty"><h2 style="font-size:22px">${ymLabel(mKey, true)} ยังไม่มีร้าน</h2><p class="hint" style="font-size:15px">ไปกินร้านไหนเดือนนี้ เพิ่มไว้ในแผนที่ แล้วกลับมาดูสรุปได้เลย</p><button class="btn" data-go="map">ไปที่แผนที่</button></div>`; return; }
  const [y, m] = mKey.split("-").map(Number), first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate();
  const byDay = {}; s.all.forEach(i => { const d = +i.date.slice(8, 10); (byDay[d] = byDay[d] || []).push(i); });
  const td = today();
  const cells = Array.from({length: first}, () => `<div class="d e"></div>`).concat(Array.from({length: days}, (_, i) => {
    const d = i + 1, list = byDay[d], key = `${mKey}-${String(d).padStart(2, "0")}`, t = key === td ? " t" : "";
    if (!list) return `<div class="d${t}">${d}</div>`;
    const top = [...list].sort((a, c) => avg(c) - avg(a))[0];
    return `<div class="d v${t}" data-id="${esc(top.id)}" style="--tc:${dayColor(top)}" title="${esc(list.map(x => x.name).join(", "))}"><i>${d}</i><img src="${foodSrc(foodKey(top))}" alt="${esc(top.name)}">${list.length > 1 ? `<em>${list.length}</em>` : ""}</div>`;
  })).join("");
  const diff = s.n - s.prev;
  const kinder = s.rv.length && s.mF !== s.mN ? `${PEOPLE[s.mF > s.mN ? "feem" : "new"]}ใจดีกว่า` : s.rv.length ? "ใจดีพอๆ กัน" : "รอเปิดดาว";
  $("mBody").innerHTML = `<div class="mlay">
    <div>
      <div class="mhero"><div class="k">ฟีม × นิว · สรุปเดือน</div><h2>${ymLabel(mKey, true)}</h2>
        <div class="big"><b>${s.n}</b><span>ร้านที่ไปกินด้วยกัน</span></div>
        <span class="delta">${s.prev ? (diff > 0 ? `มากกว่าเดือนก่อน ${diff} ร้าน` : diff < 0 ? `น้อยกว่าเดือนก่อน ${-diff} ร้าน` : "เท่ากับเดือนก่อน") : "เดือนแรกที่บันทึกไว้"}</span>${s.go.length ? ` <span class="delta">เที่ยว ${s.go.length} ที่</span>` : ""}
        <div class="row3"><div><b>${s.fresh}</b><small>ย่านใหม่ที่เพิ่งไป</small></div><div><b>${s.priced ? fmtB(s.spend) : "–"}</b><small>ค่ากินประมาณ</small></div><div><b>${s.photos}</b><small>รูปที่เก็บไว้</small></div></div>
      </div>
      <div class="mcal"><div class="wk">${["อา","จ","อ","พ","พฤ","ศ","ส"].map(w => `<span>${w}</span>`).join("")}</div><div class="dg">${cells}</div></div>
    </div>
    <div class="mside">
      ${s.best ? `<div class="mbest" data-id="${esc(s.best.id)}" role="button" tabindex="0"><div class="im">${thumb(s.best, 800)}<span class="crown">ร้านแห่งเดือน</span></div><div class="tx"><h3>${esc(s.best.name)}</h3><div class="meta">${metaHtml(s.best)}</div><div class="rows">${rowHtml(s.best, "feem")}${rowHtml(s.best, "new")}</div></div></div>` : `<div class="mempty" style="padding:24px"><b style="font:600 16px var(--f-d)">ยังไม่มีร้านแห่งเดือน</b><p class="hint">ให้ดาวครบสองคนแล้วร้านแห่งเดือนจะขึ้นที่นี่</p></div>`}
      <div class="mfacts">
        <div><small>ใครใจดีกว่า</small><b>${esc(kinder)}</b>${s.rv.length ? `<small>ฟีม ${f1(s.mF)} · นิว ${f1(s.mN)}</small>` : ""}</div>
        <div><small>ชอบตรงกัน</small><b>${s.matches} ร้าน</b></div>
        ${s.type ? `<div><small>สายของเดือนนี้</small><b>${esc(s.type[0])}</b><small>${s.type[1]} ร้าน</small></div>` : ""}
        ${s.fight && gap(s.fight) >= 1 ? `<div><small>เถียงกันหนักสุด</small><b>${esc(s.fight.name)}</b><small>ห่าง ${f1(gap(s.fight))} ดาว</small></div>` : ""}
      </div>
      ${[["ทุกร้านในเดือนนี้", s.b], ["ที่เที่ยวในเดือนนี้", s.go]].filter(x => x[1].length).map(([h, l]) => `<div class="mtl"><h3>${h}</h3>${l.map(i => `<div class="it" data-id="${esc(i.id)}" role="button" tabindex="0"><div class="dt"><b>${+i.date.slice(8, 10)}</b>${MONTHS[m - 1]}</div><div class="th">${thumb(i, 160)}</div><div class="nm">${esc(i.name)}<div class="meta">${esc(i.area || i.type || "")}</div></div><span class="sc" style="--c:${tierColor(i)}">${isTrip(i) ? "" : i.revealed ? "★ " + f1(avg(i)) : LOCK}</span></div>`).join("")}</div>`).join("")}
    </div></div>`;
}
$("mMonths").onclick = e => { const b = e.target.closest("[data-k]"); if (b) { mKey = b.dataset.k; renderMonth(); } };
$("mBody").onclick = e => { const c = e.target.closest("[data-id]"); if (c) detail(c.dataset.id); };
$("mBody").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset.id) detail(e.target.dataset.id); });
$("mSave").onclick = () => monthImage();
async function monthImage() {
  const btn = $("mSave"); load(btn, true, "กำลังสร้างรูป");
  await fontsReady();
  const s = monthStats(mKey), [y, m] = mKey.split("-").map(Number);
  const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1350; const c = cv.getContext("2d");
  c.fillStyle = "#fdf3f6"; c.fillRect(0, 0, 1080, 1350);
  const g = c.createLinearGradient(0, 0, 1080, 480); g.addColorStop(0, "#ff8db2"); g.addColorStop(1, "#d8386f");
  rr(c, 50, 50, 980, 400, 48); c.fillStyle = g; c.fill();
  c.save(); rr(c, 50, 50, 980, 400, 48); c.clip(); c.globalAlpha = .14; c.fillStyle = "#fff"; c.beginPath(); c.arc(960, 90, 220, 0, 7); c.fill(); c.globalAlpha = 1; c.restore();
  c.fillStyle = "#fff"; c.textAlign = "left";
  c.font = `600 34px ${FD}`; c.fillText("ฟีม × นิว · สรุปเดือน", 100, 130);
  c.font = `700 64px ${FD}`; c.fillText(ymLabel(mKey, true), 100, 210);
  c.font = `700 170px ${FD}`; c.fillText(String(s.n), 96, 390);
  c.font = `600 40px ${FD}`; c.fillText("ร้านที่ไปกินด้วยกัน" + (s.go.length ? ` · เที่ยว ${s.go.length} ที่` : ""), 100 + c.measureText(String(s.n)).width * 0 + (s.n > 9 ? 230 : 130), 380);
  const cx = 70, cy = 500, cw = 940, cell = cw / 7;
  rr(c, 50, 480, 980, 640, 40); c.fillStyle = "#fff"; c.fill();
  c.font = `600 26px ${FD}`; c.fillStyle = "#80636f"; c.textAlign = "center";
  ["อา","จ","อ","พ","พฤ","ศ","ส"].forEach((w, i) => c.fillText(w, cx + cell * i + cell / 2, cy + 40));
  const first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate();
  const byDay = {}; s.all.forEach(i => { const d = +i.date.slice(8, 10); (byDay[d] = byDay[d] || []).push(i); });
  const imgs = {};
  for (const k of new Set(s.all.map(foodKey))) imgs[k] = await loadImg(foodSrc(k));
  const rows = Math.ceil((first + days) / 7), ch = Math.min(cell, 540 / rows);
  for (let d = 1; d <= days; d++) {
    const p = first + d - 1, x = cx + (p % 7) * cell, yy = cy + 64 + Math.floor(p / 7) * ch;
    const list = byDay[d];
    if (list) {
      const top = [...list].sort((a, b2) => avg(b2) - avg(a))[0];
      c.fillStyle = dayColor(top); c.beginPath(); c.arc(x + cell / 2, yy + ch / 2, ch * .42, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(x + cell / 2, yy + ch / 2, ch * .36, 0, 7); c.fill();
      const im = imgs[foodKey(top)]; if (im) c.drawImage(im, x + cell / 2 - ch * .25, yy + ch / 2 - ch * .25, ch * .5, ch * .5);
    } else { c.fillStyle = "#c9b4bc"; c.font = `500 24px ${FB}`; c.fillText(String(d), x + cell / 2, yy + ch / 2 + 9); }
  }
  c.textAlign = "left";
  if (s.best) { c.fillStyle = "#80636f"; c.font = `400 32px ${FB}`; c.fillText("ร้านแห่งเดือน", 70, 1185); c.fillStyle = "#2a1720"; c.font = `700 46px ${FD}`; c.fillText((wrapLines(c, s.best.name, 700, 1)[0] || "") + `  ★ ${f1(avg(s.best))}`, 70, 1245); }
  c.fillStyle = "#e5457a"; c.font = `700 30px ${FD}`; c.fillText("ร้านที่เราไป", 70, 1305);
  load(btn, false);
  shareCanvas(cv, `our-food-${mKey}.png`);
}

/* ---------- สรุปปีของเรา ---------- */
let wYear = null, wSlides = [], wI = 0;
function yearStats(y) {
  const b = been().filter(i => (i.date || "").startsWith(y)), rv = b.filter(i => i.revealed);
  const mean = k => rv.length ? rv.reduce((a, i) => a + i[k].stars, 0) / rv.length : 0;
  const err = k => { const a = rv.filter(i => i.guess[k]).map(i => Math.abs(i.guess[k] - i[other(k)].stars)); return a.length ? {e: a.reduce((x, z) => x + z) / a.length, n: a.length} : null; };
  const cnt = f => { const c = {}; b.forEach(i => { const v = f(i); if (v) c[v] = (c[v] || 0) + 1; }); return Object.entries(c).sort((a, z) => z[1] - a[1])[0] || null; };
  const months = Array(12).fill(0); b.forEach(i => months[+i.date.slice(5, 7) - 1]++);
  const priced = b.filter(i => i.price);
  return {y, b, n: b.length, rv, first: [...b].sort((a, z) => a.date.localeCompare(z.date))[0], top: [...rv].sort((a, z) => avg(z) - avg(a))[0],
    fight: [...rv].sort((a, z) => gap(z) - gap(a))[0], mF: mean("feem"), mN: mean("new"), eF: err("feem"), eN: err("new"),
    area: cnt(i => place(i).khet || i.area), type: cnt(i => i.type), pros: new Set(b.map(i => place(i).pro).filter(Boolean)).size, months,
    spend: priced.reduce((a, i) => a + PRICE_MID[i.price] * 2, 0), priced: priced.length, photos: b.reduce((a, i) => a + i.photos.length, 0), matches: rv.filter(match).length};
}
function renderWrap(enter) {
  const ys = [...new Set(been().map(i => (i.date || "").slice(0, 4)).filter(Boolean))].sort().reverse();
  if (!wYear || !ys.includes(wYear)) wYear = ys[0] || String(new Date().getFullYear());
  $("wYears").innerHTML = ys.map(v => `<button data-y="${v}" aria-pressed="${v === wYear}">ปี ${+v + 543}</button>`).join("");
  const s = yearStats(wYear), Y = +wYear + 543, sl = [];
  if (!s.n) sl.push({c: "s-pink", h: `<div class="k">สรุปปีของเรา ${Y}</div><h2>ยังไม่มีร้านในปีนี้</h2><p>เพิ่มร้านที่ไปด้วยกัน แล้วกลับมาดูสรุปอีกที</p>`});
  else {
    sl.push({c: "s-pink", h: `<div class="k">ฟีม × นิว · สรุปปี ${Y}</div><div class="hg">${s.n}</div><h2>ร้านที่เราไปกินด้วยกันปีนี้</h2>${s.pros > 1 ? `<p>ใน ${s.pros} จังหวัด</p>` : ""}`});
    if (s.first) sl.push({c: "s-white", h: `<div class="k">มื้อแรกของปี · ${thDate(s.first.date)}</div><div class="ph">${thumb(s.first, 600)}</div><h2>${esc(s.first.name)}</h2><p>${esc([s.first.type, s.first.area].filter(Boolean).join(" · "))}</p>`});
    if (s.top) sl.push({c: "s-blush", h: `<div class="k">ร้านที่เราชอบที่สุด</div><div class="ph">${thumb(s.top, 600)}</div><h2>${esc(s.top.name)}</h2><p>ฟีม ${f1(s.top.feem.stars)} · นิว ${f1(s.top.new.stars)} ดาว</p>`});
    if (s.rv.length) { const k = s.mF === s.mN ? null : s.mF > s.mN ? "feem" : "new"; sl.push({c: "s-ink", h: `<div class="k">ใครใจดีกว่ากัน</div><h2>${k ? `${PEOPLE[k]}ใจดีกว่า ${f1(Math.abs(s.mF - s.mN))} ดาว` : "ใจดีพอๆ กันเป๊ะ"}</h2><div class="vsb"><div>ฟีมให้เฉลี่ย<b>${f1(s.mF)}</b></div><div>นิวให้เฉลี่ย<b>${f1(s.mN)}</b></div></div>`}); }
    if (s.eF || s.eN) { const w = !s.eF ? "new" : !s.eN ? "feem" : s.eF.e === s.eN.e ? null : s.eF.e < s.eN.e ? "feem" : "new"; sl.push({c: "s-pink", h: `<div class="k">ใครรู้ใจกว่ากัน</div><h2>${w ? `${PEOPLE[w]}รู้ใจ${PEOPLE[other(w)]}มากกว่า` : "รู้ใจกันพอๆ กัน"}</h2><div class="vsb w">${["feem", "new"].map(k => { const e = k === "feem" ? s.eF : s.eN; return `<div>${PEOPLE[k]}ทายพลาดเฉลี่ย<b>${e ? e.e.toFixed(1) : "–"}</b>${e ? `<small>ดาว จาก ${e.n} ครั้ง</small>` : ""}</div>`; }).join("")}</div>`}); }
    if (s.fight && gap(s.fight) >= 1) sl.push({c: "s-white", h: `<div class="k">ร้านที่เถียงกันหนักสุด</div><div class="ph">${thumb(s.fight, 600)}</div><h2>${esc(s.fight.name)}</h2><p>ฟีม ${f1(s.fight.feem.stars)} · นิว ${f1(s.fight.new.stars)} ดาว ห่างกัน ${f1(gap(s.fight))} ดาว</p>`});
    const mx = Math.max(...s.months, 1), bm = s.months.indexOf(Math.max(...s.months));
    sl.push({c: "s-blush", h: `<div class="k">เดือนที่ออกไปกินบ่อยสุด</div><h2>${MONTHS[bm]} ไป ${s.months[bm]} ร้าน</h2><div class="mon" style="color:var(--pink)">${s.months.map((v, i) => `<div><i style="height:${v / mx * 100}%"></i><span>${MONTHS[i].replace(/\./g, "")}</span></div>`).join("")}</div>`});
    if (s.area || s.type) sl.push({c: "s-ink", h: `<div class="k">ที่ประจำของเรา</div>${s.area ? `<h2>ย่าน${esc(s.area[0])}</h2><p>ไป ${s.area[1]} ร้าน</p>` : ""}${s.type ? `<h2 style="margin-top:14px">สาย${esc(s.type[0])}</h2><p>${s.type[1]} ร้าน</p>` : ""}`});
    const go = trips().filter(i => (i.date || "").startsWith(wYear)).sort((a, z) => a.date.localeCompare(z.date));
    if (go.length) { const ph = go.find(i => i.photos[0]) || go[0]; sl.push({c: "s-white", h: `<div class="k">ที่เที่ยวของเราปีนี้</div><div class="ph">${thumb(ph, 600)}</div><h2>ไปเที่ยวด้วยกัน ${go.length} ที่</h2><p>${esc(go.slice(0, 5).map(i => i.name).join(" · "))}${go.length > 5 ? ` และอีก ${go.length - 5} ที่` : ""}</p>`}); }
    if (s.priced) sl.push({c: "s-pink", h: `<div class="k">ค่ากินโดยประมาณ (สองคน)</div><div class="hg" style="font-size:clamp(52px,8vw,80px)">${fmtB(s.spend)}</div><p>คิดจากระดับราคาของ ${s.priced} ร้านที่ใส่ราคาไว้ เป็นตัวเลขคร่าวๆ</p>`});
    sl.push({c: "s-white", h: `<div class="k">ฟีม × นิว · ปี ${Y}</div><h2>ปีนี้ของเรา</h2><div class="sum">
      <div><span>ร้านที่ไปด้วยกัน</span><b>${s.n} ร้าน</b></div>${s.top ? `<div><span>ร้านโปรด</span><b>${esc(s.top.name)}</b></div>` : ""}
      <div><span>ชอบตรงกัน</span><b>${s.matches} ร้าน</b></div>${s.area ? `<div><span>ย่านประจำ</span><b>${esc(s.area[0])}</b></div>` : ""}
      <div><span>จังหวัดที่ไป</span><b>${s.pros} จังหวัด</b></div><div><span>รูปที่เก็บไว้</span><b>${s.photos} รูป</b></div>
      ${s.priced ? `<div><span>ค่ากินประมาณ</span><b>${fmtB(s.spend)}</b></div>` : ""}</div>`});
  }
  wSlides = sl; if (enter || wI >= sl.length) wI = 0; wDraw();
  $("wSave").hidden = !s.n;
}
function wDraw() {
  const s = wSlides[wI];
  $("story").className = "story " + s.c;
  $("story").innerHTML = `<div class="wprog">${wSlides.map((_, i) => `<i class="${i <= wI ? "on" : ""}"></i>`).join("")}</div><div class="slide">${s.h}</div>${wSlides.length > 1 ? `<div class="wnav"><span>${wI ? "‹ ย้อน" : ""}</span><span>${wI < wSlides.length - 1 ? "แตะเพื่อไปต่อ ›" : ""}</span></div>` : ""}`;
}
$("story").onclick = e => { const back = e.clientX < $("story").getBoundingClientRect().left + $("story").clientWidth * .3; wI = Math.max(0, Math.min(wSlides.length - 1, wI + (back ? -1 : 1))); wDraw(); };
$("story").onkeydown = e => { if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); wI = Math.min(wSlides.length - 1, wI + 1); wDraw(); } if (e.key === "ArrowLeft") { wI = Math.max(0, wI - 1); wDraw(); } };
$("wYears").onclick = e => { const b = e.target.closest("[data-y]"); if (b) { wYear = b.dataset.y; renderWrap(true); } };
$("wRestart").onclick = () => { wI = 0; wDraw(); };
$("wSave").onclick = () => wImage();

/* ---------- วาดรูปสำหรับแชร์ ---------- */
const FD = "Anuphan, sans-serif", FB = "'IBM Plex Sans Thai', sans-serif";
async function fontsReady() { try { await Promise.all([`700 60px ${FD}`, `600 40px ${FD}`, `400 32px ${FB}`].map(f => document.fonts.load(f))); } catch (e) {} }
function wrapLines(ctx, text, maxW, maxLines) {
  const seg = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter("th", {granularity: "word"}).segment(text)].map(s => s.segment) : [...text];
  const out = []; let line = "";
  for (const w of seg) { if (ctx.measureText(line + w).width > maxW && line) { out.push(line); line = w.trimStart(); if (out.length === maxLines) break; } else line += w; }
  if (out.length < maxLines && line) out.push(line);
  if (out.length === maxLines && seg.join("").length > out.join("").length) out[maxLines - 1] = out[maxLines - 1].replace(/.{0,2}$/, "…");
  return out;
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function drawStars(ctx, x, y, v, size) {
  ctx.font = `${size}px Arial`;
  for (let i = 0; i < 5; i++) { const f = Math.max(0, Math.min(1, v - i)), cx = x + i * size * 1.05; ctx.fillStyle = "#f3d9e2"; ctx.fillText("★", cx, y); if (f > 0) { ctx.save(); ctx.beginPath(); ctx.rect(cx, y - size, size * f, size * 1.3); ctx.clip(); ctx.fillStyle = "#e5457a"; ctx.fillText("★", cx, y); ctx.restore(); } }
}
const loadImg = src => new Promise(ok => { if (!src) return ok(null); const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; setTimeout(() => ok(null), 8000); });
const svgImg = (svg, color) => loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" color="${color}"`)));
function cover(ctx, im, x, y, w, h) { const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h); }
async function shareCanvas(cv, name) {
  const blob = await new Promise(ok => { try { cv.toBlob(ok, "image/png"); } catch (e) { ok(null); } });
  if (!blob) { toast("สร้างรูปไม่สำเร็จ"); return; }
  const file = new File([blob], name, {type: "image/png"});
  try { if (navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file]}); return; } } catch (e) { if (e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast("บันทึกรูปแล้ว");
}
async function wImage() {
  const btn = $("wSave"); load(btn, true, "กำลังสร้างรูป");
  await fontsReady();
  const s = yearStats(wYear), Y = +wYear + 543;
  const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920; const c = cv.getContext("2d");
  const g = c.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, "#ff86ad"); g.addColorStop(1, "#d83a70"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  c.globalAlpha = .18; c.fillStyle = "#fff"; c.beginPath(); c.arc(900, 260, 260, 0, 7); c.fill(); c.beginPath(); c.arc(140, 1700, 220, 0, 7); c.fill(); c.globalAlpha = 1;
  c.fillStyle = "#fff"; c.textAlign = "left";
  c.font = `600 40px ${FD}`; c.fillText(`ฟีม × นิว · สรุปปี ${Y}`, 90, 200);
  c.font = `700 300px ${FD}`; c.fillText(String(s.n), 80, 520);
  c.font = `700 64px ${FD}`; c.fillText("ร้านที่เราไปกินด้วยกัน", 90, 620);
  const rows = [s.top && ["ร้านโปรด", s.top.name], ["ชอบตรงกัน", `${s.matches} ร้าน`], s.area && ["ย่านประจำ", s.area[0]], s.type && ["สายที่ชอบ", s.type[0]], s.pros && ["จังหวัดที่ไป", `${s.pros} จังหวัด`],
    s.rv.length && ["ใครใจดีกว่า", s.mF === s.mN ? "พอๆ กัน" : `${PEOPLE[s.mF > s.mN ? "feem" : "new"]} (${f1(Math.max(s.mF, s.mN))} ดาว)`],
    s.priced && ["ค่ากินประมาณ", fmtB(s.spend)]].filter(Boolean).slice(0, 7);
  rr(c, 70, 720, 940, 120 + rows.length * 120, 44); c.fillStyle = "#fff"; c.fill();
  rows.forEach(([k, v], i) => {
    const y = 820 + i * 120;
    c.fillStyle = "#80636f"; c.font = `400 36px ${FB}`; c.textAlign = "left"; c.fillText(k, 130, y);
    c.fillStyle = "#2a1720"; c.font = `700 44px ${FD}`; c.textAlign = "right"; c.fillText(wrapLines(c, v, 520, 1)[0] || "", 950, y);
    if (i < rows.length - 1) { c.fillStyle = "#efe2e7"; c.fillRect(130, y + 44, 820, 2); }
  });
  c.textAlign = "left"; c.fillStyle = "#fff"; c.font = `600 36px ${FD}`; c.fillText("ร้านที่เราไป", 90, 1820);
  load(btn, false);
  shareCanvas(cv, `our-food-${Y}.png`);
}
async function shareCard(it, btn) {
  load(btn, true, "กำลังสร้างรูป");
  await fontsReady();
  const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1350; const c = cv.getContext("2d");
  c.fillStyle = "#fdebf1"; c.fillRect(0, 0, 1080, 1350);
  rr(c, 60, 60, 960, 1230, 48); c.fillStyle = "#fff"; c.fill();
  c.save(); rr(c, 60, 60, 960, 600, 48); c.rect(60, 400, 960, 260); c.clip();
  const im = it.photos[0] ? await loadImg(pUrl(it.photos[0], 1200)) : null;
  if (im) cover(c, im, 60, 60, 960, 600);
  else { const g2 = c.createLinearGradient(60, 60, 1020, 660); g2.addColorStop(0, "#fff1f5"); g2.addColorStop(1, "#ffd3e1"); c.fillStyle = g2; c.fillRect(60, 60, 960, 600); const ic = await loadImg(foodSrc(foodKey(it))); if (ic) c.drawImage(ic, 380, 200, 320, 320); }
  c.restore();
  if (it.revealed) { rr(c, 100, 100, 210, 84, 42); c.fillStyle = "#fff"; c.fill(); c.fillStyle = "#c02c60"; c.font = `700 46px ${FD}`; c.textAlign = "center"; c.fillText("★ " + f1(avg(it)), 205, 159); }
  c.textAlign = "left"; c.fillStyle = "#2a1720"; c.font = `700 64px ${FD}`;
  const nl = wrapLines(c, it.name, 860, 2); nl.forEach((l, i) => c.fillText(l, 110, 750 + i * 76));
  let y = 750 + (nl.length - 1) * 76 + 60;
  c.fillStyle = "#80636f"; c.font = `400 34px ${FB}`; c.fillText([it.type, it.area, it.price ? PRICE[it.price] : "", thDate(it.date)].filter(Boolean).join("  ·  "), 110, y);
  y += 40;
  for (const k of ["feem", "new"]) {
    y += 78; c.fillStyle = "#2a1720"; c.font = `700 40px ${FD}`; c.fillText(PEOPLE[k], 110, y);
    if (it.revealed && it[k].stars) { drawStars(c, 220, y + 2, it[k].stars, 44); c.font = "600 34px 'IBM Plex Mono', monospace"; c.fillStyle = "#c02c60"; c.fillText(f1(it[k].stars), 500, y); }
    else { c.fillStyle = "#bfa3ae"; c.font = `400 32px ${FB}`; c.fillText(it[k].hidden || it[k].stars ? "ให้ดาวแล้ว รอเปิดพร้อมกัน" : "ยังไม่ให้ดาว", 220, y); }
    if (it.revealed && it[k].review) { c.fillStyle = "#5c4450"; c.font = `400 32px ${FB}`; const ls = wrapLines(c, "“" + it[k].review + "”", 840, 2); ls.forEach((l, i) => c.fillText(l, 130, y + 50 + i * 44)); y += 50 + (ls.length - 1) * 44; }
  }
  c.fillStyle = "#e5457a"; c.font = `700 34px ${FD}`; c.fillText("ร้านที่เราไป · ฟีม × นิว", 110, 1240);
  load(btn, false);
  shareCanvas(cv, `review-${it.id}.png`);
}

/* ---------- แผ่นรายการร้าน ---------- */
const sheetMode = () => matchMedia("(max-width:899px)").matches;
let sheetState = "peek";
const sheetH = s => { const H = $("vMap").clientHeight || innerHeight - $("tabbar").offsetHeight; return s === "peek" ? 74 : s === "half" ? Math.round(H * .5) : H - 70; };
function setSheet(s) {
  sheetState = s; document.body.dataset.sheet = s;
  document.documentElement.style.setProperty("--sht", sheetH(s) + "px");
  document.body.classList.toggle("sheet-full", s === "full");
  if (s === "peek") $("panel").scrollTop = 0;
  setTimeout(() => map && map.invalidateSize(), 340);
}
function sheetFit() { if (sheetMode()) document.documentElement.style.setProperty("--sht", sheetH(sheetState) + "px"); }
addEventListener("resize", sheetFit);
{
  /* ลากได้ทั้งแผ่น: ยังไม่เต็มจอ = นิ้วเลื่อนแผ่น, เต็มจอ = เลื่อนรายการ, ดึงลงจากบนสุด = ย่อแผ่น */
  const sh = $("sheet"), pn = $("panel"), root = document.documentElement.style;
  let g = null, raf = 0, eatClick = 0;
  const begin = (x, y, t) => { g = {x, y, h0: sh.getBoundingClientRect().height, inPanel: pn.contains(t), mode: null, pts: [[performance.now(), y]], h: 0}; };
  /* คืนค่า true เมื่อแผ่นรับการลากนี้ไป */
  const move = (x, y) => {
    if (!g || g.mode === "native") return false;
    if (!g.mode) {
      const dx = x - g.x, dy = y - g.y;
      if (Math.hypot(dx, dy) < 4) return false;
      if (Math.abs(dx) > Math.abs(dy) || (g.inPanel && sheetState === "full" && (dy < 0 || pn.scrollTop > 0))) { g.mode = "native"; return false; }
      g.mode = "sheet"; g.y = y;
      sh.classList.add("drag"); document.body.classList.add("sheet-drag");
    }
    const now = performance.now();
    g.pts.push([now, y]); while (g.pts.length > 2 && now - g.pts[0][0] > 90) g.pts.shift();
    const max = sheetH("full"), want = g.h0 - (y - g.y);
    g.h = Math.max(74, Math.min(max, want)); g.over = Math.max(0, want - max);
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0; if (!g || g.mode !== "sheet") return;
      root.setProperty("--sht", g.h + "px");
      if (g.inPanel) pn.scrollTop = g.over;
      document.body.classList.toggle("sheet-full", g.h > (sheetH("half") + max) / 2);
    });
    return true;
  };
  const end = () => {
    const q = g; g = null; if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (!q || q.mode !== "sheet") return;
    sh.classList.remove("drag"); document.body.classList.remove("sheet-drag"); eatClick = performance.now();
    const [t0, p0] = q.pts[0], p1 = q.pts[q.pts.length - 1][1], still = performance.now() - q.pts[q.pts.length - 1][0] > 90;
    const v = still ? 0 : (p0 - p1) / Math.max(8, performance.now() - t0), aim = q.h + v * 220;
    const S = ["peek", "half", "full"];
    let to = [...S].sort((m, n) => Math.abs(sheetH(m) - aim) - Math.abs(sheetH(n) - aim))[0];
    if (v > .25 && sheetH(to) < q.h) to = S.find(k => sheetH(k) >= q.h) || "full";
    if (v < -.25 && sheetH(to) > q.h) to = [...S].reverse().find(k => sheetH(k) <= q.h) || "peek";
    setSheet(to);
  };
  sh.addEventListener("touchstart", e => { if (!sheetMode()) return; if (e.touches.length > 1) { end(); return; } const t = e.touches[0]; begin(t.clientX, t.clientY, e.target); }, {passive: true});
  sh.addEventListener("touchmove", e => { const t = e.touches[0]; if (move(t.clientX, t.clientY) && e.cancelable) e.preventDefault(); }, {passive: false});
  sh.addEventListener("touchend", end); sh.addEventListener("touchcancel", end);
  sh.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && e.button === 0 && sheetMode() && !pn.contains(e.target)) begin(e.clientX, e.clientY, e.target); });
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") move(e.clientX, e.clientY); });
  addEventListener("pointerup", e => { if (e.pointerType === "mouse") end(); });
  sh.addEventListener("click", e => { if (performance.now() - eatClick < 80) { e.stopPropagation(); e.preventDefault(); } }, true);
  $("shead").addEventListener("click", e => { if (!sheetMode() || e.target.closest(".tabs button")) return; setSheet(sheetState === "peek" ? "half" : "peek"); });
}
$("sheetClose").onclick = () => { document.body.classList.remove("panel-on"); setTimeout(() => map && map.invalidateSize(), 320); };
$("listBtn").onclick = () => { document.body.classList.add("panel-on"); setTimeout(() => map && map.invalidateSize(), 320); };
document.body.classList.add("panel-on");
setSheet("peek");
$("panel").addEventListener("focusin", () => { if (sheetMode() && sheetState === "peek" && document.activeElement.matches(":focus-visible")) setSheet("half"); });
$("locBtn").onclick = () => {
  if (!navigator.geolocation || !map) { toast("เครื่องนี้หาตำแหน่งไม่ได้"); return; }
  toast("กำลังหาตำแหน่ง...", true);
  navigator.geolocation.getCurrentPosition(p => {
    myPos = [p.coords.latitude, p.coords.longitude];
    if (meMark) meMark.remove();
    meMark = L.marker(myPos, {icon: L.divIcon({className: "", html: '<div class="me-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9]}), interactive: false}).addTo(map);
    map.flyTo(myPos, 15, {duration: calm ? 0 : 1}); $("toast").hidden = true;
  }, e => toast(e.code === 1 ? "ยังไม่ได้อนุญาตให้ใช้ตำแหน่ง" : "หาตำแหน่งไม่สำเร็จ"), {enableHighAccuracy: true, timeout: 12000, maximumAge: 60000});
};

/* ---------- เหตุการณ์ ---------- */
const addNew = () => openEdit(null);
$("fab").onclick = addNew;
$("kinds").onclick = e => { const b = e.target.closest("button"); if (!b || b.dataset.v === kind) return; stopTour(); kind = b.dataset.v; type = ""; select(null); fitted = false; render(); };
document.querySelector(".tabs").onclick = e => { const b = e.target.closest("button"); if (b) { stopTour(); tab = b.dataset.tab; type = ""; select(null); fitted = false; render(); } };
$("q").oninput = e => { q = e.target.value; render(); };
$("sort").onchange = e => { sort = e.target.value; render(); };
$("chips").onclick = e => { const b = e.target.closest("button"); if (b) { type = b.dataset.t; render(); fit(); } };
$("list").onclick = e => {
  const c = e.target.closest(".card");
  if (c) { const it = items.find(x => x.id === c.dataset.id); if (!it) return; detail(it.id); }
  else if (e.target.closest("[data-add]")) addNew(); else if (e.target.closest("[data-login]")) openLogin();
};
$("facts").onclick = e => { const f = e.target.closest(".fact"); if (!f) return; if (f.dataset.area) { q = f.dataset.area; $("q").value = q; render(); fit(); } else detail(f.dataset.id); };
$("otd").onclick = e => { const b = e.target.closest("[data-id]"); if (b) detail(b.dataset.id); };
for (const el of [$("list"), $("facts"), $("cPicked")]) el.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset.id) { e.preventDefault(); detail(e.target.dataset.id); } });
$("peek").onclick = e => { if (e.target.closest("[data-close-peek]")) { e.stopPropagation(); select(null); return; } detail($("peek").dataset.id); };
$("peek").onkeydown = e => { if (e.key === "Enter") detail($("peek").dataset.id); };
$("spinBtn").onclick = spin;
$("slotAgain").onclick = spin;
$("slotGo").onclick = () => { $("spinDlg").close(); if (slotPick) { showOnMap(slotPick.id); detail(slotPick.id); } };
$("tourBtn").onclick = () => tourT ? stopTour() : startTour();
$("tourStop").onclick = stopTour;
$("fitBtn").onclick = () => { select(null); fit(); };
document.querySelectorAll("dialog").forEach(d => {
  d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  d.addEventListener("close", () => { if (d.id === "dlg") openId = null; if (d.id === "spinDlg") clearTimeout(slotT); if (d.id === "medDlg") { mTurn++; if (m3) m3.stop(); $("medBox").innerHTML = ""; } });
});
document.addEventListener("error", e => { const t = e.target; if (t.tagName === "IMG" && t.dataset.fb) { const id = t.dataset.fb; t.dataset.fb = ""; t.src = `https://drive.google.com/thumbnail?id=${id}&sz=w${t.dataset.w}`; } }, true);
const ro = new ResizeObserver(() => { if (map) map.invalidateSize(); });
ro.observe($("vMap"));

/* ---------- เริ่ม ---------- */
async function start() {
  initMap();
  go((location.hash || "#map").slice(1), false);
  let got = false;
  loadGeo().then(() => { if (got) render(); });
  try { items = await publicList(); got = true; }
  catch (e) {
    $("list").innerHTML = `<div class="empty"><h2>โหลดร้านไม่ได้</h2><p>ตรวจอินเทอร์เน็ตแล้วลองใหม่</p><button class="btn ghost" onclick="location.reload()">โหลดใหม่</button></div>`;
    return;
  }
  render();
  if (pin) { try { const r = await api("login"); me = r.who; if (r.items) items = r.items; } catch (e) { if (e.message === "pin") logout(); } }
  loaded = true; render();
}
start();
}
