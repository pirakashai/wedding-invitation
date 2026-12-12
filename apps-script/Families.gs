/**
 * Families (IP-UI-07). A family groups existing guests; it never changes a guest row.
 * Tabs: "Families" (one row per family) and "FamilyMembers" (one row per member).
 * Both tabs are created on first use. Deleting both tabs turns the feature off again.
 */
const FAM_COLS = ['id','name','head','side','group','order','notes','cardAt','cardBy','review','reply','updatedAt'];
const FAMM_COLS = ['familyId','code','rel','personal','cw','cr','order'];

function families_(a, req) {
  if (a === 'families') return { ok: true, families: readFamilies_() };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    if (a === 'familySave') return { ok: true, family: saveFamily_(req.family || {}) };
    if (a === 'familyDelete') { deleteFamily_(String(req.id || '')); return { ok: true }; }
    if (a === 'familyOrder') { orderFamilies_(req.ids || []); return { ok: true }; }
    throw new Error('Unknown action');
  } finally { lock.releaseLock(); }
}

function famSheet_(name, cols) {
  let sh = sheet_(name);
  if (!sh) { sh = SS_.insertSheet(name); sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold'); sh.setFrozenRows(1); sh.getRange('A:Z').setNumberFormat('@'); }
  return sh;
}
function famRows_(name, cols) {
  const sh = famSheet_(name, cols);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, cols.length).getValues().map(r => { const o = {}; cols.forEach((c, i) => o[c] = r[i]); return o; });
}
function famWrite_(name, cols, objs) {
  const sh = famSheet_(name, cols);
  const n = sh.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 1, n, cols.length).clearContent();
  if (objs.length) sh.getRange(2, 1, objs.length, cols.length).setNumberFormat('@').setValues(objs.map(o => cols.map(c => o[c] === undefined || o[c] === null ? '' : String(o[c]))));
}

function readFamilies_() {
  const fams = famRows_('Families', FAM_COLS).filter(f => f.id);
  const mems = famRows_('FamilyMembers', FAMM_COLS).filter(m => m.familyId && m.code);
  return fams.map(f => {
    let reply = {}; try { reply = JSON.parse(f.reply || '{}'); } catch (e) {}
    return {
      id: String(f.id), name: String(f.name), head: String(f.head), side: String(f.side), group: String(f.group), order: Number(f.order) || 0,
      notes: String(f.notes), cardAt: String(f.cardAt), cardBy: String(f.cardBy), review: String(f.review || 'confirmed'), reply: reply,
      members: mems.filter(m => String(m.familyId) === String(f.id)).sort((a, b) => Number(a.order) - Number(b.order))
        .map(m => ({ code: String(m.code), rel: String(m.rel), personal: String(m.personal || 'optional'), cw: String(m.cw) !== 'false', cr: String(m.cr) !== 'false' }))
    };
  }).sort((a, b) => a.order - b.order);
}

function writeAll_(fams) {
  const now = new Date().toISOString();
  famWrite_('Families', FAM_COLS, fams.map(f => ({ id: f.id, name: f.name, head: f.head, side: f.side, group: f.group, order: f.order, notes: f.notes, cardAt: f.cardAt, cardBy: f.cardBy, review: f.review, reply: JSON.stringify(f.reply || {}), updatedAt: f.updatedAt || now })));
  const rows = [];
  fams.forEach(f => (f.members || []).forEach((m, i) => rows.push({ familyId: f.id, code: m.code, rel: m.rel, personal: m.personal, cw: m.cw !== false, cr: m.cr !== false, order: i + 1 })));
  famWrite_('FamilyMembers', FAMM_COLS, rows);
}

function saveFamily_(p) {
  const name = String(p.name || '').trim();
  if (!name) throw new Error('Give the family a name.');
  const known = {}; readGuests_().forEach(g => known[g.code] = true);
  const members = (p.members || []).filter(m => m && known[String(m.code)]).map(m => ({ code: String(m.code), rel: String(m.rel || ''), personal: ['required','optional','not'].indexOf(m.personal) >= 0 ? m.personal : 'optional', cw: m.cw !== false, cr: m.cr !== false }));
  if (!members.length) throw new Error('Add at least one member.');
  const fams = readFamilies_();
  let id = String(p.id || '');
  if (!id) id = 'F-' + String(fams.reduce((mx, f) => Math.max(mx, Number(String(f.id).slice(2)) || 0), 0) + 1).padStart(3, '0');
  const codes = members.map(m => m.code);
  // A guest can be in one family only: take moved members out of any other family.
  fams.forEach(f => { if (f.id !== id) f.members = f.members.filter(m => codes.indexOf(m.code) < 0); });
  const f = { id: id, name: name, head: codes.indexOf(String(p.head)) >= 0 ? String(p.head) : codes[0], side: String(p.side || ''), group: String(p.group || ''),
    order: Number(p.order) || fams.length + 1, notes: String(p.notes || ''), cardAt: String(p.cardAt || ''), cardBy: String(p.cardBy || ''),
    review: ['confirmed','probable','review'].indexOf(p.review) >= 0 ? p.review : 'confirmed', reply: p.reply || {}, members: members, updatedAt: new Date().toISOString() };
  const i = fams.findIndex(x => x.id === id);
  if (i >= 0) fams[i] = f; else fams.push(f);
  writeAll_(fams.filter(x => x.members.length));
  return readFamilies_().find(x => x.id === id);
}

function deleteFamily_(id) { writeAll_(readFamilies_().filter(f => f.id !== id)); }

function orderFamilies_(ids) {
  const fams = readFamilies_();
  fams.forEach(f => { const i = ids.indexOf(f.id); if (i >= 0) f.order = i + 1; });
  writeAll_(fams.sort((a, b) => a.order - b.order));
}
