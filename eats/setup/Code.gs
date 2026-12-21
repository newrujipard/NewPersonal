/**
 * เว็บรวมร้านของฟีมกับนิว — ฝั่งเก็บข้อมูล (Google Apps Script)
 * โปรเจกต์ Apps Script แบบแยก: ตอนรัน setup ครั้งแรกจะสร้าง Google Sheet เก็บข้อมูลให้เอง
 */

// รหัสของฟีมและนิวไม่ได้อยู่ในไฟล์นี้: แต่ละคนตั้งเองในหน้าเว็บตอนเข้าสู่ระบบครั้งแรก
// ระบบเก็บไว้เป็นค่าแฮชใน Script Properties (ไม่มีใครอ่านรหัสจริงได้)
// ลืมรหัส: ลบ property ชื่อ PIN_feem หรือ PIN_new ใน การตั้งค่าโปรเจกต์ แล้วตั้งใหม่ในหน้าเว็บ
const PEOPLE = ['feem', 'new'];

const SHEET = 'ร้าน';
const FOLDER_NAME = 'รูปร้านอาหาร (เว็บรวมร้าน)';
const HEAD = ['id', 'ชื่อร้าน', 'ย่าน', 'ประเภท', 'วันที่ไป', 'ลิงก์แผนที่',
              'ดาวฟีม', 'รีวิวฟีม', 'ดาวนิว', 'รีวิวนิว', 'รูป', 'แก้ไขล่าสุด',
              'สถานะ', 'ราคา', 'เมนูเด็ด', 'lat', 'lng', 'ที่อยู่', 'ฟีมทาย', 'นิวทาย'];
const C = { id: 0, name: 1, area: 2, type: 3, date: 4, map: 5,
            feemStars: 6, feemReview: 7, newStars: 8, newReview: 9, photos: 10, updated: 11,
            status: 12, price: 13, dish: 14, lat: 15, lng: 16, addr: 17,
            gFeem: 18, gNew: 19 };
// ดาวแบบปิดตา: ดาวและรีวิวของแต่ละคนจะถูกซ่อน จนกว่าทั้งสองคนให้ดาวร้านนั้นครบ
// ฟีมทาย = ฟีมทายว่านิวให้กี่ดาว, นิวทาย = นิวทายว่าฟีมให้กี่ดาว (ทายได้จนกว่าจะเปิดดาว)

/** กด Run ฟังก์ชันนี้ 1 ครั้งตอนติดตั้ง เพื่อสร้างชีต โฟลเดอร์รูป และขอสิทธิ์ */
function setup() {
  const sh = sheet_();
  folder_();
  Logger.log('ชีตข้อมูล: ' + sh.getParent().getUrl());
}

function doGet() {
  try {
    const p = PropertiesService.getScriptProperties();
    const pinSet = {};
    PEOPLE.forEach(function (k) { pinSet[k] = !!p.getProperty('PIN_' + k); });
    return json_({ ok: true, items: list_(null), pinSet: pinSet });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const b = JSON.parse(e.postData.contents);
    const a = auth_(b.who, b.pin);
    if (!a.who) return json_({ ok: false, error: a.error });
    const who = a.who;
    if (b.action === 'login') return json_({ ok: true, who: who, created: !!a.created, items: list_(who) });

    if (b.action === 'resolve') return json_({ ok: true, places: resolve_(b.q) });

    lock.waitLock(20000);
    const sh = sheet_();

    if (b.action === 'save') {
      const it = b.item || {};
      const name = clean_(it.name, 100);
      if (!name) return json_({ ok: false, error: 'noname' });
      const vals = [name, clean_(it.area, 60), clean_(it.type, 40),
                    /^\d{4}-\d{2}-\d{2}$/.test(it.date) ? it.date : '',
                    /^https:\/\//.test(it.map || '') ? clean_(it.map, 500) : ''];
      let row = it.id ? find_(sh, it.id) : 0;
      if (it.id && !row) return json_({ ok: false, error: 'notfound' });
      if (!row) {
        row = sh.getLastRow() + 1;
        sh.getRange(row, 1).setValue(Utilities.getUuid().slice(0, 8));
      }
      sh.getRange(row, C.name + 1, 1, 5).setValues([vals]);
      const price = Math.max(0, Math.min(4, Math.round(Number(it.price) || 0)));
      sh.getRange(row, C.status + 1, 1, 3).setValues([[it.status === 'wish' ? 'wish' : 'been',
        price ? String(price) : '', clean_(it.dish, 200)]]);
      const lat = Number(it.lat), lng = Number(it.lng);
      const okGeo = it.lat !== '' && it.lat != null && isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
      if (okGeo || it.clearGeo) {
        sh.getRange(row, C.lat + 1, 1, 3).setValues([okGeo
          ? [String(Math.round(lat * 1e6) / 1e6), String(Math.round(lng * 1e6) / 1e6), clean_(it.addr, 300)]
          : ['', '', '']]);
      }
      touch_(sh, row);
    }

    else if (b.action === 'rate') {
      const row = find_(sh, b.id);
      if (!row) return json_({ ok: false, error: 'notfound' });
      let s = Math.round(Number(b.stars) * 2) / 2;
      if (!(s >= 0 && s <= 5)) s = 0;
      const was = sh.getRange(row, 1, 1, HEAD.length).getValues()[0];
      const wasBoth = Number(was[C.feemStars]) > 0 && Number(was[C.newStars]) > 0;
      let g = Math.round(Number(b.guess) * 2) / 2;
      if (!wasBoth && b.guess != null && g >= 0.5 && g <= 5) {
        sh.getRange(row, (who === 'feem' ? C.gFeem : C.gNew) + 1).setValue(String(g));
      }
      const col = (who === 'feem' ? C.feemStars : C.newStars) + 1;
      sh.getRange(row, col, 1, 2).setValues([[s ? String(s) : '', clean_(b.review, 2000)]]);
      touch_(sh, row);
    }

    else if (b.action === 'photo') {
      const row = find_(sh, b.id);
      if (!row) return json_({ ok: false, error: 'notfound' });
      const cell = sh.getRange(row, C.photos + 1);
      const ids = String(cell.getValue()).split(',').filter(String);
      if (ids.length >= 30) return json_({ ok: false, error: 'toomany' });
      const blob = Utilities.newBlob(Utilities.base64Decode(b.data), 'image/jpeg',
                                     b.id + '-' + Date.now() + '.jpg');
      const file = folder_().createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      ids.push(file.getId());
      cell.setValue(ids.join(','));
      touch_(sh, row);
    }

    else if (b.action === 'delPhoto') {
      const row = find_(sh, b.id);
      if (!row) return json_({ ok: false, error: 'notfound' });
      const cell = sh.getRange(row, C.photos + 1);
      const ids = String(cell.getValue()).split(',').filter(String);
      const i = ids.indexOf(String(b.photo));
      if (i > -1) {
        ids.splice(i, 1);
        cell.setValue(ids.join(','));
        trash_(b.photo);
        touch_(sh, row);
      }
    }

    else if (b.action === 'delete') {
      const row = find_(sh, b.id);
      if (!row) return json_({ ok: false, error: 'notfound' });
      String(sh.getRange(row, C.photos + 1).getValue()).split(',').filter(String).forEach(trash_);
      sh.deleteRow(row);
    }

    else return json_({ ok: false, error: 'badaction' });

    SpreadsheetApp.flush();
    return json_({ ok: true, who: who, items: list_(who) });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

// ดาว รีวิว และคำทายที่คนดูคนนี้มีสิทธิ์เห็น
function rated_(r, viewer) {
  const fs = Number(r[C.feemStars]) || 0, ns = Number(r[C.newStars]) || 0;
  const both = fs > 0 && ns > 0;
  const one = function (k, st, rv) {
    const show = both || k === viewer;
    return { stars: show ? st : 0, review: show ? String(rv) : '', rated: st > 0, hidden: !show && st > 0 };
  };
  const gf = Number(r[C.gFeem]) || 0, gn = Number(r[C.gNew]) || 0;
  return {
    feem: one('feem', fs, r[C.feemReview]),
    new: one('new', ns, r[C.newReview]),
    revealed: both,
    guess: { feem: both || viewer === 'feem' ? gf : 0, new: both || viewer === 'new' ? gn : 0 }
  };
}

/* ---------- หาร้านจาก Google Maps ---------- */

// รับลิงก์ Google Maps (ลิงก์แชร์แบบสั้นก็ได้) หรือชื่อร้าน แล้วคืนรายการสถานที่ให้เลือก
function resolve_(q) {
  q = String(q || '').trim().slice(0, 500);
  if (!q) return [];
  const link = (q.match(/https?:\/\/[^\s]+/) || [])[0];
  if (link) {
    if (!/^https:\/\/((maps\.app\.goo\.gl|goo\.gl)\/|(www\.|maps\.)?google\.[a-z.]+\/maps)/.test(link)) return [];
    const full = expand_(link);
    const dec = decodeURIComponent(full.replace(/\+/g, ' '));
    let name = ((dec.match(/\/maps\/place\/([^\/@?]+)/) || [])[1] || '').trim();
    if (!name) name = ((dec.match(/[?&](?:q|query)=([^&]+)/) || [])[1] || '').trim();
    const c = dec.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || dec.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||
              dec.match(/[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
    if (c) {
      const lat = Number(c[1]), lng = Number(c[2]);
      const rev = geo_().reverseGeocode(lat, lng);
      const top = rev.results && rev.results[0];
      if (/^-?\d+\.\d+,/.test(name)) name = '';
      return [place_(name || (top ? top.formatted_address.split(' ')[0] : 'ร้านที่ปักหมุด'), lat, lng, top, link)];
    }
    if (name) return search_(name, link).slice(0, 1);
    return [];
  }
  return search_(q, '');
}

function search_(name, link) {
  const res = geo_().geocode(name);
  return (res.results || []).slice(0, 5).map(function (g) {
    const loc = g.geometry.location;
    return place_(name, loc.lat, loc.lng, g, link ||
      'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name) +
      (g.place_id ? '&query_place_id=' + g.place_id : ''));
  });
}

function place_(name, lat, lng, g, map) {
  const comps = (g && g.address_components) || [];
  const pick = function (t) { for (const c of comps) if (c.types.indexOf(t) > -1) return c.long_name; return ''; };
  const area = pick('sublocality_level_1') || pick('locality') || pick('administrative_area_level_2') || pick('administrative_area_level_1');
  return {
    name: String(name).slice(0, 100),
    lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6,
    address: g ? g.formatted_address : '',
    area: area.replace(/^เขต\s*/, '').replace(/^อำเภอ\s*/, ''),
    map: map || ('https://www.google.com/maps/search/?api=1&query=' + lat + ',' + lng)
  };
}

function geo_() { return Maps.newGeocoder().setRegion('th').setLanguage('th'); }

function expand_(url) {
  let u = url;
  for (let i = 0; i < 6; i++) {
    if (/\/maps\/place\/|[?&](q|query|ll)=/.test(u) && !/goo\.gl/.test(u)) break;
    const r = UrlFetchApp.fetch(u, { followRedirects: false, muteHttpExceptions: true });
    const h = r.getHeaders();
    const loc = h.Location || h.location;
    if (!loc) break;
    u = /^https?:/.test(loc) ? loc : 'https://www.google.com' + loc;
  }
  return u;
}

/** ใช้ทดสอบในหน้า Apps Script: กด Run แล้วดูผลใน Execution log */
function testResolve() {
  Logger.log(JSON.stringify(resolve_('Sushi Masato Bangkok')));
  Logger.log(JSON.stringify(resolve_('https://www.google.com/maps/place/Jay+Fai/@13.752,100.504,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d13.7523!4d100.5045')));
}

/* ---------- ตัวช่วย ---------- */

// เช็กรหัส ถ้าคนนั้นยังไม่เคยตั้งรหัส จะตั้งให้ตอนนี้
// ใส่ผิดเกิน 8 ครั้ง ล็อก 10 นาที (กันคนไล่เดารหัส)
function auth_(who, pin) {
  who = String(who || '');
  pin = String(pin || '');
  if (PEOPLE.indexOf(who) < 0) return { error: 'pin' };
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('fails') || 0);
  if (fails >= 8) return { error: 'locked' };
  const p = PropertiesService.getScriptProperties();
  let salt = p.getProperty('SALT');
  if (!salt) { salt = Utilities.getUuid(); p.setProperty('SALT', salt); }
  const h = hash_(salt + who + pin);
  const saved = p.getProperty('PIN_' + who);
  if (!saved) {
    if (!/^\d{4,12}$/.test(pin)) return { error: 'pinshort' };
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (p.getProperty('PIN_' + who)) return { error: 'pin' };
      p.setProperty('PIN_' + who, h);
    } finally { lock.releaseLock(); }
    return { who: who, created: true };
  }
  if (saved === h) return { who: who };
  cache.put('fails', String(fails + 1), 600);
  return { error: 'pin' };
}

function hash_(s) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8));
}

function sheet_() {
  const props = PropertiesService.getScriptProperties();
  let ss = null;
  const sid = props.getProperty('SHEET_ID');
  if (sid) { try { ss = SpreadsheetApp.openById(sid); } catch (x) {} }
  if (!ss) {
    ss = SpreadsheetApp.create('ร้านที่เราไป (ข้อมูลเว็บ)');
    props.setProperty('SHEET_ID', ss.getId());
  }
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    const first = ss.getSheets()[0];
    sh = ss.insertSheet(SHEET);
    if (first && first.getLastRow() === 0) ss.deleteSheet(first);
    sh.getRange(1, 1, sh.getMaxRows(), HEAD.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#ffe4ec');
    sh.setFrozenRows(1);
  }
  if (sh.getLastColumn() < HEAD.length) {
    sh.getRange(1, 1, sh.getMaxRows(), HEAD.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#ffe4ec');
  }
  return sh;
}

function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) {} }
  const f = DriveApp.createFolder(FOLDER_NAME);
  props.setProperty('FOLDER', f.getId());
  return f;
}

function list_(viewer) {
  const sh = sheet_();
  const v = sh.getDataRange().getValues();
  const tz = Session.getScriptTimeZone();
  const out = [];
  for (let i = 1; i < v.length; i++) {
    const r = v[i];
    if (!String(r[C.name]).trim()) continue;
    if (!r[C.id]) { // แถวที่พิมพ์เพิ่มเองในชีต ให้ id อัตโนมัติ
      r[C.id] = Utilities.getUuid().slice(0, 8);
      sh.getRange(i + 1, 1).setValue(r[C.id]);
    }
    const d = r[C.date];
    out.push({
      id: String(r[C.id]),
      name: String(r[C.name]), area: String(r[C.area]), type: String(r[C.type]),
      date: d instanceof Date ? Utilities.formatDate(d, tz, 'yyyy-MM-dd') : String(d),
      map: String(r[C.map]),
      ...rated_(r, viewer),
      photos: String(r[C.photos]).split(',').filter(String),
      status: r[C.status] === 'wish' ? 'wish' : 'been',
      price: Number(r[C.price]) || 0,
      dish: String(r[C.dish] == null ? '' : r[C.dish]),
      lat: r[C.lat] === '' || r[C.lat] == null ? null : Number(r[C.lat]),
      lng: r[C.lng] === '' || r[C.lng] == null ? null : Number(r[C.lng]),
      address: String(r[C.addr] == null ? '' : r[C.addr])
    });
  }
  return out;
}

function find_(sh, id) {
  const ids = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues();
  for (let i = 1; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 1;
  return 0;
}

function touch_(sh, row) {
  sh.getRange(row, C.updated + 1).setValue(
    Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'));
}

function trash_(fileId) {
  try { DriveApp.getFileById(String(fileId)).setTrashed(true); } catch (x) {}
}

function clean_(s, max) {
  return String(s == null ? '' : s).replace(/^[=+@]+/, '').trim().slice(0, max);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
