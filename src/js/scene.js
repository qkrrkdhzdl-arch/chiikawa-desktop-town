/* 치이카와 도트마을 — world scene (buildings, props, villagers, particles) */
window.CT = window.CT || {};
(function (CT) {
  'use strict';
  var px = function (g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  /* ================= building art ================= */
  var ART = {};

  function shadow(g, w, h) {
    g.globalAlpha = 0.22; g.fillStyle = '#241c2c';
    g.beginPath(); g.ellipse(w / 2, h - 1, w * 0.48, 3.2, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
  }

  function gableRoof(g, cx, top, half, hgt, col, colDark, colLight) {
    // outline then fill, row by row
    for (var y = 0; y < hgt; y++) {
      var hw = Math.round((y / hgt) * half);
      px(g, cx - hw - 1, top + y, hw * 2 + 2, 1, CT.PAL.o);
    }
    for (var y2 = 0; y2 < hgt; y2++) {
      var hw2 = Math.round((y2 / hgt) * half);
      var c = (y2 % 4 === 3) ? colDark : col;
      px(g, cx - hw2, top + y2, hw2 * 2, 1, c);
      if (y2 % 4 === 0) px(g, cx - hw2, top + y2, hw2 * 2, 1, colLight);
    }
  }

  function tiledRoof(g, x, y, w, h, base, dark, light) {
    px(g, x - 1, y - 1, w + 2, h + 2, CT.PAL.o);
    px(g, x, y, w, h, base);
    for (var yy = 0; yy < h; yy += 3) {
      px(g, x, y + yy, w, 1, dark);
      for (var xx = (yy % 6 ? 0 : 3); xx < w; xx += 6) px(g, x + xx, y + yy + 1, 3, 2, light);
    }
    px(g, x, y, w, 1, light);
  }

  function windowWarm(g, x, y, w, h, night) {
    px(g, x - 1, y - 1, w + 2, h + 2, '#5a4038');
    px(g, x, y, w, h, night ? '#ffd67a' : '#cfe6f2');
    px(g, x, y, w, 1, night ? '#fff1bd' : '#eaf6fb');
    px(g, x + (w >> 1), y, 1, h, '#5a4038');
    px(g, x, y + (h >> 1), w, 1, '#5a4038');
  }

  ART.house = {
    w: 54, h: 46,
    paint: function (g, w, h, opt) {
      shadow(g, w, h);
      // walls
      px(g, 4, 20, 46, 26, CT.PAL.o);
      px(g, 5, 21, 44, 25, '#f2e3c8');
      px(g, 5, 21, 44, 2, '#f8ecd6');
      px(g, 5, 40, 44, 6, '#e6d3b4');
      // roof
      gableRoof(g, 27, 0, 27, 21, '#a3534a', '#7f3b36', '#c06d5c');
      px(g, 3, 19, 48, 3, '#5b3a3a');
      // chimney
      px(g, 39, 2, 7, 13, CT.PAL.o);
      px(g, 40, 3, 5, 11, '#7d6a6d');
      px(g, 40, 3, 5, 1, '#9c8a8d');
      // door
      px(g, 21, 29, 12, 17, '#5a3c31');
      px(g, 22, 30, 10, 16, '#8a5a44');
      px(g, 22, 31, 10, 1, '#a06e52');
      px(g, 30, 38, 2, 2, '#f3d07a');
      // window
      windowWarm(g, 36, 26, 10, 10, !!opt.night);
      // stone base
      px(g, 4, 44, 46, 2, '#bdb3a5');
      px(g, 4, 44, 46, 1, '#d3cabb');
      px(g, 12, 45, 3, 1, '#9a9082'); px(g, 28, 45, 4, 1, '#9a9082');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      // smoke
      for (var i = 0; i < 3; i++) {
        var p = ((t * 0.35 + i * 0.33) % 1);
        var sy = baseY - h + 2 - p * 16;
        var sx = x + 42 + Math.sin(p * 6 + i) * 2 + p * 4;
        ctx.globalAlpha = 0.5 * (1 - p);
        px(ctx, sx, sy, 2 + (p > 0.5 ? 1 : 0), 2, '#e9e4ee');
        ctx.globalAlpha = 1;
      }
      if (night) {
        ctx.globalAlpha = 0.18 + Math.sin(t * 1.6) * 0.03;
        px(ctx, x + 33, baseY - h + 22, 16, 16, '#ffd67a');
        ctx.globalAlpha = 1;
      }
    }
  };

  ART.cave = {
    w: 56, h: 44,
    paint: function (g, w, h, opt) {
      shadow(g, w, h);
      // rock mound
      var rows = [
        [6, 40, 44], [3, 44, 44], [1, 48, 43], [0, 50, 40], [0, 50, 34]
      ];
      for (var i = 0; i < rows.length; i++) px(g, rows[i][0], 4 + i * 8, rows[i][1], 9, '#8e8a92');
      px(g, 0, 4, 50, 2, '#a5a1a8');
      // stone texture
      for (var k = 0; k < 26; k++) {
        var sx = 2 + ((k * 17) % 46), sy = 8 + ((k * 11) % 34);
        px(g, sx, sy, 2, 1, k % 3 ? '#7b7781' : '#9b97a2');
      }
      // edges
      px(g, 0, 4, 2, 40, CT.PAL.o); px(g, 48, 6, 2, 38, CT.PAL.o);
      // cave mouth
      px(g, 16, 18, 20, 26, CT.PAL.o);
      px(g, 18, 20, 16, 24, '#3a3140');
      px(g, 20, 26, 12, 18, '#241c2c');
      px(g, 17, 18, 18, 2, '#6f6a76');
      // sign
      px(g, 34, 30, 12, 8, CT.PAL.o); px(g, 35, 31, 10, 6, '#b98a52');
      px(g, 37, 33, 6, 1, '#6b4a2a'); px(g, 37, 35, 4, 1, '#6b4a2a');
      // fishing rod leaning
      px(g, 45, 24, 1, 18, '#8a6a45');
      px(g, 45, 24, 3, 1, '#8a6a45');
      // grass tufts
      px(g, 4, 41, 1, 3, '#5f8a4f'); px(g, 6, 42, 1, 2, '#6faa54'); px(g, 43, 41, 1, 3, '#5f8a4f');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      // flag
      var bx = x + 43, by = baseY - h + 2;
      px(ctx, bx, by, 1, 14, '#5a4a3a');
      for (var i = 0; i < 7; i++) {
        var wob = Math.sin(t * 3 + i * 0.6) * 1.2;
        px(ctx, bx + 1 + i, by + 1 + Math.round(wob), 1, 6 - Math.round(Math.abs(wob)), '#7fa7c4');
      }
      // lantern
      var gl = night ? 0.5 : 0.18;
      ctx.globalAlpha = gl + Math.sin(t * 2.2) * 0.04;
      px(ctx, x + 8, baseY - 14, 10, 9, '#ffcf6e');
      ctx.globalAlpha = 1;
      px(ctx, x + 9, baseY - 13, 2, 2, '#ffe6a5');
    }
  };

  ART.ramen = {
    w: 58, h: 48,
    paint: function (g, w, h, opt) {
      shadow(g, w, h);
      px(g, 2, 16, 54, 30, CT.PAL.o);
      px(g, 3, 17, 52, 29, '#efe6d2');
      px(g, 3, 17, 52, 2, '#f7f0e0');
      // beams
      px(g, 3, 30, 52, 2, '#8a6a4a');
      px(g, 3, 44, 52, 2, '#c9b89a');
      px(g, 3, 17, 2, 29, '#c9b89a'); px(g, 53, 17, 2, 29, '#c9b89a');
      // roof
      tiledRoof(g, 0, 6, 58, 11, '#7d6a5c', '#5f4f45', '#94806f');
      px(g, 0, 4, 58, 3, '#5b4a42');
      // noren
      for (var i = 0; i < 4; i++) {
        px(g, 20 + i * 6, 18, 5, 9, '#b8493f');
        px(g, 20 + i * 6, 18, 5, 1, '#d46054');
      }
      px(g, 25, 20, 6, 5, '#f7e6d0');
      px(g, 27, 21, 2, 3, '#b8493f');
      // door / opening
      px(g, 20, 27, 22, 19, '#5a3c31');
      px(g, 21, 28, 20, 18, '#2f2a33');
      px(g, 21, 28, 20, 1, '#4a4048');
      // counter
      px(g, 8, 36, 12, 10, '#8a6a4a'); px(g, 8, 36, 12, 2, '#a5835c');
      // lamps
      px(g, 45, 20, 7, 8, CT.PAL.o);
      px(g, 46, 21, 5, 6, '#e8756a');
      px(g, 46, 21, 5, 1, '#ff9c8c');
      // menu sign
      px(g, 36, 32, 14, 12, CT.PAL.o); px(g, 37, 33, 12, 10, '#f6efd9');
      px(g, 39, 35, 8, 1, '#8a6a4a'); px(g, 39, 37, 8, 1, '#c05a4a'); px(g, 39, 39, 6, 1, '#8a6a4a');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      for (var i = 0; i < 4; i++) {
        var p = ((t * 0.4 + i * 0.25) % 1);
        ctx.globalAlpha = 0.45 * (1 - p);
        px(ctx, x + 12 + Math.sin(p * 7 + i * 2) * 2, baseY - h + 2 - p * 20, 3, 3, '#f3efe8');
        px(ctx, x + 44 + Math.sin(p * 6 + i) * 2, baseY - h + 4 - p * 16, 2, 2, '#f3efe8');
        ctx.globalAlpha = 1;
      }
      var gl = (night ? 0.42 : 0.2) + Math.sin(t * 2.5) * 0.05;
      ctx.globalAlpha = gl;
      px(ctx, x + 40, baseY - h + 14, 18, 18, '#ffb066');
      ctx.globalAlpha = 1;
    }
  };

  ART.stand = {
    w: 50, h: 34,
    paint: function (g, w, h, opt) {
      shadow(g, w, h);
      // poles
      px(g, 5, 8, 2, 26, '#7a5a3a'); px(g, 43, 8, 2, 26, '#7a5a3a');
      // awning
      px(g, 2, 6, 46, 2, '#5b3a3a');
      for (var i = 0; i < 8; i++) {
        px(g, 3 + i * 6, 8, 6, 7, i % 2 ? '#f3e7cf' : '#c05a4a');
      }
      px(g, 3, 15, 44, 1, '#5b3a3a');
      // scallops
      for (var s = 0; s < 8; s++) px(g, 3 + s * 6, 16, 6, 1, s % 2 ? '#f3e7cf' : '#c05a4a');
      // counter
      px(g, 3, 24, 44, 9, CT.PAL.o);
      px(g, 4, 25, 42, 8, '#b98a52');
      px(g, 4, 25, 42, 1, '#d4a96e');
      px(g, 4, 31, 42, 2, '#8a6a45');
      // crate of fruit
      px(g, 8, 18, 13, 7, '#8a6a45');
      px(g, 9, 19, 11, 5, '#a37d51');
      for (var f = 0; f < 3; f++) { px(g, 10 + f * 3, 17, 2, 2, '#e8983f'); px(g, 10 + f * 3, 16, 1, 1, '#f6b25e'); }
      // hanging sign
      px(g, 26, 18, 12, 6, '#f6efd9'); px(g, 26, 18, 12, 1, '#5b3a3a');
      px(g, 28, 20, 8, 1, '#c05a4a'); px(g, 28, 22, 6, 1, '#8a6a4a');
      // barrel
      px(g, 40, 28, 7, 5, '#8a5a3a'); px(g, 40, 28, 7, 1, '#a87a52');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      var sway = Math.sin(t * 2) * 0.6;
      ctx.save();
      ctx.translate(x + 32, baseY - h + 18);
      ctx.rotate(sway * 0.03);
      px(ctx, -6, 0, 12, 1, '#5b3a3a');
      ctx.restore();
      if (night) {
        ctx.globalAlpha = 0.28 + Math.sin(t * 1.8) * 0.04;
        px(ctx, x + 8, baseY - 26, 30, 14, '#ffd67a');
        ctx.globalAlpha = 1;
      }
    }
  };

  ART.school = {
    w: 58, h: 48,
    paint: function (g, w, h, opt) {
      shadow(g, w, h);
      // body
      px(g, 4, 22, 46, 24, CT.PAL.o);
      px(g, 5, 23, 44, 23, '#f4ead2');
      // wooden frame
      px(g, 5, 23, 2, 23, '#b98a52'); px(g, 47, 23, 2, 23, '#b98a52');
      px(g, 5, 33, 44, 2, '#b98a52');
      // roof
      gableRoof(g, 29, 8, 25, 14, '#6f5a70', '#54465a', '#8a7390');
      px(g, 5, 21, 48, 2, '#4a3a4a');
      // bell tower
      px(g, 24, 0, 11, 12, CT.PAL.o);
      px(g, 25, 1, 9, 10, '#e8dcc0');
      px(g, 27, 2, 5, 6, '#3a2f42');
      px(g, 28, 3, 3, 4, '#c9a24a');
      px(g, 22, 8, 15, 2, '#5b4a5a');
      // windows
      windowWarm(g, 10, 26, 9, 8, !!opt.night);
      windowWarm(g, 33, 26, 9, 8, !!opt.night);
      // door
      px(g, 22, 34, 10, 12, '#5a3c31'); px(g, 23, 35, 8, 11, '#8a5a44');
      // notice board
      px(g, 44, 30, 13, 14, CT.PAL.o);
      px(g, 45, 31, 11, 12, '#c9a97a');
      for (var i = 0; i < 3; i++) { px(g, 46 + i * 3, 33 + (i % 2), 3, 4, '#f6efd9'); }
      px(g, 44, 44, 12, 2, '#7a5a3a');
      // spear leaning
      px(g, 52, 26, 1, 18, '#9a7b52');
      px(g, 51, 23, 3, 3, '#c9ccd6');
      // steps
      px(g, 20, 45, 14, 2, '#c9b89a');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      // bell swing
      var sw = Math.sin(t * 2.2) * 1.2;
      px(ctx, x + 29 + Math.round(sw), baseY - h + 5, 1, 3, '#8a6a45');
      if (night) {
        ctx.globalAlpha = 0.18 + Math.sin(t * 2) * 0.03;
        px(ctx, x + 6, baseY - h + 22, 20, 16, '#ffd67a');
        px(ctx, x + 30, baseY - h + 22, 16, 16, '#ffd67a');
        ctx.globalAlpha = 1;
      }
    }
  };

  ART.castle = {
    w: 64, h: 58,
    paint: function (g, w, h, opt) {
      shadow(g, w, h);
      // side towers
      px(g, 4, 26, 16, 32, CT.PAL.o); px(g, 5, 27, 14, 31, '#f3e2ef');
      px(g, 44, 26, 16, 32, CT.PAL.o); px(g, 45, 27, 14, 31, '#f3e2ef');
      // keep
      px(g, 20, 20, 24, 38, CT.PAL.o); px(g, 21, 21, 22, 37, '#f7ecf4');
      // pastel stripes
      for (var i = 0; i < 5; i++) { px(g, 21, 24 + i * 7, 22, 1, '#e6c9dd'); }
      // cone roofs
      function cone(cx, top, base, hgt, c1, c2, c3) {
        for (var y = 0; y < hgt; y++) {
          var hw = Math.round((y / hgt) * base);
          px(g, cx - hw - 1, top + y, hw * 2 + 2, 1, CT.PAL.o);
        }
        for (var y2 = 0; y2 < hgt; y2++) {
          var hw2 = Math.round((y2 / hgt) * base);
          px(g, cx - hw2, top + y2, hw2 * 2, 1, (y2 % 3 === 2) ? c2 : c1);
          if (y2 % 3 === 0) px(g, cx - hw2, top + y2, hw2 * 2, 1, c3);
        }
      }
      cone(11, 8, 9, 18, '#c88fb8', '#a9739c', '#e3b0d0');
      cone(53, 8, 9, 18, '#c88fb8', '#a9739c', '#e3b0d0');
      cone(32, 0, 12, 20, '#b58fd0', '#9573b5', '#d3b0e8');
      // gate
      px(g, 25, 40, 14, 18, '#6b4a63');
      px(g, 26, 42, 12, 16, '#3a3140');
      px(g, 26, 42, 12, 2, '#8a6a80');
      // windows
      windowWarm(g, 8, 32, 7, 8, !!opt.night);
      windowWarm(g, 48, 32, 7, 8, !!opt.night);
      windowWarm(g, 28, 26, 8, 9, !!opt.night);
      // banner
      px(g, 20, 56, 24, 2, '#c9b89a');
      // candy dots
      for (var k = 0; k < 7; k++) px(g, 7 + k * 7, 55, 2, 2, k % 2 ? '#f0a0b8' : '#8fc7d0');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      // star flag
      var fx = x + 32, fy = baseY - h - 4;
      px(ctx, fx, fy, 1, 5, '#8a6a45');
      var a = 0.75 + Math.sin(t * 2.4) * 0.25;
      ctx.globalAlpha = a;
      CT.drawStar(ctx, fx - 2, fy - 5, '#f6d565');
      ctx.globalAlpha = 1;
      if (night) {
        ctx.globalAlpha = 0.2 + Math.sin(t * 1.4) * 0.04;
        px(ctx, x + 4, baseY - h + 26, 56, 26, '#ffd67a');
        ctx.globalAlpha = 1;
      }
    }
  };

  var artCache = {};
  function buildingImage(id) {
    if (!artCache[id]) {
      var art = ART[id];
      var c = CT.makeCanvas(art.w, art.h);
      var g = c.getContext('2d');
      art.paint(g, art.w, art.h, { night: false });
      artCache[id] = c;
    }
    return artCache[id];
  }
  // re-bake for night variant (different window glass) once needed
  var artCacheNight = {};
  function buildingImageNight(id) {
    if (!artCacheNight[id]) {
      var art = ART[id];
      var c = CT.makeCanvas(art.w, art.h);
      var g = c.getContext('2d');
      art.paint(g, art.w, art.h, { night: true });
      artCacheNight[id] = c;
    }
    return artCacheNight[id];
  }

  /* ================= props ================= */
  function drawTree(ctx, x, base, seed, night) {
    var hgt = 16 + (seed % 3) * 3;
    px(ctx, x - 1, base - hgt, 3, hgt, '#6b4a2f');
    px(ctx, x, base - hgt, 1, hgt, '#8a6340');
    var cy = base - hgt;
    // foliage blocks
    for (var i = 0; i < 5; i++) {
      var wRow = 4 + i * 1.6, yy = cy + i * 3;
      px(ctx, x - wRow / 2 - 1, yy - 1, wRow + 2, 4, CT.PAL.o);
    }
    for (var j = 0; j < 5; j++) {
      var wR = 4 + j * 1.6;
      px(ctx, x - wR / 2, cy + j * 3, wR, 3, j % 2 ? '#4f7f46' : '#5f9450');
      px(ctx, x - wR / 2, cy + j * 3, Math.max(1, wR / 3), 1, '#79ad63');
    }
    if (night) { ctx.globalAlpha = 0.15; px(ctx, x - 5, cy, 10, hgt, '#2a3a60'); ctx.globalAlpha = 1; }
  }

  function drawBush(ctx, x, base) {
    px(ctx, x - 7, base - 6, 14, 6, CT.PAL.o);
    px(ctx, x - 6, base - 5, 12, 5, '#5f9450');
    px(ctx, x - 5, base - 6, 8, 2, '#7bb062');
  }

  function drawRock(ctx, x, base) {
    px(ctx, x - 5, base - 4, 10, 4, CT.PAL.o);
    px(ctx, x - 4, base - 3, 8, 3, '#a49aa6');
    px(ctx, x - 3, base - 4, 4, 1, '#c0b6c2');
    px(ctx, x - 4, base - 1, 3, 1, '#7d7484');
  }

  function drawFlower(ctx, x, base, c) {
    px(ctx, x, base - 3, 1, 3, '#4f8a3a');
    px(ctx, x - 1, base - 5, 3, 2, c);
    px(ctx, x, base - 6, 1, 1, '#f6efd9');
  }

  function drawLamp(ctx, x, base, t, night) {
    px(ctx, x - 1, base - 26, 3, 26, '#3f3a4a');
    px(ctx, x - 3, base - 29, 7, 4, '#4a4454');
    px(ctx, x - 2, base - 33, 5, 5, night ? '#ffe1a0' : '#d6d2dc');
    px(ctx, x - 2, base - 33, 5, 1, '#8a8494');
    if (night) {
      ctx.globalAlpha = 0.16 + Math.sin(t * 2 + x) * 0.02;
      px(ctx, x - 12, base - 44, 24, 22, '#ffd67a');
      ctx.globalAlpha = 1;
    }
  }

  function drawMailbox(ctx, x, base) {
    px(ctx, x, base - 10, 2, 10, '#7a5a3a');
    px(ctx, x - 4, base - 16, 10, 7, '#c05a4a');
    px(ctx, x - 4, base - 16, 10, 2, '#d9776a');
    px(ctx, x - 4, base - 16, 10, 7, 'rgba(0,0,0,0)');
    px(ctx, x - 1, base - 13, 4, 2, '#7a3a30');
  }

  function drawCampfire(ctx, x, base, t, night) {
    px(ctx, x - 6, base - 1, 12, 2, '#5a4030');
    px(ctx, x - 4, base - 2, 7, 2, '#8a5a3a');
    var f = Math.sin(t * 9) * 0.5;
    px(ctx, x - 2, base - 7 + f, 5, 6, '#e8756a');
    px(ctx, x - 1, base - 9 + f, 3, 4, '#f6b25e');
    px(ctx, x, base - 10 + f, 1, 2, '#ffe6a5');
    for (var i = 0; i < 3; i++) {
      var p = (t * 0.6 + i * 0.33) % 1;
      ctx.globalAlpha = 0.7 * (1 - p);
      px(ctx, x - 1 + Math.sin(p * 8 + i) * 2, base - 10 - p * 12, 1, 1, '#f6b25e');
      ctx.globalAlpha = 1;
    }
    if (night) {
      ctx.globalAlpha = 0.18;
      px(ctx, x - 22, base - 26, 44, 26, '#ff9c5a');
      ctx.globalAlpha = 1;
    }
  }

  function drawBunting(ctx, x1, x2, y, t) {
    var n = Math.max(3, Math.round((x2 - x1) / 10));
    for (var i = 0; i <= n; i++) {
      var x = x1 + (x2 - x1) * (i / n);
      var sag = Math.sin((i / n) * Math.PI) * 4;
      px(ctx, x, y + sag, 1, 1, '#5b4a42');
      var cols = ['#c05a4a', '#f3e7cf', '#7fa7c4', '#f4cd58'];
      px(ctx, x - 1, y + sag + 1, 3, 3, cols[i % 4]);
      px(ctx, x - 1, y + sag + 3, 2, 1, cols[i % 4]);
    }
  }

  /* ================= villager ================= */
  function Villager(def, x) {
    this.def = def;
    this.x = x;
    this.y = 0;
    this.dir = Math.random() > 0.5 ? 1 : -1;
    this.act = 'walk';
    this.timer = 1 + Math.random() * 2;
    this.t = Math.random() * 10;
    this.bob = 0;
    this.animT = Math.random() * 6;
    this.homeX = x;
    this.sleepy = 0;
  }
  Villager.prototype.update = function (dt, world) {
    this.t += dt;
    this.animT += dt;
    this.timer -= dt;
    var sp = this.def.speed;
    if (this.act === 'walk') {
      this.x += this.dir * sp * dt;
      this.bob = (Math.sin(this.animT * 9) > 0) ? 0 : 1;
      if (this.x < 10) { this.x = 10; this.dir = 1; }
      if (this.x > world.w - 10) { this.x = world.w - 10; this.dir = -1; }
      if (this.timer <= 0) {
        var acts = this.def.acts || ['walk'];
        this.act = acts[(Math.random() * acts.length) | 0];
        this.bob = 0;
        this.timer = 1.6 + Math.random() * 2.6;
        if (this.act === 'talk') world.onBubble && world.onBubble(this);
        if (this.act === 'sasumata' && Math.random() < 0.5) world.onBubble && world.onBubble(this);
      }
    } else {
      this.bob = this.act === 'eat' ? (Math.sin(this.animT * 6) > 0 ? 0 : 1) : 0;
      if (this.timer <= 0) {
        this.act = 'walk';
        this.timer = 1.4 + Math.random() * 2.4;
        if (Math.random() < 0.45) this.dir *= -1;
      }
      if (this.act === 'sweep' && Math.random() < dt * 6) {
        world.spawnDust(this.x + (this.dir > 0 ? 8 : -8), world.groundY - 1);
      }
    }
  };
  Villager.prototype.draw = function (ctx, t, groundY) {
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#241c2c';
    ctx.beginPath();
    ctx.ellipse(Math.round(this.x), groundY, 6, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    CT.drawChar(ctx, this.def.sprite, Math.round(this.x), groundY, this.dir < 0, this.act, t, this.bob);
  };

  /* ================= scene ================= */
  function Scene(state) {
    this.state = state;
    this.VW = 480; this.VH = 100;
    this.camX = 0; this.camTarget = 0; this.camDrag = null;
    this.t = 0;
    this.particles = [];
    this.villagers = [];
    this.buildings = [];       // {id, x, w, h, def}
    this.props = [];
    this.worldW = 600;
    this.groundY = 74;
    this.night = false;
    this.onBubble = null;
    this.onSpark = null;
    this.layout(true);
  }

  Scene.prototype.setSize = function (VW, VH) {
    this.VW = VW; this.VH = VH;
    this.groundY = Math.round(VH - Math.min(30, Math.max(22, VH * 0.26)));
    this.layout(true);
  };

  Scene.prototype.layout = function (rebuild) {
    var st = this.state;
    var unlocked = CT.BUILDINGS.filter(function (b) { return st.cleaned >= b.need; });
    if (!unlocked.length) unlocked = [CT.BUILDINGS[0]];
    var pad = 20, gap = 16;
    var total = pad * 2;
    unlocked.forEach(function (b) { total += ART[b.id].w + gap; });
    total -= gap;
    this.worldW = Math.max(this.VW, total);
    var x = Math.max(pad, (this.worldW - (total - pad * 2)) / 2 + pad);
    x = pad + Math.max(0, (this.worldW - total) / 2);
    this.buildings = [];
    var self = this;
    unlocked.forEach(function (b) {
      var art = ART[b.id];
      self.buildings.push({ id: b.id, def: b, x: x, w: art.w, h: art.h, cx: x + art.w / 2 });
      x += art.w + gap;
    });

    // props: trees & bushes at both ends and between buildings
    var props = [];
    props.push({ type: 'rock', x: 14 });
    props.push({ type: 'rock', x: this.worldW - 40 });
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (i > 0) {
        var prev = this.buildings[i - 1];
        var mid = (prev.x + prev.w + b.x) / 2;
        if (b.x - (prev.x + prev.w) > 24) props.push({ type: 'tree', x: mid, seed: i });
      }
    }
    props.push({ type: 'tree', x: 8, seed: 2 });
    props.push({ type: 'bush', x: 18 });
    props.push({ type: 'tree', x: this.worldW - 8, seed: 5 });
    if (this.stream) props.push({ type: 'flower', x: this.worldW - 22, c: '#f0a0b8' });
    // campfire near the middle
    var mid = this.buildings[Math.floor(this.buildings.length / 2)];
    props.push({ type: 'campfire', x: mid.x + mid.w + 8 });
    // lamps from stage 3
    if (CT.stageOf(st) >= 3) {
      props.push({ type: 'lamp', x: 26 });
      props.push({ type: 'lamp', x: this.worldW - 26 });
    }
    if (st.cleaned >= 2) props.push({ type: 'mailbox', x: this.buildings[0].x - 14 });
    props.push({ type: 'flower', x: 14, c: '#f4cd58' });
    props.push({ type: 'flower', x: this.buildings[0].x + 6, c: '#8fc7d0' });
    props.sort(function (a, b) { return a.x - b.x; });
    this.props = props;

    if (this.worldW > this.VW) {
      this.camX = (this.worldW - this.VW) * 0.5;
      this.camTarget = this.camX;
    } else {
      this.camX = (this.worldW - this.VW) / 2;
      this.camTarget = this.camX;
    }

    this.syncVillagers(true);
  };

  Scene.prototype.syncVillagers = function (rebuild) {
    var st = this.state;
    var want = [];
    CT.CHAR_ORDER.forEach(function (cid) {
      var ch = CT.CHARS[cid];
      var b = null;
      for (var i = 0; i < CT.BUILDINGS.length; i++) if (CT.BUILDINGS[i].id === ch.house) b = CT.BUILDINGS[i];
      if (b && st.cleaned >= b.need) want.push(ch);
    });
    if (!want.length) want = [CT.CHARS.chiikawa];
    if (rebuild) {
      var self = this;
      this.villagers = want.map(function (ch, i) {
        var x = 40 + i * ((self.worldW - 80) / Math.max(1, want.length));
        var v = new Villager(ch, x);
        v.dir = i % 2 ? -1 : 1;
        return v;
      });
      return;
    }
    // add newly unlocked only
    var have = this.villagers.map(function (v) { return v.def.id; });
    var self2 = this;
    want.forEach(function (ch) {
      if (have.indexOf(ch.id) < 0) {
        var v = new Villager(ch, 20 + Math.random() * (self2.worldW - 40));
        self2.villagers.push(v);
      }
    });
  };

  Scene.prototype.spawnDust = function (x, y) {
    this.particles.push({ type: 'dust', x: x, y: y, vx: (Math.random() - 0.5) * 8, vy: -6 - Math.random() * 6, life: 0.6, max: 0.6 });
  };

  Scene.prototype.spawnItem = function (cat, fromTop) {
    this.particles.push({
      type: 'item', cat: cat || 'doc',
      x: 10 + Math.random() * (this.worldW - 20),
      y: fromTop ? -10 : (Math.random() * -20),
      vy: 10 + Math.random() * 14, vx: (Math.random() - 0.5) * 6,
      life: 6, max: 6, sway: Math.random() * 6.28
    });
  };

  Scene.prototype.spawnHearts = function (x, y) {
    for (var i = 0; i < 3; i++) {
      this.particles.push({ type: 'heart', x: x + (Math.random() - 0.5) * 8, y: y, vx: (Math.random() - 0.5) * 5, vy: -8 - Math.random() * 6, life: 1.1, max: 1.1 });
    }
  };

  Scene.prototype.spawnSparkles = function (x, y, n) {
    for (var i = 0; i < (n || 8); i++) {
      this.particles.push({ type: 'spark', x: x, y: y, vx: (Math.random() - 0.5) * 26, vy: -8 - Math.random() * 18, life: 0.8, max: 0.8 });
    }
  };

  Scene.prototype.update = function (dt) {
    this.t += dt;
    var hour = new Date().getHours();
    this.night = (hour >= 19 || hour < 6);
    this.syncVillagers(false);
    var world = this;
    this.villagers.forEach(function (v) { v.update(dt, world); });

    // camera drift + clamp
    if (this.worldW > this.VW) {
      if (this.camDrag === null) {
        if (this.t - (this._lastPan || 0) > 9) {
          this._lastPan = this.t;
          this.camTarget = Math.random() * (this.worldW - this.VW);
        }
        this.camX += (this.camTarget - this.camX) * Math.min(1, dt * 0.55);
      }
      this.camX = Math.max(0, Math.min(this.worldW - this.VW, this.camX));
    } else this.camX = (this.worldW - this.VW) / 2;

    // particles
    var out = [];
    for (var i = 0; i < this.particles.length; i++) {
      var p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) continue;
      if (p.type === 'item') {
        p.sway += dt * 3;
        p.x += (p.vx + Math.sin(p.sway) * 6) * dt;
        p.y += p.vy * dt;
        if (p.y > this.groundY - 8) {
          this.spawnSparkles(p.x, this.groundY - 3, 4);
          this.sparkGain && this.sparkGain(p.cat);
          continue;
        }
      } else {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.type === 'dust') p.vy += 18 * dt;
        if (p.type === 'spark') p.vy += 40 * dt;
        if (p.type === 'heart') p.vy += 8 * dt;
        if (p.type === 'firefly') {
          p.x += Math.sin(p.life * 3) * 6 * dt;
        }
      }
      out.push(p);
    }
    this.particles = out;

    // ambient: leaves at day, fireflies at night
    if (Math.random() < dt * (this.night ? 2.5 : 0.8)) {
      if (this.night) this.particles.push({ type: 'firefly', x: Math.random() * this.worldW, y: this.groundY - 10 - Math.random() * 26, vx: 2, vy: 0, life: 4 + Math.random() * 3, max: 7 });
      else this.particles.push({ type: 'dust', x: Math.random() * this.worldW, y: -2, vx: 3, vy: 3, life: 4, max: 4 });
    }
  };

  Scene.prototype.drawSky = function (ctx) {
    var g = ctx.createLinearGradient(0, 0, 0, this.groundY);
    var night = this.night;
    if (night) {
      g.addColorStop(0, 'rgba(40,48,86,0.00)');
      g.addColorStop(0.65, 'rgba(56,64,104,0.24)');
      g.addColorStop(1, 'rgba(84,92,132,0.40)');
    } else {
      g.addColorStop(0, 'rgba(150,200,235,0.00)');
      g.addColorStop(0.62, 'rgba(178,216,240,0.12)');
      g.addColorStop(1, 'rgba(206,232,246,0.22)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.VW, this.groundY);

    // slow clouds (parallax)
    var t = this.t * 2.2;
    for (var i = 0; i < 4; i++) {
      var cw = 26 + i * 12;
      var cx = ((i * 173 + t) % (this.worldW + 200)) - 100 - this.camX * 0.25;
      CT.drawCloud(ctx, cx, 8 + (i % 3) * 9, cw, night ? 0.06 : 0.13);
    }
    // birds during the day
    if (!night) {
      for (var b = 0; b < 2; b++) {
        var bx = ((this.t * (6 + b * 2) + b * 140) % (this.worldW + 120)) - 40 - this.camX * 0.4;
        var by = 10 + b * 8 + Math.sin(this.t * 2 + b) * 1.5;
        var flap = Math.sin(this.t * 8 + b * 2) > 0 ? 1 : 0;
        px(ctx, bx, by, 1, 1, '#4a4454');
        px(ctx, bx - 1, by - flap, 1, 1, '#4a4454');
        px(ctx, bx + 1, by - flap, 1, 1, '#4a4454');
      }
    }
  };

  Scene.prototype.drawGround = function (ctx) {
    var gy = this.groundY, H = this.VH, W = this.VW;
    var stage = CT.stageOf(this.state);
    // dirt
    var g = ctx.createLinearGradient(0, gy + 6, 0, H);
    g.addColorStop(0, '#7d5747'); g.addColorStop(1, '#5b3f34');
    ctx.fillStyle = g;
    ctx.fillRect(0, gy + 6, W, H - gy - 6);
    // stones
    for (var i = 0; i < 60; i++) {
      var sx = (i * 37 + 11) % W, sy = gy + 8 + ((i * 23) % Math.max(1, (H - gy - 10)));
      var c = i % 3 === 0 ? '#4a3229' : (i % 3 === 1 ? '#9a7360' : '#6b4a3a');
      px(ctx, sx, sy, i % 5 === 0 ? 3 : 2, 1, c);
    }
    // sidewalk
    px(ctx, 0, gy, W, 7, '#cfd2cb');
    px(ctx, 0, gy, W, 1, '#e6e9e1');
    px(ctx, 0, gy + 6, W, 1, '#a9ab9f');
    for (var t = 0; t < W; t += 12) {
      px(ctx, t + ((this.camX * -1) % 12), gy + 1, 1, 5, 'rgba(120,124,116,0.35)');
    }
    // grass tufts along the curb
    for (var k = 0; k < Math.floor(W / 9); k++) {
      var gx = (k * 9 + 4) % W;
      if ((k * 7) % 3 === 0) { px(ctx, gx, gy - 1, 1, 1, '#6faa54'); }
      if ((k * 5) % 4 === 0) { px(ctx, gx + 2, gy - 1, 1, 1, '#5f9450'); }
    }
    if (stage >= 2) {
      // paver accents
      for (var p = 0; p < Math.floor(W / 26); p++) {
        px(ctx, (p * 26 + 8) % W, gy + 3, 8, 1, 'rgba(150,152,142,0.5)');
      }
    }
  };

  Scene.prototype.draw = function (ctx) {
    var self = this;
    ctx.clearRect(0, 0, this.VW, this.VH);
    this.drawSky(ctx);

    ctx.save();
    ctx.translate(-Math.round(this.camX), 0);

    this.drawGround(ctx);

    // props behind buildings
    this.props.forEach(function (p) {
      if (p.type === 'tree') drawTree(ctx, p.x, self.groundY + 1, p.seed || 0, self.night);
      else if (p.type === 'bush') drawBush(ctx, p.x, self.groundY + 1);
      else if (p.type === 'rock') drawRock(ctx, p.x, self.groundY + 1);
    });

    // bunting between buildings (stage 2+)
    if (CT.stageOf(this.state) >= 2) {
      for (var i = 1; i < this.buildings.length; i++) {
        var a = this.buildings[i - 1], b = this.buildings[i];
        var y = this.groundY - Math.min(a.h, b.h) - 4;
        drawBunting(ctx, a.x + a.w - 4, b.x + 4, y, this.t);
      }
    }

    // buildings
    this.buildings.forEach(function (b) {
      var img = self.night ? buildingImageNight(b.id) : buildingImage(b.id);
      ctx.drawImage(img, Math.round(b.x), Math.round(self.groundY - b.h));
      ART[b.id].live(ctx, Math.round(b.x), self.groundY, b.w, b.h, self.t, self.night);
    });

    // front props
    this.props.forEach(function (p) {
      if (p.type === 'lamp') drawLamp(ctx, p.x, self.groundY + 1, self.t, self.night);
      else if (p.type === 'mailbox') drawMailbox(ctx, p.x, self.groundY + 1);
      else if (p.type === 'campfire') drawCampfire(ctx, p.x, self.groundY + 1, self.t, self.night);
      else if (p.type === 'flower') drawFlower(ctx, p.x, self.groundY + 1, p.c || '#f0a0b8');
    });

    // villagers (sorted by x for slight depth)
    this.villagers.slice().sort(function (a, b) { return a.x - b.x; }).forEach(function (v) {
      v.draw(ctx, self.t, self.groundY);
    });

    // particles
    this.particles.forEach(function (p) {
      var a = Math.max(0, Math.min(1, p.life / p.max));
      ctx.globalAlpha = a;
      if (p.type === 'item') CT.drawFileIcon(ctx, p.cat, p.x - 3, p.y);
      else if (p.type === 'dust') px(ctx, p.x, p.y, 1, 1, '#e6dfd2');
      else if (p.type === 'spark') CT.drawStar(ctx, p.x, p.y, '#ffe9a3');
      else if (p.type === 'heart') CT.drawHeart(ctx, p.x, p.y, '#f07a90');
      else if (p.type === 'firefly') px(ctx, p.x, p.y, 1, 1, '#ffe9a3');
      ctx.globalAlpha = 1;
    });

    ctx.restore();
  };

  /* hit tests in screen space (virtual units) */
  Scene.prototype.hitVillager = function (vx, vy) {
    var wx = vx + this.camX;
    for (var i = this.villagers.length - 1; i >= 0; i--) {
      var v = this.villagers[i];
      if (Math.abs(wx - v.x) < 8 && vy > this.groundY - 16 && vy < this.groundY + 2) return v;
    }
    return null;
  };

  Scene.prototype.hitBuilding = function (vx, vy) {
    var wx = vx + this.camX;
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (wx > b.x && wx < b.x + b.w && vy > this.groundY - b.h && vy < this.groundY + 2) return b;
    }
    return null;
  };

  CT.Scene = Scene;
  CT.ART = ART;
})(window.CT);
