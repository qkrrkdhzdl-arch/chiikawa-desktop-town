/* 치이카와 도트마을 — pixel sprites & drawing helpers */
window.CT = window.CT || {};
(function (CT) {
  'use strict';

  CT.PAL = {
    o: '#3a2f42', k: '#2a2231', W: '#fdfbf5', w: '#e2dcec',
    p: '#f5a7bd', m: '#a4637a', n: '#d98aa0', L: '#6faa54'
  };

  /* character maps: 14px wide, '.' = transparent */
  CT.MAPS = {
    chiikawa: {
      pal: { W: '#fdfbf6', w: '#e3ddec' },
      eye: [[3, 4], [11, 12]], eyeRow: 5,
      rows: [
        '................',
        '...oWWo..oWWo...',
        '...oWWooooWWo...',
        '..oWWWWWWWWWWo..',
        '.oWWWWWWWWWWWWo.',
        '.oWkkWWWWWWkkWo.',
        '.oWkkWWWWWWkkWo.',
        '.oWWWWWWWWWWWWo.',
        '.oppWWWmmWWWppo.',
        '.oWWWWWWWWWWWWo.',
        '..oWWWWWWWWWWo..',
        '...oooooooooo...',
        '....oWWWWWWo....',
        '....oWWWWWWo....',
        '....oWWooWWo....',
        '....oo..oo......'
      ]
    },
    hachiware: {
      pal: { W: '#f7f4ec', w: '#ddd8e6', B: '#7fa7c4', b: '#5f87a6' },
      eye: [[3, 4], [11, 12]], eyeRow: 4,
      rows: [
        '...oBo....oBo...',
        '...oBBooooBBo...',
        '..oWWWWWWWWWWo..',
        '.oWWWWWWWWWWWWo.',
        '.oWkkWWWWWWkkWo.',
        '.oWkkWWWWWWkkWo.',
        '.oWWWWWWWWWWWWo.',
        '.oppWWWmmWWWppo.',
        '.oWWWWWWWWWWWWo.',
        '..oWWWWWWWWWWo..',
        '...oooooooooo...',
        '....oWWWWWWo....',
        '....oWWWWWWo....',
        '....oWWooWWo....',
        '....oo..oo......'
      ]
    },
    usagi: {
      pal: { Y: '#f4cd58', y: '#dcb13c', m: '#8a5b2c' },
      eye: [[3, 4], [11, 12]], eyeRow: 6,
      rows: [
        '..oYYo....oYYo..',
        '..oYYo....oYYo..',
        '..oYYo....oYYo..',
        '..oYYooooooYYo..',
        '..oYYYYYYYYYYo..',
        '.oYYYYYYYYYYYYo.',
        '.oYkkYYYYYYkkYo.',
        '.oYkkYYYYYYkkYo.',
        '.oYYppYYYYppYYo.',
        '.oYYYYYmmYYYYYo.',
        '.oYYYYYYYYYYYYo.',
        '..oYYYYYYYYYYo..',
        '...oooooooooo...',
        '....oYYYYYYo....',
        '....oYYooYYo....',
        '....oo..oo......'
      ]
    },
    momonga: {
      pal: { W: '#fbf7ff', w: '#e4dcf2', P: '#c9bce0' },
      eye: [[3, 4], [11, 12]], eyeRow: 4,
      rows: [
        '..oPPo..oPPo....',
        '..oPPooooPPo....',
        '..oWWWWWWWWWWo..',
        '.oWWWWWWWWWWWWo.',
        '.oWkkWWWWWWkkWo.',
        '.oWkkWWWWWWkkWo.',
        '.oWWWWWWWWWWWWo.',
        '.oppWWWnnWWWppo.',
        '.oWWWWWWWWWWWWo.',
        '..oWWWWWWWWWWo..',
        '...oooooooooo...',
        '....oWWWWWWo....',
        '....oWWWWWWo....',
        '....oWWooWWo....',
        '....oo..oo......'
      ]
    },
    kurimanju: {
      pal: { B: '#a9713f', b: '#8a5729', L: '#6faa54', l: '#4f8a3a', m: '#5d3a1f' },
      eye: [[3, 4], [11, 12]], eyeRow: 5,
      rows: [
        '.......LL.......',
        '......LlLL......',
        '...oooooooooo...',
        '..oBBBBBBBBBBo..',
        '.oBBBBBBBBBBBBo.',
        '.oBkkBBBBBBkkBo.',
        '.oBkkBBBBBBkkBo.',
        '.oBBBBBBBBBBBBo.',
        '.oBBBBBmmBBBBBo.',
        '.oBBBBBBBBBBBBo.',
        '..oBBBBBBBBBBo..',
        '...oooooooooo...',
        '....oBBBBBBo....',
        '....oBBBBBBo....',
        '....oBBooBBo....',
        '....oo..oo......'
      ]
    },
    rakko: {
      pal: { R: '#cbb193', r: '#ab8f6f', n: '#7d5b48' },
      eye: [[3, 4], [11, 12]], eyeRow: 5,
      rows: [
        '................',
        '...o......o.....',
        '..oRo....oRo....',
        '..oRRooooRRo....',
        '.oRRRRRRRRRRRRo.',
        '.oRkkRRRRRRkkRo.',
        '.oRkkRRRRRRkkRo.',
        '.oRRRRRRRRRRRRo.',
        '.opRRRRnnRRRRpo.',
        '.oRRRRRRRRRRRRo.',
        '..oRRRRRRRRRRo..',
        '...oooooooooo...',
        '....oRRRRRRo....',
        '....oRRRRRRo....',
        '....oRRooRRo....',
        '....oo..oo......'
      ]
    }
  };

  CT.makeCanvas = function (w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0);
    var x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return c;
  };

  CT.px = function (ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  /* draw a char map onto a canvas */
  function bakeMap(map, pal, flip) {
    var rows = map.rows;
    var h = rows.length, w = 0;
    for (var i = 0; i < h; i++) w = Math.max(w, rows[i].length);
    var c = CT.makeCanvas(w, h), g = c.getContext('2d');
    for (var y = 0; y < h; y++) {
      var row = rows[y];
      for (var x = 0; x < row.length; x++) {
        var ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        var col = pal[ch] || CT.PAL[ch];
        if (!col) continue;
        var dx = flip ? (w - 1 - x) : x;
        g.fillStyle = col;
        g.fillRect(dx, y, 1, 1);
      }
    }
    return c;
  }

  var charCache = {};
  CT.charImage = function (name, flip) {
    var key = name + (flip ? ':L' : ':R');
    if (!charCache[key]) charCache[key] = bakeMap(CT.MAPS[name], CT.MAPS[name].pal, !!flip);
    return charCache[key];
  };

  /* a character sprite with cheap animation:
     bob = vertical offset in px, act = 'walk'|'sweep'|'eat'|'talk'|'sasumata'|'jump',
     t = seconds */
  CT.drawChar = function (ctx, name, x, y, flip, act, t, bob) {
    var map = CT.MAPS[name];
    var img = CT.charImage(name, flip);
    var w = img.width, h = img.height;
    var ox = Math.round(x - w / 2), oy = Math.round(y - h) + (bob || 0);
    ctx.drawImage(img, ox, oy);

    // blink: swap the eye rows for a closed line now and then
    var blink = (Math.sin(t * 0.85 + x * 0.7) > 0.975);
    if (blink && map.eye) {
      var skin = map.pal.W || map.pal.Y || map.pal.R || map.pal.B || CT.PAL.W;
      var eyeRow = map.eyeRow || 5;
      map.eye.forEach(function (pair) {
        var ex = flip ? (w - 1 - pair[1]) : pair[0];
        CT.px(ctx, ox + ex, oy + eyeRow, 2, 1, skin);
        CT.px(ctx, ox + ex, oy + eyeRow + 1, 2, 1, '#2a2231');
      });
    }

    if (act === 'sweep') CT.drawBroom(ctx, ox, oy + 9, flip, t);
    else if (act === 'sasumata') CT.drawSpear(ctx, ox, oy + 6, flip);
    else if (act === 'eat') CT.drawSnack(ctx, ox + (flip ? 1 : 12), oy + 11);
  };

  CT.drawBroom = function (ctx, ox, oy, flip, t) {
    var bx = flip ? ox + 2 : ox + 12;
    var sway = Math.sin(t * 9) > 0 ? 1 : 0;
    CT.px(ctx, bx, oy, 1, 5, '#b98a52');
    CT.px(ctx, bx + sway, oy + 5, 3, 1, '#d9b76a');
    CT.px(ctx, bx + sway, oy + 6, 3, 2, '#e8cd8c');
    CT.px(ctx, bx + sway, oy + 8, 3, 1, '#b98a52');
  };

  CT.drawSpear = function (ctx, ox, oy, flip) {
    var bx = flip ? ox - 2 : ox + 15;
    CT.px(ctx, bx, oy - 2, 1, 9, '#9a7b52');
    CT.px(ctx, bx - 1, oy - 4, 3, 2, '#c9ccd6');
    CT.px(ctx, bx - 1, oy - 2, 1, 1, '#c9ccd6');
  };

  CT.drawSnack = function (ctx, x, y) {
    CT.px(ctx, x, y, 3, 3, '#f3e4b8');
    CT.px(ctx, x, y, 3, 1, '#fbf3d8');
    CT.px(ctx, x + 1, y - 1, 1, 1, '#d9776a');
  };

  /* ---- falling file icons ---- */
  var ICON = {
    doc: function (g, x, y) {
      CT.px(g, x, y, 6, 8, '#f6f1e2'); CT.px(g, x + 6, y + 1, 1, 1, '#f6f1e2');
      CT.px(g, x + 1, y + 2, 4, 1, '#9aa8bd'); CT.px(g, x + 1, y + 4, 4, 1, '#9aa8bd'); CT.px(g, x + 1, y + 6, 3, 1, '#9aa8bd');
      CT.px(g, x, y, 6, 1, '#3a2f42'); CT.px(g, x, y + 7, 6, 1, '#3a2f42');
      CT.px(g, x, y, 1, 8, '#3a2f42'); CT.px(g, x + 6, y + 1, 1, 7, '#3a2f42');
    },
    music: function (g, x, y) {
      CT.px(g, x + 2, y, 2, 1, '#3a2f42'); CT.px(g, x + 4, y + 1, 1, 5, '#7a4f7d');
      CT.px(g, x + 1, y + 5, 3, 2, '#c78fb0'); CT.px(g, x + 1, y + 5, 3, 1, '#e7b6d0');
      CT.px(g, x, y + 6, 1, 1, '#3a2f42'); CT.px(g, x + 4, y + 6, 1, 1, '#3a2f42');
    },
    video: function (g, x, y) {
      CT.px(g, x, y + 1, 7, 6, '#3f3a4a'); CT.px(g, x + 1, y + 2, 5, 4, '#8f7fc7');
      CT.px(g, x + 3, y + 3, 1, 2, '#f6f1e2');
    },
    image: function (g, x, y) {
      CT.px(g, x, y + 1, 7, 6, '#3a2f42'); CT.px(g, x + 1, y + 2, 5, 4, '#8fbf7f');
      CT.px(g, x + 2, y + 3, 1, 1, '#f6f1e2'); CT.px(g, x + 4, y + 4, 2, 2, '#5f8a4f');
    },
    other: function (g, x, y) {
      CT.px(g, x + 1, y + 1, 5, 1, '#c7a76f'); CT.px(g, x, y + 2, 7, 5, '#c7a76f');
      CT.px(g, x, y + 6, 7, 1, '#8f7444');
    }
  };
  CT.drawFileIcon = function (ctx, cat, x, y) {
    (ICON[cat] || ICON.other)(ctx, Math.round(x), Math.round(y));
  };

  CT.drawHeart = function (ctx, x, y, c) {
    c = c || '#f07a90';
    CT.px(ctx, x, y, 2, 1, c); CT.px(ctx, x + 3, y, 2, 1, c);
    CT.px(ctx, x, y + 1, 5, 2, c); CT.px(ctx, x + 1, y + 3, 3, 1, c); CT.px(ctx, x + 2, y + 4, 1, 1, c);
  };

  CT.drawStar = function (ctx, x, y, c) {
    c = c || '#f6d565';
    CT.px(ctx, x + 2, y, 1, 1, c); CT.px(ctx, x + 1, y + 1, 3, 1, c); CT.px(ctx, x, y + 2, 5, 1, c);
    CT.px(ctx, x + 1, y + 3, 3, 1, c); CT.px(ctx, x + 1, y + 4, 1, 1, c); CT.px(ctx, x + 3, y + 4, 1, 1, c);
  };

  /* soft pixel cloud */
  CT.drawCloud = function (ctx, x, y, w, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    var base = Math.max(2, Math.round(w * 0.13));
    var step = Math.max(2, Math.round(w * 0.16));
    ctx.beginPath();
    ctx.rect(Math.round(x), Math.round(y), Math.round(w * 0.88), base);
    ctx.rect(Math.round(x + w * 0.1), Math.round(y - base), Math.round(w * 0.22), base);
    ctx.rect(Math.round(x + w * 0.3), Math.round(y - base - step * 0.6), Math.round(w * 0.26), base + step * 0.6);
    ctx.rect(Math.round(x + w * 0.58), Math.round(y - base * 0.7), Math.round(w * 0.22), base * 0.7);
    ctx.fill();
    ctx.globalAlpha = 1;
  };
})(window.CT);
