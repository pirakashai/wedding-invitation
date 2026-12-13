/**
 * Families (IP-UI-07). A family groups existing guests; it never changes a guest row.
 * Tabs: "Families" (one row per family) and "FamilyMembers" (one row per member).
 * Both tabs are created on first use. Deleting both tabs turns the feature off again.
 * IP-UI-08: a row is either a family (type "family", the default for old rows) or a
 * social group (type "social": no head, no card, no family reply). origin and srcOrder
 * record where a migrated group came from, so the migration can be run again safely.
 */
const FAM_COLS = ['id','name','head','side','group','order','notes','cardAt','cardBy','review','reply','updatedAt','type','origin','srcOrder','parentId','unnamed','unnamedR'];
const FAMM_COLS = ['familyId','code','rel','personal','cw','cr','order'];

function families_(a, req) {
  if (a === 'families') return { ok: true, families: readFamilies_(), groups: 1 };  // groups: this server has social groups and empty parents (IP-UI-08)
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    if (a === 'familySave') return { ok: true, family: saveFamily_(req.family || {}) };
    if (a === 'familyDelete') { deleteFamily_(String(req.id || '')); return { ok: true }; }
    if (a === 'familyOrder') { orderFamilies_(req.ids || []); return { ok: true }; }
    throw new Error('Unknown action');
  } finally { lock.releaseLock(); }
}

function famSheet_(name, cols, forWrite) {
  let sh = sheet_(name);
  if (!sh) { sh = SS_.insertSheet(name); sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold'); sh.setFrozenRows(1); sh.getRange('A:Z').setNumberFormat('@'); return sh; }
  if (!forWrite) return sh;
  // Older tabs have fewer columns: add the missing headers at the end, keep every existing cell.
  if (sh.getMaxColumns() < cols.length) sh.insertColumnsAfter(sh.getMaxColumns(), cols.length - sh.getMaxColumns());
  const head = sh.getRange(1, 1, 1, cols.length).getValues()[0];
  if (cols.some((c, i) => String(head[i]) !== c)) {
    if (head.some((h, i) => h !== '' && String(h) !== cols[i])) throw new Error(name + ' tab columns are not in the expected order.');
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
  }
  return sh;
}
function famRows_(name, cols) {
  const sh = famSheet_(name, cols);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const w = Math.min(cols.length, sh.getMaxColumns());
  return sh.getRange(2, 1, n, w).getValues().map(r => { const o = {}; cols.forEach((c, i) => o[c] = i < w ? r[i] : ''); return o; });
}
function famWrite_(name, cols, objs) {
  const sh = famSheet_(name, cols, true);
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
      type: String(f.type) === 'social' ? 'social' : 'family', origin: String(f.origin || ''), srcOrder: Number(f.srcOrder) || 0, parentId: String(f.parentId || ''), unnamed: Number(f.unnamed) || 0, unnamedR: Number(f.unnamedR) || 0,
      members: mems.filter(m => String(m.familyId) === String(f.id)).sort((a, b) => Number(a.order) - Number(b.order))
        .map(m => ({ code: String(m.code), rel: String(m.rel), personal: String(m.personal || 'optional'), cw: String(m.cw) !== 'false', cr: String(m.cr) !== 'false' }))
    };
  }).sort((a, b) => a.order - b.order);
}

function writeAll_(fams) {
  const now = new Date().toISOString();
  famWrite_('Families', FAM_COLS, fams.map(f => ({ id: f.id, name: f.name, head: f.head, side: f.side, group: f.group, order: f.order, notes: f.notes, cardAt: f.cardAt, cardBy: f.cardBy, review: f.review, reply: JSON.stringify(f.reply || {}), updatedAt: f.updatedAt || now, type: f.type === 'social' ? 'social' : 'family', origin: f.origin || '', srcOrder: f.srcOrder || '', parentId: f.parentId || '', unnamed: f.unnamed || '', unnamedR: f.unnamedR || '' })));
  const rows = [];
  fams.forEach(f => (f.members || []).forEach((m, i) => rows.push({ familyId: f.id, code: m.code, rel: m.rel, personal: m.personal, cw: m.cw !== false, cr: m.cr !== false, order: i + 1 })));
  famWrite_('FamilyMembers', FAMM_COLS, rows);
}

function saveFamily_(p) {
  const name = String(p.name || '').trim();
  const soc = p.type === 'social';
  if (!name) throw new Error(soc ? 'Give the group a name.' : 'Give the family a name.');
  const known = {}, sideOf = {}, nameOf = {}; readGuests_().forEach(g => { known[g.code] = true; sideOf[g.code] = String(g.side || ''); nameOf[g.code] = String(g.name || ''); });
  const members = (p.members || []).filter(m => m && known[String(m.code)]).map(m => ({ code: String(m.code), rel: String(m.rel || ''), personal: ['required','optional','not'].indexOf(m.personal) >= 0 ? m.personal : 'optional', cw: m.cw !== false, cr: m.cr !== false }));
  // A family or group may exist before it has members (IP-UI-08).
  const fams = readFamilies_();
  let id = String(p.id || '');
  if (!id) id = 'F-' + String(fams.reduce((mx, f) => Math.max(mx, Number(String(f.id).slice(2)) || 0), 0) + 1).padStart(3, '0');
  const codes = members.map(m => m.code);
  // IP-BACKLOG-UI-01 side rule: Pirakash groups take Pirakash or Shared guests, Shageepana groups take
  // Shageepana or Shared guests, Shared groups take anyone. Checked for members new to this group only,
  // so an older group is never blocked from saving.
  const side = String(p.side || '');
  const before = ((fams.find(x => x.id === id) || {}).members || []).map(m => m.code);
  const okSide = gs => !side || side === 'Shared' || gs === side || gs === 'Shared';
  const bad = codes.filter(c => before.indexOf(c) < 0 && !okSide(sideOf[c]));
  if (bad.length) throw new Error(bad.map(c => nameOf[c]).join(', ') + (bad.length === 1 ? ' is' : ' are') + ' on ' + sideOf[bad[0]] + "'s side, so cannot join a " + side + ' group. Use a Shared group, or change the guest\'s side first.');
  // A guest can be in one family or group only: take moved members out of any other one.
  fams.forEach(f => { if (f.id !== id) f.members = f.members.filter(m => codes.indexOf(m.code) < 0); });
  const old = fams.find(x => x.id === id) || {};
  // IP-BACKLOG-UI-02: optional parent (one level of subgroup, same type, never itself or a child) and unnamed head count.
  let parentId = String(p.parentId === undefined ? (old.parentId || '') : p.parentId || '');
  const par = fams.find(x => x.id === parentId);
  if (parentId && (!par || parentId === id || par.parentId || par.type !== (soc ? 'social' : 'family') || fams.some(x => x.parentId === id))) parentId = '';
  const unnamed = Math.max(0, Math.min(500, Math.floor(Number(p.unnamed === undefined ? old.unnamed : p.unnamed) || 0)));
  const unnamedR = Math.max(0, Math.min(500, Math.floor(Number(p.unnamedR === undefined ? old.unnamedR : p.unnamedR) || 0)));
  const f = { id: id, parentId: parentId, unnamed: unnamed, unnamedR: unnamedR, type: soc ? 'social' : 'family', origin: String(p.origin || old.origin || ''), srcOrder: Number(p.srcOrder || old.srcOrder) || 0,
    name: name, head: soc ? '' : codes.indexOf(String(p.head)) >= 0 ? String(p.head) : codes[0], side: String(p.side || ''), group: String(p.group || ''),
    order: Number(p.order) || fams.length + 1, notes: String(p.notes || ''), cardAt: soc ? '' : String(p.cardAt || ''), cardBy: soc ? '' : String(p.cardBy || ''),
    review: ['confirmed','probable','review'].indexOf(p.review) >= 0 ? p.review : 'confirmed', reply: soc ? {} : p.reply || {}, members: members, updatedAt: new Date().toISOString() };
  const i = fams.findIndex(x => x.id === id);
  if (i >= 0) fams[i] = f; else fams.push(f);
  writeAll_(fams);
  return readFamilies_().find(x => x.id === id);
}

function deleteFamily_(id) { writeAll_(readFamilies_().filter(f => f.id !== id).map(f => { if (f.parentId === id) f.parentId = ''; return f; })); }

function orderFamilies_(ids) {
  const fams = readFamilies_();
  fams.forEach(f => { const i = ids.indexOf(f.id); if (i >= 0) f.order = i + 1; });
  writeAll_(fams.sort((a, b) => a.order - b.order));
}
