/* 치이카와 도트마을 — DOM interface (panels, bubbles, toasts) */
window.CT = window.CT || {};
(function (CT) {
  'use strict';

  var UI = {};
  var el = function (id) { return document.getElementById(id); };
  var state, scene, bridge, mode = 'demo';
  var bubbles = [];
  var cleanSel = { folder: 'downloads', cats: { doc: true, music: true, video: true, image: true, other: true } };
  var scanData = null;
  var dexCat = 'doc';

  /* ---------------- sound ---------------- */
  var actx = null;
  CT.sound = {
    on: true,
    init: function () {
      if (actx) return;
      try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
    },
    tone: function (freq, dur, type, gain) {
      if (!CT.sound.on || !actx) return;
      try {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = type || 'square'; o.frequency.value = freq;
        g.gain.value = gain || 0.03;
        o.connect(g); g.connect(actx.destination);
        var now = actx.currentTime;
        g.gain.setValueAtTime(gain || 0.03, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        o.start(now); o.stop(now + dur + 0.02);
      } catch (e) { }
    },
    blip: function () { CT.sound.tone(660, 0.08, 'square', 0.025); },
    pop: function () { CT.sound.tone(880, 0.06, 'triangle', 0.03); },
    chime: function () {
      CT.sound.tone(784, 0.12, 'triangle', 0.035);
      setTimeout(function () { CT.sound.tone(1046, 0.16, 'triangle', 0.03); }, 90);
      setTimeout(function () { CT.sound.tone(1318, 0.2, 'triangle', 0.025); }, 190);
    },
    sweep: function () { CT.sound.tone(320, 0.14, 'sine', 0.02); }
  };

  /* ---------------- toast ---------------- */
  function toast(text, kind) {
    // 패널이 열려 있으면 결과 목록으로 대신 보여 준다
    if (kind !== 'hint' && document.querySelector('.panel.open')) {
      var r = el('clean-result');
      if (r && kind !== 'hint') return;
    }
    var host = el('toasts');
    var d = document.createElement('div');
    d.className = 'toast ' + (kind || '');
    d.textContent = text;
    host.appendChild(d);
    while (host.children.length > 2) host.removeChild(host.firstChild);
    setTimeout(function () { d.classList.add('out'); }, 2200);
    setTimeout(function () { d.remove(); }, 3000);
  }

  /* ---------------- bubble ---------------- */
  function bubble(v, text) {
    var host = el('bubbles');
    var b = document.createElement('div');
    b.className = 'bubble';
    b.textContent = text;
    b.dataset.vid = v.def.id + ':' + v.x.toFixed(1) + ':' + Date.now();
    host.appendChild(b);
    var item = { node: b, villager: v, life: 2.4, offY: 0 };
    bubbles.push(item);
    if (bubbles.length > 3) {
      var old = bubbles.shift();
      old.node.remove();
    }
    return item;
  }

  function updateBubbles(s) {
    var view = CT.view;
    var i = bubbles.length - 1;
    var stackY = 0;
    while (i >= 0) {
      var it = bubbles[i];
      it.life -= 0.016;
      if (it.life <= 0) { it.node.remove(); bubbles.splice(i, 1); i--; continue; }
      var v = it.villager;
      var sx = (v.x - s.camX) * view.S;
      var sy = view.top + (s.groundY - 20) * view.S;
      sx = Math.max(70, Math.min(window.innerWidth - 70, sx));
      it.node.style.transform = 'translate(' + Math.round(sx) + 'px,' + Math.round(sy - stackY) + 'px) translate(-50%,-100%)';
      it.node.style.opacity = it.life < 0.35 ? it.life / 0.35 : 1;
      stackY += 26;
      i--;
    }
  }

  /* ---------------- toolbar ---------------- */
  function refreshBadges() {
    var unseenDex = CT.DISCOVERIES.length - state.found.length;
    var seenAch = CT.ACHIEVEMENTS.length - state.achievements.length;
    var b1 = el('badge-dex'), b2 = el('badge-ach');
    if (b1) {
      b1.textContent = state.found.length ? String(state.found.length) : '';
      b1.style.display = state.found.length ? '' : 'none';
    }
    if (b2) {
      b2.textContent = state.achievements.length ? String(state.achievements.length) : '';
      b2.style.display = state.achievements.length ? '' : 'none';
    }
    var lv = CT.stageOf(state);
    var st = el('stage-label');
    if (st) st.textContent = CT.STAGES[lv - 1].name + ' · ' + state.cleaned + '개 정리';
    var leaf = el('leaf-count');
    if (leaf) leaf.textContent = String(state.leaves);
    if (unseenDex === 0) el('btn-dex') && el('btn-dex').classList.add('done');
    if (seenAch === 0) el('btn-ach') && el('btn-ach').classList.add('done');
  }

  /* ---------------- panels ---------------- */
  function openPanel(name) {
    closePanels(name);
    var p = el('panel-' + name);
    if (!p) return;
    p.classList.add('open');
    p.scrollTop = 0;
    document.body.classList.add('panel-open');
    CT.sound.blip();
    if (name === 'clean') {
      if (mode === 'real' && !scanData) {
        el('clean-cats').innerHTML = '<p class="panel-sub">폴더를 읽고 있어요…</p>';
        refreshScan();
      } else if (mode === 'real') {
        refreshScan();
      }
      renderCleanPanel();
    }
    if (name === 'dex') renderDex();
    if (name === 'ach') renderAchievements();
  }

  function closePanels(except) {
    ['clean', 'dex', 'ach', 'info'].forEach(function (n) {
      if (n === except) return;
      var p = el('panel-' + n);
      if (p) p.classList.remove('open');
    });
    if (!except) document.body.classList.remove('panel-open');
  }

  /* ---------------- clean panel ---------------- */
  function renderCleanPanel() {
    var folders = el('clean-folders');
    var catsHost = el('clean-cats');
    var sum = el('clean-sum');
    var runBtn = el('clean-run');
    var demoBtn = el('clean-demo');
    folders.innerHTML = '';
    catsHost.innerHTML = '';

    if (mode === 'demo') {
      if (!scanData) scanData = buildDemoScan();
    }

    if (!scanData || scanData.error) {
      catsHost.innerHTML = '<p class="err">' + (scanData && scanData.error ? scanData.error : '폴더를 읽을 수 없어요.') + '</p>';
      runBtn.disabled = true;
      if (demoBtn) demoBtn.style.display = '';
      sum.textContent = '';
      return;
    }

    scanData.folders.forEach(function (f) {
      var chip = document.createElement('button');
      chip.className = 'chip' + (cleanSel.folder === f.key ? ' on' : '');
      chip.innerHTML = '<b>' + f.label + '</b><span>' + f.count + '개 · ' + CT.fmtBytes(f.bytes) + '</span>';
      chip.onclick = function () {
        cleanSel.folder = f.key;
        CT.sound.blip();
        renderCleanPanel();
      };
      folders.appendChild(chip);
    });

    var folder = currentFolder();
    if (!folder) return;
    CT.CAT_ORDER.forEach(function (k) {
      var meta = CT.CATS[k];
      var rec = folder.byCat[k] || { n: 0, bytes: 0 };
      var row = document.createElement('label');
      row.className = 'catrow' + (rec.n ? '' : ' empty') + (cleanSel.cats[k] ? ' on' : '');
      row.innerHTML =
        '<span class="box">' + (cleanSel.cats[k] ? '✓' : '') + '</span>' +
        '<span class="cat-name">' + meta.label + '</span>' +
        '<span class="cat-ext">' + meta.line + '</span>' +
        '<span class="cat-meta">' + rec.n + '개 · ' + CT.fmtBytes(rec.bytes) + '</span>';
      row.onclick = function (e) {
        e.preventDefault();
        cleanSel.cats[k] = !cleanSel.cats[k];
        CT.sound.blip();
        renderCleanPanel();
      };
      catsHost.appendChild(row);
    });

    var sel = selectedFiles();
    var bytes = sel.reduce(function (a, f) { return a + f.size; }, 0);
    sum.innerHTML = '<b>' + sel.length + '개</b> 선택 · ' + CT.fmtBytes(bytes) +
      (folder.key === 'trash' ? ' · <span class="danger">영구 삭제</span>' : ' · 휴지통으로 이동');
    runBtn.disabled = sel.length === 0;
    runBtn.textContent = folder.key === 'trash' ? '휴지통 비우기' : '휴지통으로 옮기기';
    runBtn.classList.toggle('danger', folder.key === 'trash');
    if (demoBtn) demoBtn.style.display = '';
  }

  function currentFolder() {
    if (!scanData || !scanData.folders) return null;
    for (var i = 0; i < scanData.folders.length; i++) if (scanData.folders[i].key === cleanSel.folder) return scanData.folders[i];
    return scanData.folders[0];
  }

  function selectedFiles() {
    var f = currentFolder();
    if (!f) return [];
    return f.files.filter(function (x) { return cleanSel.cats[x.cat]; });
  }

  function buildDemoScan() {
    var out = { folders: [] };
    var defs = [
      { key: 'downloads', label: '다운로드', n: 26 },
      { key: 'desktop', label: '데스크탑', n: 9 },
      { key: 'trash', label: '휴지통', n: 34 }
    ];
    defs.forEach(function (d, di) {
      var files = [];
      var seed = di * 7 + 3;
      for (var i = 0; i < d.n; i++) {
        var cats = CT.CAT_ORDER;
        var cat = cats[(seed + i * 3) % cats.length];
        var pool = CT.DEMO_FILES[cat];
        var name = pool[(i + di) % pool.length];
        files.push({ name: name, ext: (name.split('.').pop() || '').toLowerCase(), cat: cat, size: 20000 + ((seed * 997 + i * 5371) % 9000000) });
      }
      var byCat = {}, total = 0;
      CT.CAT_ORDER.forEach(function (k) { byCat[k] = { n: 0, bytes: 0 }; });
      files.forEach(function (f) { byCat[f.cat].n++; byCat[f.cat].bytes += f.size; total += f.size; });
      out.folders.push({ key: d.key, label: d.label, path: '~/ ' + d.label, files: files, byCat: byCat, count: files.length, bytes: total });
    });
    return out;
  }

  /* demo cleaning (web / simulation) */
  function runDemoClean() {
    var folder = currentFolder();
    var sel = selectedFiles();
    if (!folder || !sel.length) { toast('정리할 파일을 먼저 골라 주세요'); return; }
    var counts = { doc: 0, music: 0, video: 0, image: 0, other: 0 };
    var bytes = 0;
    sel.forEach(function (f) { counts[f.cat]++; bytes += f.size; });
    execute({ counts: counts, bytes: bytes, mode: 'demo', folder: folder.label });
  }

  /* apply a cleaning run to the game */
  function execute(info) {
    var res = CT.applyClean(state, info);
    if (!res) return;
    var total = res.total;
    // animate items falling from the sky
    var i = 0;
    var timer = setInterval(function () {
      if (i++ >= Math.min(24, total + 2)) { clearInterval(timer); return; }
      var cats = ['doc', 'music', 'video', 'image', 'other'];
      scene.spawnItem(cats[(Math.random() * cats.length) | 0], true);
      CT.sound.pop();
    }, 70);

    scene.layout(true);
    refreshBadges();
    showResult(res, info.folder);
    CT.sound.chime();

    if (res.newBuildings.length) {
      res.newBuildings.forEach(function (b, k) {
        setTimeout(function () { toast('새 건물 · ' + b.name, 'good'); CT.sound.chime(); }, 700 + k * 500);
      });
    }
    if (res.stageAfter > res.stageBefore) {
      var st = CT.STAGES[res.stageAfter - 1];
      setTimeout(function () { toast('마을이 자랐어요 · ' + st.name, 'good'); }, 500);
    }
    res.newFound.forEach(function (d, k) {
      setTimeout(function () { toast('새 발견 · ' + d.name, 'find'); }, 900 + k * 380);
    });
    res.newAch.forEach(function (a, k) {
      setTimeout(function () { toast('업적 달성 · ' + a.name, 'ach'); }, 1200 + k * 380);
    });
    if (res.newFound.length || res.newAch.length) CT.sound.chime();
    UI.lastResult = res;
    if (mode !== 'demo' && cleanSel.folder !== 'trash') refreshScan();
  }

  function showResult(res, folderLabel) {
    var host = el('clean-result');
    if (!host) return;
    var html = '<div class="result-head">' + (folderLabel ? folderLabel + ' · ' : '') + res.total + '개 정리 · ' + CT.fmtBytes(res.bytes) + ' · 잎 +' + res.total + '</div>';
    if (res.newFound.length) {
      html += '<div class="result-list"><span class="tag">새 발견</span>' + res.newFound.map(function (d) { return '<span class="pill">' + d.name + '</span>'; }).join('') + '</div>';
    }
    if (res.newBuildings.length) {
      html += '<div class="result-list"><span class="tag">새 건물</span>' + res.newBuildings.map(function (b) { return '<span class="pill">' + b.name + '</span>'; }).join('') + '</div>';
    }
    if (res.newAch.length) {
      html += '<div class="result-list"><span class="tag">업적</span>' + res.newAch.map(function (a) { return '<span class="pill">' + a.name + '</span>'; }).join('') + '</div>';
    }
    host.innerHTML = html;
  }

  /* real cleaning with confirm */
  function askRealClean() {
    var folder = currentFolder();
    var sel = selectedFiles();
    if (!folder || !sel.length) return;
    var bytes = sel.reduce(function (a, f) { return a + f.size; }, 0);
    var isTrash = folder.key === 'trash';
    var body =
      '<p>위치: <b>' + folder.path + '</b></p>' +
      '<p>파일 <b>' + sel.length + '개</b> · ' + CT.fmtBytes(bytes) + '</p>' +
      (isTrash
        ? '<p class="danger">휴지통의 파일을 <b>영구 삭제</b>합니다. 되돌릴 수 없어요.</p>'
        : '<p>휴지통으로 옮깁니다. 마음이 바뀌면 휴지통에서 되돌릴 수 있어요.</p>');
    var needCheck = isTrash;
    confirmModal(isTrash ? '휴지통 비우기' : '파일 정리', body, isTrash ? '영구 삭제' : '휴지통으로 옮기기', needCheck, function () {
      var paths = sel.map(function (f) { return f.path; });
      var counts = { doc: 0, music: 0, video: 0, image: 0, other: 0 };
      sel.forEach(function (f) { counts[f.cat]++; });
      var call = isTrash ? bridge.purge(paths) : bridge.trash(paths);
      call.then(function (r) {
        if (!r || !r.ok) { toast('정리에 실패했어요 · ' + ((r && r.error) || '권한을 확인해 주세요')); return; }
        if (isTrash) state.trashPurged = (state.trashPurged || 0) + r.moved;
        execute({ counts: counts, bytes: r.bytes || bytes, mode: 'real', folder: folder.label + (r.failed ? ' (' + r.failed + '개 실패)' : '') });
        refreshScan();
      });
    });
  }

  function confirmModal(title, bodyHtml, okText, needCheck, onOk) {
    var m = el('modal');
    m.innerHTML =
      '<div class="modal-box">' +
      '<h3>' + title + '</h3>' + bodyHtml +
      (needCheck ? '<label class="check"><input type="checkbox" id="modal-check"> 위 내용을 확인했어요</label>' : '') +
      '<div class="modal-actions">' +
      '<button class="btn ghost" id="modal-cancel">취소</button>' +
      '<button class="btn primary" id="modal-ok"' + (needCheck ? ' disabled' : '') + '>' + okText + '</button>' +
      '</div></div>';
    m.classList.add('open');
    el('modal-cancel').onclick = function () { m.classList.remove('open'); m.innerHTML = ''; };
    if (needCheck) {
      el('modal-check').onchange = function (e) { el('modal-ok').disabled = !e.target.checked; };
    }
    el('modal-ok').onclick = function () {
      m.classList.remove('open'); m.innerHTML = '';
      onOk();
    };
  }

  function refreshScan() {
    if (!bridge) return;
    bridge.scan().then(function (d) { scanData = d; if (el('panel-clean').classList.contains('open')) renderCleanPanel(); });
  }

  /* ---------------- 도감 ---------------- */
  function renderDex() {
    var host = el('panel-dex');
    var cat = dexCat;
    var prog = CT.dexProgress(state, cat);
    var meta = CT.DEX_CATS.filter(function (c) { return c.key === cat; })[0];
    var pct = Math.round((prog.got / prog.total) * 100);
    var totalGot = state.found.length, totalAll = CT.DISCOVERIES.length;
    var items = CT.DISCOVERIES.filter(function (d) { return d.cat === cat; });

    var list = items.map(function (d) {
      var got = state.found.indexOf(d.id) >= 0;
      var p = CT.progressOf(state, d.cat);
      return '<button class="cell' + (got ? ' got' : '') + '" data-id="' + d.id + '">' +
        '<span class="cell-icon">' + iconFor(d.cat) + '</span>' +
        '<span class="cell-name">' + (got ? d.name : '???') + '</span>' +
        '<span class="cell-sub">' + (got ? '발견' : (p >= d.need ? '곧 발견' : p + '/' + d.need)) + '</span>' +
        '</button>';
    }).join('');

    var tabs = CT.DEX_CATS.map(function (c) {
      var pr = CT.dexProgress(state, c.key);
      return '<button class="dex-tab' + (c.key === cat ? ' on' : '') + '" data-cat="' + c.key + '">' +
        '<span class="dt-name">' + iconFor(c.key) + ' ' + c.title + '</span>' +
        '<span class="dt-line">' + c.line + '</span>' +
        '<span class="dt-bar"><i style="width:' + Math.round((pr.got / pr.total) * 100) + '%"></i></span>' +
        '<span class="dt-state">' + (pr.got === pr.total ? '완료' : (pr.got ? '진행중' : '준비됨')) + ' ' + pr.got + '/' + pr.total + '</span>' +
        '</button>';
    }).join('');

    host.innerHTML =
      '<div class="panel-head"><span class="panel-title">📖 도감</span><button class="x" data-close>✕</button></div>' +
      '<div class="book">' +
      '<div class="page left">' +
      '<div class="page-title">발견 노트</div>' +
      '<div class="dex-tabs">' + tabs + '</div>' +
      '<div class="dex-total">전체 ' + totalGot + ' / ' + totalAll + '</div>' +
      '</div>' +
      '<div class="page right">' +
      '<div class="page-title">' + meta.title + ' · ' + meta.line + '</div>' +
      '<div class="dex-grid">' + list + '</div>' +
      '<div class="dex-detail" id="dex-detail">항목을 눌러 자세히 보기</div>' +
      '</div></div>';

    host.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = function () { closePanels(); }; });
    host.querySelectorAll('.dex-tab').forEach(function (b) {
      b.onclick = function () { dexCat = b.dataset.cat; CT.sound.blip(); renderDex(); };
    });
    host.querySelectorAll('.cell').forEach(function (b) {
      b.onclick = function () {
        var d = CT.DISCOVERY_BY_ID[b.dataset.id];
        var got = state.found.indexOf(d.id) >= 0;
        el('dex-detail').innerHTML = got
          ? '<b>' + d.name + '</b><span>' + d.desc + '</span>'
          : '<b>???</b><span>' + (CT.progressOf(state, d.cat) >= d.need ? '곧 발견될 것 같아요' : '파일을 ' + d.need + '개 더 정리하면 발견') + '</span>';
        CT.sound.blip();
      };
    });
  }

  function iconFor(cat) {
    return { doc: '✎', music: '♪', video: '▶', image: '❖', other: '✦' }[cat] || '✦';
  }

  /* ---------------- 업적 ---------------- */
  function renderAchievements() {
    var host = el('panel-ach');
    var rows = CT.ACHIEVEMENTS.map(function (a) {
      var got = state.achievements.indexOf(a.id) >= 0;
      return '<div class="achrow' + (got ? ' got' : '') + '">' +
        '<span class="medal">' + (got ? '★' : '☆') + '</span>' +
        '<span class="ach-body"><b>' + a.name + '</b><span>' + a.desc + '</span></span>' +
        '<span class="ach-state">' + (got ? '달성' : '도전중') + '</span>' +
        '</div>';
    }).join('');
    host.innerHTML =
      '<div class="panel-head"><span class="panel-title">🏅 업적</span><button class="x" data-close>✕</button></div>' +
      '<div class="ach-list">' + rows + '</div>' +
      '<div class="panel-foot">' + state.achievements.length + ' / ' + CT.ACHIEVEMENTS.length + ' 달성</div>';
    host.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = function () { closePanels(); }; });
  }

  /* ---------------- building info ---------------- */
  function showBuildingInfo(b, locked) {
    var host = el('panel-info');
    var art = CT.BUILDINGS.filter(function (x) { return x.id === b.id; })[0] || b.def || b;
    var need = art.need || 0;
    var left = Math.max(0, need - state.cleaned);
    host.innerHTML =
      '<div class="info-card">' +
      '<div class="info-title">' + art.name + '</div>' +
      '<div class="info-desc">' + art.desc + '</div>' +
      '<div class="info-state">' + (locked || left > 0 ? ('파일 ' + left + '개를 더 정리하면 열려요') : '마을에 세워졌어요') + '</div>' +
      '</div>';
    host.classList.add('open');
    clearTimeout(showBuildingInfo._t);
    showBuildingInfo._t = setTimeout(function () { host.classList.remove('open'); }, 3600);
    CT.sound.blip();
  }

  /* ---------------- init ---------------- */
  UI.init = function (opts) {
    state = opts.state;
    scene = opts.scene;
    bridge = opts.bridge || null;
    mode = bridge ? 'real' : 'demo';

    el('btn-clean').onclick = function () { CT.sound.init(); openPanel('clean'); };
    el('btn-dex').onclick = function () { CT.sound.init(); openPanel('dex'); };
    el('btn-ach').onclick = function () { CT.sound.init(); openPanel('ach'); };
    el('btn-sound').onclick = function () {
      CT.sound.on = !CT.sound.on;
      el('btn-sound').classList.toggle('off', !CT.sound.on);
      toast(CT.sound.on ? '소리 켜짐' : '소리 꺼짐');
    };
    el('btn-reset') && (el('btn-reset').onclick = function () {
      confirmModal('마을 초기화', '<p>정리 기록과 도감을 모두 지울까요? 되돌릴 수 없어요.</p>', '초기화', true, function () {
        CT.resetState(); location.reload();
      });
    });

    el('clean-run').onclick = function () {
      if (mode === 'demo') { askDemo(); }
      else askRealClean();
    };
    el('clean-demo') && (el('clean-demo').onclick = function () { runDemoClean(); });

    // close buttons in static panels
    document.querySelectorAll('[data-close-panel]').forEach(function (b) {
      b.onclick = function () { closePanels(); };
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closePanels(); var m = el('modal'); if (m) { m.classList.remove('open'); m.innerHTML = ''; } }
    });

    refreshBadges();
    if (state.firstRun) {
      setTimeout(function () {
        toast('빌딩과 주민을 눌러 보세요 · 청소하면 마을이 자라요', 'hint');
      }, 1200);
      state.firstRun = false; CT.saveState(state);
    }
    if (mode === 'demo') {
      scanData = buildDemoScan();
    }
  };

  function askDemo() {
    var folder = currentFolder();
    var sel = selectedFiles();
    if (!folder || !sel.length) { toast('정리할 파일을 먼저 골라 주세요'); return; }
    confirmModal('데모 청소', '<p><b>' + folder.label + '</b>의 ' + sel.length + '개 파일을 정리합니다. (실제 파일은 건드리지 않아요)</p>', '정리하기', false, runDemoClean);
  }

  UI.resetWithConfirm = function () {
    confirmModal('마을 초기화', '<p>정리 기록과 도감을 모두 지울까요? 되돌릴 수 없어요.</p>', '초기화', true, function () {
      CT.resetState(); location.reload();
    });
  };

  UI.updateBubbles = updateBubbles;
  UI.bubble = bubble;
  UI.toast = toast;
  UI.openPanel = openPanel;
  UI.closePanels = closePanels;
  UI.refreshBadges = refreshBadges;
  UI.showBuildingInfo = showBuildingInfo;
  UI.setMode = function (m) { mode = m; };
  UI.getMode = function () { return mode; };
  UI.setScan = function (d) { scanData = d; };
  CT.UI = UI;
})(window.CT);
