/* 치이카와 도트마을 — boot, layout, input, loop */
(function () {
  'use strict';
  var CT = window.CT;
  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d');
  var bridge = window.chiikawa || null;
  var appMode = !!bridge || /[?&]app=1/.test(location.search);
  var state = CT.loadState();

  /* ?seed=60 — 미리 자란 마을을 구경하는 데모 상태 */
  (function seedFromUrl() {
    var m = /[?&]seed=(\d+)/.exec(location.search);
    if (!m) return;
    var n = Math.max(0, Math.min(999, parseInt(m[1], 10) || 0));
    var s = CT.defaultState();
    s.cleaned = n; s.leaves = n; s.bytes = n * 240000; s.firstRun = false;
    s.byCat = {
      doc: Math.round(n * 0.3), music: Math.round(n * 0.2),
      video: Math.round(n * 0.14), image: Math.round(n * 0.22), other: Math.round(n * 0.14)
    };
    CT.DISCOVERIES.forEach(function (d) { if (CT.progressOf(s, d.cat) >= d.need) s.found.push(d.id); });
    CT.ACHIEVEMENTS.forEach(function (a) { if (a.test(s)) s.achievements.push(a.id); });
    state = s;
    CT.saveState(s);
  })();

  var scene = new CT.Scene(state);
  CT.view = { S: 3, top: 0, vw: 0, vh: 0 };

  function layout() {
    var W = Math.max(240, window.innerWidth);
    var H = Math.max(140, window.innerHeight);
    var townH = appMode ? H : Math.max(230, Math.min(480, Math.round(H * 0.5)));
    var S = 2;
    for (var s = 2; s <= 4; s++) {
      if (townH / s >= 86 && W / s >= 118) S = s;
    }
    var VW = Math.ceil(W / S);
    var VH = Math.round(townH / S);
    canvas.width = VW; canvas.height = VH;
    canvas.style.width = (VW * S) + 'px';
    canvas.style.height = (VH * S) + 'px';
    var top = H - VH * S;
    canvas.style.top = top + 'px';
    canvas.style.left = '0px';
    CT.view.S = S; CT.view.top = top; CT.view.vw = VW; CT.view.vh = VH;
    document.documentElement.style.setProperty('--px', S + 'px');
    document.documentElement.style.setProperty('--stripH', (VH * S) + 'px');
    scene.setSize(VW, VH);
    if (bridge) bridge.setHeight(H);
  }

  window.addEventListener('resize', function () { layout(); });

  /* ---------- scene <-> ui ---------- */
  scene.onBubble = function (v) {
    var lines = v.def.lines;
    var text = lines[(Math.random() * lines.length) | 0];
    CT.UI.bubble(v, text);
    CT.sound.blip();
  };

  /* ---------- input ---------- */
  var down = null, dragging = false, lastX = 0;
  canvas.addEventListener('pointerdown', function (e) {
    down = { x: e.clientX, y: e.clientY, t: Date.now() };
    dragging = false; lastX = e.clientX;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - lastX;
    if (!dragging && Math.abs(e.clientX - down.x) > 5) {
      dragging = true; scene.camDrag = true;
    }
    if (dragging) {
      lastX = e.clientX;
      scene.camX -= dx / CT.view.S;
      scene.camX = Math.max(0, Math.min(scene.worldW - scene.VW, scene.camX));
      scene.camTarget = scene.camX;
    }
  });

  canvas.addEventListener('pointerup', function (e) {
    if (dragging) {
      scene.camDrag = null;
      scene._lastPan = scene.t;
    } else if (down) {
      tap(e.clientX, e.clientY);
    }
    down = null; dragging = false;
  });
  canvas.addEventListener('pointercancel', function () { down = null; dragging = false; scene.camDrag = null; });

  function tap(cx, cy) {
    var S = CT.view.S;
    var vx = cx / S, vy = (cy - CT.view.top) / S;
    var v = scene.hitVillager(vx, vy);
    if (v) {
      CT.sound.init();
      scene.onBubble(v);
      scene.spawnHearts(v.x, scene.groundY - 14);
      return;
    }
    var b = scene.hitBuilding(vx, vy);
    if (b) {
      CT.sound.init();
      CT.UI.showBuildingInfo(b, false);
      return;
    }
    if (vy > scene.groundY - 2) {
      scene.spawnSparkles(vx + scene.camX, scene.groundY - 2, 5);
      CT.sound.init();
    }
  }

  /* mouse pass-through over the empty sky (Electron only) */
  var lastIgnore = null;
  document.addEventListener('mousemove', function (e) {
    if (!bridge) return;
    var el = e.target;
    var uiHit = false;
    try { uiHit = !!(el && el.closest && el.closest('.panel, .modal-box, #toolbar, #modal')); } catch (err) { }
    var S = CT.view.S;
    var vy = (e.clientY - CT.view.top) / S;
    var overTown = vy > scene.groundY - 46;
    var ignore = !(uiHit || overTown);
    if (ignore !== lastIgnore) {
      lastIgnore = ignore;
      bridge.setIgnore(ignore);
    }
  });

  function resetPassThrough() {
    if (bridge && lastIgnore !== true) { lastIgnore = true; bridge.setIgnore(true); }
  }

  canvas.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    if (bridge) bridge.openMenu();
  });

  /* ---------- loop ---------- */
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    scene.update(dt);
    scene.draw(ctx);
    CT.UI.updateBubbles(scene);
    requestAnimationFrame(frame);
  }

  layout();
  CT.UI.init({ state: state, scene: scene, bridge: bridge });
  if (bridge && bridge.onReset) bridge.onReset(function () { CT.UI.resetWithConfirm(); });
  if (bridge) { bridge.setIgnore(true); }

  // occasionally let villagers chat
  setInterval(function () {
    if (!scene.villagers.length) return;
    if (Math.random() < 0.55) {
      var v = scene.villagers[(Math.random() * scene.villagers.length) | 0];
      scene.onBubble(v);
    }
  }, 11000);

  requestAnimationFrame(frame);

  // pause when hidden to save battery
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) resetPassThrough();
    last = performance.now();
  });

  window.addEventListener('blur', resetPassThrough);

  /* web-only: mode badge + mac download link */
  if (!bridge) {
    var dl = document.getElementById('dl-link');
    if (dl) dl.href = 'https://github.com/qkrrkdhzdl-arch/chiikawa-desktop-town/releases/latest';
  }
})();
