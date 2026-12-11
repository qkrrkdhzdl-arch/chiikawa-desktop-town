/* 치이카와 도트마을 — game state & progression */
window.CT = window.CT || {};
(function (CT) {
  'use strict';
  var KEY = 'chiikawa-town-v1';

  CT.defaultState = function () {
    var s = {
      leaves: 0, cleaned: 0, bytes: 0, bestRun: 0, trashPurged: 0,
      byCat: { doc: 0, music: 0, video: 0, image: 0, other: 0 },
      found: [], achievements: [], nightCleaned: false,
      firstRun: true, sound: true, runs: 0, lastClean: null
    };
    return s;
  };

  CT.loadState = function () {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return CT.defaultState();
      var s = JSON.parse(raw);
      var d = CT.defaultState();
      for (var k in d) if (!(k in s)) s[k] = d[k];
      for (var c in d.byCat) if (!(c in s.byCat)) s.byCat[c] = 0;
      if (!Array.isArray(s.found)) s.found = [];
      if (!Array.isArray(s.achievements)) s.achievements = [];
      return s;
    } catch (e) { return CT.defaultState(); }
  };

  CT.saveState = function (s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { }
  };

  CT.resetState = function () {
    try { localStorage.removeItem(KEY); } catch (e) { }
  };

  CT.dexProgress = function (s, cat) {
    var total = 0, got = 0;
    CT.DISCOVERIES.forEach(function (d) {
      if (d.cat !== cat) return;
      total++;
      if (s.found.indexOf(d.id) >= 0) got++;
    });
    return { got: got, total: total };
  };

  /* how many cleanings of this category are counted for unlocking */
  CT.progressOf = function (s, cat) {
    if (cat === 'other') return s.cleaned;
    return s.byCat[cat] || 0;
  };

  /* apply a cleanup run.
     opts: { counts: {doc:n,...}, bytes:n, folders:[..], mode:'real'|'demo' } */
  CT.applyClean = function (s, opts) {
    var before = {
      cleaned: s.cleaned, stage: CT.stageOf(s), buildings: CT.buildingCount(s),
      found: s.found.slice(), ach: s.achievements.slice(), leaves: s.leaves
    };
    var total = 0;
    for (var k in opts.counts) total += opts.counts[k] || 0;
    if (total <= 0) return null;

    s.cleaned += total;
    s.bytes += opts.bytes || 0;
    s.runs = (s.runs || 0) + 1;
    s.leaves += total;
    s.bestRun = Math.max(s.bestRun || 0, total);
    s.lastClean = new Date().toISOString();
    for (var c in opts.counts) s.byCat[c] = (s.byCat[c] || 0) + (opts.counts[c] || 0);

    var hour = new Date().getHours();
    if (hour >= 0 && hour < 6) s.nightCleaned = true;

    // discoveries
    var newFound = [];
    CT.DISCOVERIES.forEach(function (d) {
      if (s.found.indexOf(d.id) >= 0) return;
      if (CT.progressOf(s, d.cat) >= d.need) { s.found.push(d.id); newFound.push(d); }
    });

    // achievements
    var newAch = [];
    CT.ACHIEVEMENTS.forEach(function (a) {
      if (s.achievements.indexOf(a.id) >= 0) return;
      if (a.test(s)) { s.achievements.push(a.id); newAch.push(a); }
    });

    CT.saveState(s);

    var newBuildings = CT.BUILDINGS.filter(function (b) {
      return s.cleaned >= b.need && before.cleaned < b.need;
    });
    var after = CT.stageOf(s);

    return {
      total: total, bytes: opts.bytes || 0, newFound: newFound, newAch: newAch,
      newBuildings: newBuildings, stageBefore: before.stage, stageAfter: after,
      leaves: total, state: s
    };
  };

  CT.fmtBytes = function (b) {
    if (!b) return '0 B';
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    if (b < 1024 * 1024 * 1024) return (b / 1048576).toFixed(1) + ' MB';
    return (b / 1073741824).toFixed(2) + ' GB';
  };
})(window.CT);
