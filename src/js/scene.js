/* 치이카와 도트마을 — world scene (buildings, props, villagers, particles) */
window.CT = window.CT || {};
(function (CT) {
  'use strict';
  var px = function (g, x, y, w, h, c) { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  var OUT = '#3a2f42';

  var ART = {};

  function shadow(g, w, h) {
    g.globalAlpha = 0.2; g.fillStyle = '#241c2c';
    g.beginPath(); g.ellipse(w / 2, h - 1.5, w * 0.46, 3, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
  }

  /* gable roof: triangle built row by row with a hard outline */
  function gableRoof(g, cx, top, half, hgt, col, colDark, colLight) {
    for (var y = 0; y < hgt; y++) {
      var hw = Math.round((y / hgt) * half);
      px(g, cx - hw - 1, top + y, hw * 2 + 2, 1, OUT);
    }
    for (var y2 = 0; y2 < hgt; y2++) {
      var hw2 = Math.round((y2 / hgt) * half);
      px(g, cx - hw2, top + y2, hw2 * 2, 1, (y2 % 5 === 4) ? colDark : col);
      if (y2 % 5 === 0) px(g, cx - hw2, top + y2, hw2 * 2, 1, colLight);
      // shingle notches
      if (y2 % 5 === 2) {
        for (var xx = -hw2 + 3; xx < hw2; xx += 6) px(g, cx + xx, top + y2, 3, 1, colDark);
      }
    }
  }

  /* hip roof (trapezoid), used by the ramen shop */
  function hipRoof(g, cx, top, halfTop, halfBase, hgt, col, colDark, colLight) {
    for (var y = 0; y < hgt; y++) {
      var hw = Math.round(halfTop + (halfBase - halfTop) * (y / hgt));
      px(g, cx - hw - 1, top + y, hw * 2 + 2, 1, OUT);
    }
    for (var y2 = 0; y2 < hgt; y2++) {
      var hw2 = Math.round(halfTop + (halfBase - halfTop) * (y2 / hgt));
      px(g, cx - hw2, top + y2, hw2 * 2, 1, (y2 % 4 === 3) ? colDark : col);
      for (var xx = -hw2 + 2; xx < hw2; xx += 5) px(g, cx + xx, top + y2, 2, 1, colLight);
    }
  }

  function winWarm(g, x, y, w, h, night, frame) {
    frame = frame || '#5a4038';
    px(g, x - 1, y - 1, w + 2, h + 2, frame);
    px(g, x, y, w, h, night ? '#ffd67a' : '#cbe6f0');
    px(g, x, y, w, 1, night ? '#fff0b8' : '#eaf7fc');
    px(g, x, y, 1, h, night ? '#fff0b8' : '#eaf7fc');
    px(g, x + Math.floor(w / 2), y, 1, h, frame);
    px(g, x, y + Math.floor(h / 2), w, 1, frame);
    px(g, x - 1, y + h, w + 2, 1, '#8a7a68');
  }

  /* sunken clock-ish round window */
  function roundWin(g, cx, cy, r, night) {
    for (var y = -r; y <= r; y++) {
      var hw = Math.round(Math.sqrt(Math.max(0, r * r - y * y)));
      px(g, cx - hw, cy + y, hw * 2 + 1, 1, night ? '#ffd67a' : '#cbe6f0');
    }
    px(g, cx - r, cy - 1, 1, 2, '#5a4038');
    px(g, cx + r, cy - 1, 1, 2, '#5a4038');
  }

  /* ---------------- 치이카와의 작은 집 ---------------- */
  ART.house = {
    w: 56, h: 48,
    paint: function (g, w, h, night) {
      shadow(g, w, h);
      // wall
      px(g, 4, 19, 48, 27, OUT);
      px(g, 5, 20, 46, 25, '#f3e5c9');
      px(g, 5, 20, 46, 2, '#fbf1dc');
      px(g, 5, 41, 46, 4, '#e2cfae');
      // corner timber
      px(g, 5, 20, 1, 25, '#d3bb96'); px(g, 50, 20, 1, 25, '#d3bb96');
      px(g, 5, 30, 46, 1, 'rgba(150,120,90,0.28)');
      // roof
      gableRoof(g, 28, 0, 29, 20, '#a3534a', '#7f3b36', '#c47461');
      px(g, 0, 18, 56, 3, '#5b3a3a');
      px(g, 0, 18, 56, 1, '#7d5450');
      px(g, 5, 21, 46, 2, 'rgba(110,70,60,0.16)');
      // chimney + bricks
      px(g, 39, 2, 9, 15, OUT);
      px(g, 40, 3, 7, 13, '#86706f');
      px(g, 40, 3, 7, 1, '#a08a89');
      for (var by = 5; by < 15; by += 3) px(g, 40, by, 7, 1, '#6e5a5a');
      px(g, 39, 2, 9, 2, '#5c4d4d');
      // door
      px(g, 20, 29, 14, 18, OUT);
      px(g, 21, 30, 12, 17, '#8a5a44');
      px(g, 21, 30, 12, 2, '#a5705a');
      px(g, 21, 38, 12, 1, '#754a38');
      px(g, 30, 38, 2, 2, '#f3cd78');
      px(g, 19, 46, 16, 2, '#c8bfb0');
      // window with flower box
      winWarm(g, 37, 25, 10, 10, !!night);
      px(g, 36, 36, 12, 3, '#8a6a45');
      px(g, 37, 35, 3, 1, '#f0a0b8');
      px(g, 41, 35, 3, 1, '#f4cd58');
      // wall lamp by the door
      px(g, 17, 26, 2, 4, '#6a5a4a');
      px(g, 16, 30, 4, 3, '#ffd98a');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      for (var i = 0; i < 3; i++) {
        var p = ((t * 0.3 + i * 0.33) % 1);
        var sy = baseY - h + 2 - p * 18;
        var sx = x + 43 + Math.sin(p * 6 + i) * 2 + p * 5;
        ctx.globalAlpha = 0.42 * (1 - p);
        px(ctx, sx, sy, 2 + (p > 0.55 ? 1 : 0), 2, '#efeaf2');
        ctx.globalAlpha = 1;
      }
      if (night) {
        ctx.globalAlpha = 0.2 + Math.sin(t * 1.6) * 0.03;
        px(ctx, x + 32, baseY - h + 20, 20, 20, '#ffd67a');
        ctx.globalAlpha = 1;
      }
    }
  };

  /* ---------------- 하치와레의 동굴 집 ---------------- */
  ART.cave = {
    w: 58, h: 48,
    paint: function (g, w, h, night) {
      shadow(g, w, h);
      var base = 46, top = 8;
      // rock dome
      for (var y = 0; y < base - top; y++) {
        var t2 = y / (base - top);
        var hw = Math.round(26 * Math.sqrt(Math.min(1, t2 * 1.6)));
        px(g, 29 - hw - 1, top + y, hw * 2 + 2, 1, OUT);
      }
      for (var yy = 0; yy < base - top; yy++) {
        var t = yy / (base - top);
        var hw2 = Math.round(26 * Math.sqrt(Math.min(1, t * 1.6)));
        px(g, 29 - hw2, top + yy, hw2 * 2, 1, yy < 5 ? '#a9a5b0' : '#8f8b95');
      }
      // rock texture
      var blocks = [[8, 16, 9, 6], [19, 12, 12, 5], [34, 15, 10, 7], [12, 26, 11, 6], [26, 24, 13, 5], [41, 28, 10, 6], [7, 36, 13, 7], [24, 34, 9, 6]];
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        px(g, b[0], b[1], b[2], 1, '#7c7883');
        px(g, b[0], b[1], 1, b[3], '#7c7883');
        px(g, b[0], b[1] + b[3] - 1, b[2], 1, '#a09ca7');
      }
      // cave mouth (arch)
      var aw = 20, cx = 28, mt = 22, mb = 46;
      var widths = [5, 8, 9, 10, 10, 10];
      for (var r = 0; r < 6; r++) px(g, cx - widths[r], mt + r, widths[r] * 2 + 1, 1, OUT);
      for (var r2 = 0; r2 < 6; r2++) px(g, cx - widths[r2] + 1, mt + r2, widths[r2] * 2 - 1, 1, '#5c5764');
      px(g, cx - aw / 2, mt + 6, aw + 1, mb - mt - 6, '#2b2430');
      px(g, cx - aw / 2 + 1, mt + 6, aw - 1, mb - mt - 6, '#332b3a');
      // warm interior light
      px(g, cx - 5, mb - 9, 10, 8, '#4a3a44');
      px(g, cx - 3, mb - 7, 6, 5, '#6b4a46');
      px(g, cx - 1, mb - 5, 2, 2, '#ffd98a');
      // blue cloth door
      px(g, cx - 8, mt + 3, 16, 3, '#7fa7c4');
      for (var k = 0; k < 4; k++) px(g, cx - 8 + k * 4, mt + 6, 3, 4, '#6f97b4');
      // sign post
      px(g, 44, 34, 2, 12, '#7a5a3a');
      px(g, 38, 28, 13, 8, OUT);
      px(g, 39, 29, 11, 6, '#c9a06a');
      px(g, 41, 31, 7, 1, '#7a5a3a');
      px(g, 41, 33, 5, 1, '#7a5a3a');
      // fishing rod
      px(g, 52, 26, 1, 18, '#8a6a45');
      px(g, 52, 26, 4, 1, '#8a6a45');
      px(g, 55, 26, 1, 4, '#8a6a45');
      // grass
      px(g, 4, 42, 1, 4, '#5f8a4f'); px(g, 6, 43, 1, 3, '#6faa54');
      px(g, 51, 43, 1, 3, '#5f8a4f'); px(g, 3, 45, 2, 1, '#4f7f46');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      // flag on the rock
      var bx = x + 46, by = baseY - h + 6;
      px(ctx, bx, by, 1, 12, '#5a4a3a');
      for (var i = 0; i < 7; i++) {
        var wob = Math.sin(t * 3 + i * 0.6) * 1.4;
        px(ctx, bx + 1 + i, by + 1 + Math.round(wob), 1, 6 - Math.round(Math.abs(wob)), '#7fa7c4');
      }
      // lantern by the mouth
      px(ctx, x + 16, baseY - 20, 1, 8, '#6a5a4a');
      ctx.globalAlpha = (night ? 0.55 : 0.24) + Math.sin(t * 2.2) * 0.05;
      px(ctx, x + 13, baseY - 14, 8, 7, '#ffcf6e');
      ctx.globalAlpha = 1;
      px(ctx, x + 14, baseY - 15, 6, 1, '#5a4a3a');
      px(ctx, x + 16, baseY - 12, 2, 2, '#fff0c0');
    }
  };

  /* ---------------- 라면집 랑(郎) ---------------- */
  ART.ramen = {
    w: 60, h: 50,
    paint: function (g, w, h, night) {
      shadow(g, w, h);
      // body
      px(g, 4, 15, 52, 31, OUT);
      px(g, 5, 16, 50, 30, '#efe6d2');
      px(g, 5, 16, 50, 2, '#f9f2e2');
      px(g, 5, 40, 50, 6, '#e3d4b8');
      // wooden frame
      px(g, 5, 16, 2, 30, '#a5835c');
      px(g, 53, 16, 2, 30, '#a5835c');
      px(g, 5, 28, 50, 2, '#a5835c');
      // roof (hip)
      hipRoof(g, 30, 2, 22, 30, 13, '#6f5f55', '#54463f', '#8a7869');
      px(g, 0, 14, 60, 2, '#4a3d38');
      // noren curtain
      px(g, 17, 16, 26, 12, '#a83f36');
      for (var i = 0; i < 4; i++) {
        px(g, 17 + i * 6.5, 16, 6, 12, '#b8493f');
        px(g, 17 + i * 6.5, 16, 6, 1, '#d46054');
        px(g, 17 + i * 6.5 + 5, 16, 1, 12, '#7d2c26');
      }
      px(g, 25, 18, 10, 8, '#f7e6d0');
      px(g, 27, 20, 6, 1, '#b8493f');
      px(g, 27, 22, 4, 1, '#b8493f');
      // opening + counter
      px(g, 18, 28, 24, 18, '#2f2a33');
      px(g, 19, 29, 22, 17, '#3d3540');
      px(g, 19, 29, 22, 1, '#544a58');
      px(g, 19, 38, 22, 3, '#8a6a45');
      px(g, 19, 38, 22, 1, '#a5835c');
      px(g, 21, 33, 6, 3, '#f3e4c4'); px(g, 23, 33, 2, 1, '#d9776a');  // bowl
      px(g, 31, 32, 4, 4, '#e8d8b8');
      // side window
      winWarm(g, 44, 30, 8, 8, !!night);
      // lanterns
      px(g, 8, 18, 7, 9, OUT); px(g, 9, 19, 5, 7, '#e8756a');
      px(g, 9, 19, 5, 1, '#ff9c8c'); px(g, 11, 22, 1, 2, '#a8443a');
      // menu board standing outside
      px(g, 46, 36, 2, 10, '#7a5a3a');
      px(g, 42, 26, 14, 11, OUT);
      px(g, 43, 27, 12, 9, '#f6efd9');
      px(g, 45, 29, 8, 1, '#8a6a4a');
      px(g, 45, 31, 8, 1, '#c05a4a');
      px(g, 45, 33, 6, 1, '#8a6a4a');
      // step
      px(g, 16, 46, 28, 2, '#c9b89a');
      // potted plant
      px(g, 9, 42, 6, 5, '#a5674a'); px(g, 10, 42, 4, 1, '#c98a68');
      px(g, 10, 39, 4, 3, '#5f9450');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      for (var i = 0; i < 4; i++) {
        var p = ((t * 0.36 + i * 0.26) % 1);
        ctx.globalAlpha = 0.4 * (1 - p);
        px(ctx, x + 14 + Math.sin(p * 7 + i * 2) * 2, baseY - h + 0 - p * 18, 3, 3, '#f3efe8');
        px(ctx, x + 44 + Math.sin(p * 6 + i) * 2, baseY - h + 2 - p * 14, 2, 2, '#f3efe8');
        ctx.globalAlpha = 1;
      }
      var gl = (night ? 0.4 : 0.2) + Math.sin(t * 2.5) * 0.05;
      ctx.globalAlpha = gl;
      px(ctx, x + 2, baseY - h + 12, 20, 22, '#ffb066');
      px(ctx, x + 40, baseY - h + 24, 18, 16, '#ffb066');
      ctx.globalAlpha = 1;
      // noren sway
      var s = Math.sin(t * 1.6) > 0 ? 1 : 0;
      px(ctx, x + 17 + s, baseY - h + 26, 26, 1, 'rgba(120,40,34,0.5)');
    }
  };

  /* ---------------- 요로이상 가판대 ---------------- */
  ART.stand = {
    w: 52, h: 38,
    paint: function (g, w, h, night) {
      shadow(g, w, h);
      // back frame
      px(g, 3, 10, 46, 28, OUT);
      px(g, 4, 11, 44, 26, '#d9c39c');
      px(g, 4, 11, 44, 2, '#e8d5b2');
      // shelf of goods
      px(g, 7, 14, 15, 7, '#b98a52'); px(g, 8, 15, 13, 5, '#cfa268');
      for (var f = 0; f < 4; f++) { px(g, 8 + f * 3, 12, 2, 3, f % 2 ? '#e8983f' : '#d9776a'); }
      px(g, 27, 14, 16, 7, '#b98a52'); px(g, 28, 15, 14, 5, '#cfa268');
      px(g, 30, 12, 5, 3, '#f4cd58'); px(g, 37, 12, 4, 3, '#8fbf7f');
      // poles
      px(g, 4, 6, 2, 32, '#7a5a3a'); px(g, 46, 6, 2, 32, '#7a5a3a');
      // awning
      px(g, 1, 3, 50, 2, '#5b3a3a');
      for (var i = 0; i < 8; i++) px(g, 2 + i * 6, 5, 6, 7, i % 2 ? '#f6ecd8' : '#c05a4a');
      px(g, 2, 12, 48, 1, '#5b3a3a');
      for (var s = 0; s < 8; s++) px(g, 2 + s * 6, 13, 6, 2, s % 2 ? '#f6ecd8' : '#c05a4a');
      // counter
      px(g, 2, 26, 48, 10, OUT);
      px(g, 3, 27, 46, 9, '#b98a52');
      px(g, 3, 27, 46, 2, '#d4a96e');
      px(g, 3, 33, 46, 3, '#8a6a45');
      // goods on counter
      px(g, 7, 22, 12, 5, '#8a6a45'); px(g, 8, 23, 10, 3, '#a37d51');
      for (var f2 = 0; f2 < 3; f2++) { px(g, 9 + f2 * 3, 21, 2, 2, '#e8983f'); px(g, 9 + f2 * 3, 20, 1, 1, '#f6b25e'); }
      px(g, 33, 22, 8, 5, '#8a6a45'); px(g, 34, 22, 6, 1, '#c9a97a');
      // hanging sign
      px(g, 25, 16, 14, 7, OUT);
      px(g, 26, 17, 12, 5, '#f6efd9');
      px(g, 28, 19, 8, 1, '#c05a4a');
      // barrel
      px(g, 44, 22, 6, 5, '#8a5a3a'); px(g, 44, 22, 6, 1, '#a87a52');
      // stool
      px(g, 14, 36, 6, 2, '#8a6a45');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      var sway = Math.sin(t * 2) * 0.8;
      px(ctx, x + 25, baseY - h + 14, 1, 3, '#5b3a3a');
      ctx.save();
      ctx.translate(x + 32, baseY - h + 17);
      ctx.rotate(sway * 0.02);
      px(ctx, -6, 0, 13, 7, OUT);
      ctx.restore();
      if (night) {
        ctx.globalAlpha = 0.26 + Math.sin(t * 1.8) * 0.04;
        px(ctx, x + 4, baseY - h + 16, 44, 20, '#ffd67a');
        ctx.globalAlpha = 1;
      }
    }
  };

  /* ---------------- 토벌 학교 · 게시판 ---------------- */
  ART.school = {
    w: 64, h: 50,
    paint: function (g, w, h, night) {
      shadow(g, w, h);
      // body
      px(g, 3, 21, 46, 27, OUT);
      px(g, 4, 22, 44, 26, '#f4ead2');
      px(g, 4, 22, 44, 2, '#fbf3e0');
      px(g, 4, 41, 44, 7, '#e6d8ba');
      // timber
      px(g, 4, 22, 2, 26, '#b98a52'); px(g, 46, 22, 2, 26, '#b98a52');
      px(g, 4, 32, 44, 2, '#b98a52');
      // roof
      gableRoof(g, 25, 6, 26, 16, '#6f5a70', '#54465a', '#8a7390');
      px(g, 0, 20, 50, 2, '#4a3a4a');
      // bell tower
      px(g, 20, 0, 12, 14, OUT);
      px(g, 21, 1, 10, 12, '#e8dcc0');
      px(g, 23, 2, 6, 7, '#3a2f42');
      px(g, 24, 3, 4, 5, '#c9a24a');
      px(g, 25, 4, 2, 2, '#e8c86a');
      px(g, 17, 12, 18, 2, '#5b4a5a');
      px(g, 25, -0, 2, 2, '#8a6a45');
      // windows
      winWarm(g, 8, 25, 10, 9, !!night);
      winWarm(g, 32, 25, 10, 9, !!night);
      // door
      px(g, 20, 33, 11, 15, OUT);
      px(g, 21, 34, 9, 14, '#8a5a44');
      px(g, 21, 34, 9, 1, '#a5705a');
      px(g, 28, 40, 2, 2, '#f3cd78');
      px(g, 18, 47, 15, 2, '#c9b89a');
      // steps
      px(g, 17, 49, 17, 1, '#b9a888');
      // sasumata leaning by the door
      px(g, 15, 30, 1, 18, '#9a7b52');
      px(g, 14, 27, 3, 3, '#c9ccd6');
      // notice board (standalone, on the right)
      px(g, 56, 30, 2, 18, '#7a5a3a');
      px(g, 50, 22, 14, 12, OUT);
      px(g, 51, 23, 12, 10, '#c9a97a');
      px(g, 51, 23, 12, 1, '#e0c294');
      px(g, 52, 25, 4, 4, '#f6efd9');
      px(g, 57, 25, 4, 3, '#f6efd9');
      px(g, 52, 30, 4, 2, '#e8dcc0');
      // flag pole
      px(g, 46, 14, 1, 8, '#8a6a45');
      px(g, 47, 14, 4, 3, '#c05a4a');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      var sw = Math.sin(t * 2.2) * 1.4;
      px(ctx, x + 26 + Math.round(sw), baseY - h + 4, 1, 3, '#8a6a45');
      if (night) {
        ctx.globalAlpha = 0.18 + Math.sin(t * 2) * 0.03;
        px(ctx, x + 6, baseY - h + 20, 20, 16, '#ffd67a');
        px(ctx, x + 30, baseY - h + 20, 16, 16, '#ffd67a');
        ctx.globalAlpha = 1;
      }
    }
  };

  /* ---------------- 별사탕 성 ---------------- */
  ART.castle = {
    w: 66, h: 60,
    paint: function (g, w, h, night) {
      shadow(g, w, h);
      function cone(cx, top, base, hgt, c1, c2, c3) {
        for (var y = 0; y < hgt; y++) {
          var hw = Math.round((y / hgt) * base);
          px(g, cx - hw - 1, top + y, hw * 2 + 2, 1, OUT);
        }
        for (var y2 = 0; y2 < hgt; y2++) {
          var hw2 = Math.round((y2 / hgt) * base);
          px(g, cx - hw2, top + y2, hw2 * 2, 1, (y2 % 4 === 3) ? c2 : c1);
          if (y2 % 4 === 0) px(g, cx - hw2, top + y2, hw2 * 2, 1, c3);
        }
      }
      // side towers
      px(g, 3, 26, 17, 32, OUT); px(g, 4, 27, 15, 31, '#f3e2ef');
      px(g, 4, 27, 15, 2, '#fbf1f8');
      px(g, 42, 26, 17, 32, OUT); px(g, 43, 27, 15, 31, '#f3e2ef');
      px(g, 43, 27, 15, 2, '#fbf1f8');
      // keep
      px(g, 19, 20, 26, 38, OUT); px(g, 20, 21, 24, 37, '#f7ecf4');
      px(g, 20, 21, 24, 2, '#fdf5fa');
      // candy stripes
      for (var i = 0; i < 5; i++) { px(g, 20, 24 + i * 7, 24, 1, '#e6c9dd'); }
      for (var k = 0; k < 7; k++) px(g, 6 + k * 2, 34, 1, 4, '#e0a8c8');
      for (var k2 = 0; k2 < 7; k2++) px(g, 45 + k2 * 2, 34, 1, 4, '#e0a8c8');
      // roofs
      cone(11, 8, 9, 19, '#c88fb8', '#a9739c', '#e3b0d0');
      cone(53, 8, 9, 19, '#c88fb8', '#a9739c', '#e3b0d0');
      cone(31, 0, 13, 21, '#b58fd0', '#9573b5', '#d3b0e8');
      // merlons
      for (var m = 0; m < 4; m++) px(g, 4 + m * 4, 25, 2, 2, '#f7ecf4');
      for (var m2 = 0; m2 < 4; m2++) px(g, 43 + m2 * 4, 25, 2, 2, '#f7ecf4');
      // gate
      px(g, 25, 41, 15, 17, OUT);
      px(g, 26, 42, 13, 16, '#3a3140');
      px(g, 26, 42, 13, 2, '#5a4a5a');
      for (var b = 0; b < 4; b++) px(g, 27 + b * 3, 44, 1, 13, '#4a3f52');
      // windows
      winWarm(g, 7, 32, 6, 7, !!night);
      winWarm(g, 47, 32, 6, 7, !!night);
      winWarm(g, 28, 26, 7, 8, !!night);
      px(g, 20, 55, 26, 3, '#c9b89a');
      for (var d2 = 0; d2 < 8; d2++) px(g, 6 + d2 * 7, 52, 2, 2, d2 % 2 ? '#f0a0b8' : '#8fc7d0');
    },
    live: function (ctx, x, baseY, w, h, t, night) {
      var fx = x + 31, fy = baseY - h + 1;
      ctx.globalAlpha = 0.8 + Math.sin(t * 2.4) * 0.2;
      CT.drawStar(ctx, fx - 2, fy - 6, '#f6d565');
      ctx.globalAlpha = 1;
      if (night) {
        ctx.globalAlpha = 0.2 + Math.sin(t * 1.4) * 0.04;
        px(ctx, x + 4, baseY - h + 26, 58, 30, '#ffd67a');
        ctx.globalAlpha = 1;
      }
    }
  };

  var artCache = {}, artCacheNight = {};
  function buildingImage(id, night) {
    var store = night ? artCacheNight : artCache;
    if (!store[id]) {
      var art = ART[id];
      var c = CT.makeCanvas(art.w, art.h);
      var g = c.getContext('2d');
      art.paint(g, art.w, art.h, night);
      store[id] = c;
    }
    return store[id];
  }

  /* ================= props ================= */
  function drawTree(ctx, x, base, seed, night) {
    var hgt = 20 + (seed % 3) * 5;
    var trunkH = Math.round(hgt * 0.32);
    // trunk
    px(ctx, x - 2, base - trunkH, 4, trunkH, OUT);
    px(ctx, x - 1, base - trunkH, 2, trunkH, '#7a5535');
    px(ctx, x, base - trunkH, 1, trunkH, '#95683f');
    // pine canopy: stepped triangle with a dark outline
    var top = base - hgt, canH = hgt - trunkH + 2, halfBase = Math.round(hgt * 0.34);
    for (var y = 0; y < canH; y++) {
      var t = y / canH;
      var hw = Math.max(1, Math.round(halfBase * Math.pow(t, 0.85)));
      // jagged edge every other row
      if (y % 3 === 1) hw = Math.max(1, hw - 1);
      px(ctx, x - hw - 1, top + y, hw * 2 + 2, 1, OUT);
    }
    for (var y2 = 0; y2 < canH; y2++) {
      var t2 = y2 / canH;
      var hw2 = Math.max(1, Math.round(halfBase * Math.pow(t2, 0.85)));
      if (y2 % 3 === 1) hw2 = Math.max(1, hw2 - 1);
      var shade = (y2 % 4 < 2) ? '#3f6b3c' : '#4d7d45';
      px(ctx, x - hw2, top + y2, hw2 * 2, 1, shade);
      px(ctx, x - hw2, top + y2, Math.max(1, Math.round(hw2 * 0.5)), 1, '#6b9a5a');
      px(ctx, x + Math.round(hw2 * 0.4), top + y2, Math.max(1, Math.round(hw2 * 0.6)), 1, '#365c33');
    }
    // snow / highlight cap
    px(ctx, x - 1, top, 3, 1, '#8fbf7f');
    if (night) { ctx.globalAlpha = 0.14; px(ctx, x - 8, top, 16, hgt, '#2a3a60'); ctx.globalAlpha = 1; }
  }

  function drawBush(ctx, x, base) {
    px(ctx, x - 8, base - 7, 16, 7, OUT);
    px(ctx, x - 7, base - 6, 14, 6, '#5f9450');
    px(ctx, x - 6, base - 7, 9, 2, '#7bb062');
    px(ctx, x + 1, base - 4, 4, 1, '#4f7f46');
  }

  function drawRock(ctx, x, base) {
    px(ctx, x - 6, base - 5, 12, 5, OUT);
    px(ctx, x - 5, base - 4, 10, 4, '#a49aa6');
    px(ctx, x - 4, base - 5, 5, 1, '#c0b6c2');
    px(ctx, x - 5, base - 1, 3, 1, '#7d7484');
    px(ctx, x + 1, base - 3, 3, 1, '#8f8697');
  }

  function drawFlower(ctx, x, base, c) {
    px(ctx, x, base - 3, 1, 3, '#4f8a3a');
    px(ctx, x - 1, base - 5, 3, 2, c);
    px(ctx, x, base - 6, 1, 1, '#f6efd9');
  }

  function drawLamp(ctx, x, base, t, night) {
    px(ctx, x - 1, base - 28, 3, 28, OUT);
    px(ctx, x, base - 27, 1, 27, '#4a4454');
    px(ctx, x - 4, base - 31, 9, 2, '#3f3a4a');
    px(ctx, x - 2, base - 37, 5, 6, night ? '#ffe1a0' : '#d6d2dc');
    px(ctx, x - 2, base - 37, 5, 1, '#8a8494');
    px(ctx, x - 3, base - 38, 7, 1, '#3f3a4a');
    if (night) {
      ctx.globalAlpha = 0.14 + Math.sin(t * 2 + x) * 0.02;
      px(ctx, x - 14, base - 48, 28, 24, '#ffd67a');
      ctx.globalAlpha = 1;
    }
  }

  function drawMailbox(ctx, x, base) {
    px(ctx, x - 1, base - 12, 3, 12, OUT);
    px(ctx, x, base - 11, 1, 11, '#7a5a3a');
    px(ctx, x - 5, base - 18, 11, 8, OUT);
    px(ctx, x - 4, base - 17, 9, 6, '#c05a4a');
    px(ctx, x - 4, base - 17, 9, 1, '#d9776a');
    px(ctx, x - 1, base - 14, 3, 2, '#7a3a30');
  }

  function drawCampfire(ctx, x, base, t, night) {
    px(ctx, x - 7, base - 1, 14, 2, '#5a4030');
    px(ctx, x - 5, base - 2, 9, 2, '#8a5a3a');
    var f = Math.sin(t * 9) * 0.5;
    px(ctx, x - 3, base - 8 + f, 7, 7, '#e8756a');
    px(ctx, x - 2, base - 10 + f, 5, 4, '#f6b25e');
    px(ctx, x - 1, base - 12 + f, 3, 3, '#ffe6a5');
    px(ctx, x, base - 13 + f, 1, 2, '#fff5d0');
    for (var i = 0; i < 4; i++) {
      var p = (t * 0.6 + i * 0.25) % 1;
      ctx.globalAlpha = 0.7 * (1 - p);
      px(ctx, x - 1 + Math.sin(p * 8 + i) * 3, base - 12 - p * 14, 1, 1, '#f6b25e');
      ctx.globalAlpha = 1;
    }
    if (night) {
      ctx.globalAlpha = 0.16;
      px(ctx, x - 24, base - 28, 48, 28, '#ff9c5a');
      ctx.globalAlpha = 1;
    }
  }

  function drawBench(ctx, x, base) {
    px(ctx, x - 7, base - 6, 14, 2, OUT);
    px(ctx, x - 6, base - 5, 12, 1, '#b98a52');
    px(ctx, x - 6, base - 3, 2, 3, '#8a6a45');
    px(ctx, x + 4, base - 3, 2, 3, '#8a6a45');
    px(ctx, x - 7, base - 10, 14, 1, '#8a6a45');
  }

  function drawBunting(ctx, x1, x2, y, t) {
    var n = Math.max(4, Math.round((x2 - x1) / 9));
    var cols = ['#c05a4a', '#f3e7cf', '#7fa7c4', '#f4cd58', '#8fbf7f'];
    for (var i = 0; i <= n; i++) {
      var p = i / n;
      var x = x1 + (x2 - x1) * p;
      var yy = y + Math.sin(p * Math.PI) * 5;
      px(ctx, x, yy, 1, 1, '#7a6a62');
      if (i < n) {
        var c = cols[i % cols.length];
        px(ctx, x - 1, yy + 1, 3, 2, c);
        px(ctx, x, yy + 3, 1, 1, c);
      }
    }
  }

  /* rounded hill band, pixel-stepped */
  function drawHill(ctx, cx, base, halfW, hgt, color) {
    for (var y = 0; y < hgt; y++) {
      var t = y / hgt;
      var hw = Math.round(halfW * Math.sqrt(Math.min(1, t * 1.35)));
      px(ctx, cx - hw, base - hgt + y, hw * 2, 1, color);
    }
  }

  /* ================= villager ================= */
  function Villager(def, x) {
    this.def = def;
    this.x = x;
    this.dir = Math.random() > 0.5 ? 1 : -1;
    this.act = 'walk';
    this.timer = 1 + Math.random() * 2;
    this.t = Math.random() * 10;
    this.bob = 0;
    this.animT = Math.random() * 6;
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
      if (this.x > world.worldW - 10) { this.x = world.worldW - 10; this.dir = -1; }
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
    ctx.globalAlpha = 0.15;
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
    this.buildings = [];
    this.props = [];
    this.worldW = 600;
    this.groundY = 74;
    this.night = false;
    this.onBubble = null;
    this.layout(true);
  }

  Scene.prototype.setSize = function (VW, VH) {
    this.VW = VW; this.VH = VH;
    this.groundY = Math.round(VH - Math.min(42, Math.max(26, VH * 0.3)));
    this.layout(true);
  };

  Scene.prototype.layout = function (rebuild) {
    var st = this.state;
    var unlocked = CT.BUILDINGS.filter(function (b) { return st.cleaned >= b.need; });
    if (!unlocked.length) unlocked = [CT.BUILDINGS[0]];
    var pad = 18, gap = 14;
    var total = pad * 2;
    unlocked.forEach(function (b) { total += ART[b.id].w + gap; });
    total -= gap;
    this.worldW = Math.max(this.VW, total);
    var x = pad + Math.max(0, (this.worldW - total) / 2);
    this.buildings = [];
    var self = this;
    unlocked.forEach(function (b) {
      var art = ART[b.id];
      self.buildings.push({ id: b.id, def: b, x: x, w: art.w, h: art.h, cx: x + art.w / 2 });
      x += art.w + gap;
    });

    var props = [];
    props.push({ type: 'rock', x: 10 });
    props.push({ type: 'rock', x: this.worldW - 8 });
    props.push({ type: 'tree', x: 10, seed: 2 });
    props.push({ type: 'bush', x: 26 });
    for (var i = 1; i < this.buildings.length; i++) {
      var prev = this.buildings[i - 1], b = this.buildings[i];
      var gapW = b.x - (prev.x + prev.w);
      if (gapW > 26) props.push({ type: 'tree', x: prev.x + prev.w + gapW / 2, seed: i + 1 });
      else if (gapW > 14) props.push({ type: 'bush', x: prev.x + prev.w + gapW / 2 });
    }
    var lastB = this.buildings[this.buildings.length - 1];
    if (this.worldW - (lastB.x + lastB.w) > 26) props.push({ type: 'tree', x: this.worldW - 16, seed: 5 });
    var mid = this.buildings[Math.floor(this.buildings.length / 2)];
    props.push({ type: 'campfire', x: mid.x + mid.w + 10 });
    props.push({ type: 'bench', x: mid.x - 12 });
    if (CT.stageOf(st) >= 3) {
      props.push({ type: 'lamp', x: 32 });
      props.push({ type: 'lamp', x: this.worldW - 32 });
    }
    if (st.cleaned >= 2) props.push({ type: 'mailbox', x: this.buildings[0].x - 16 });
    props.push({ type: 'flower', x: 18, c: '#f4cd58' });
    props.push({ type: 'flower', x: this.buildings[0].x + 8, c: '#8fc7d0' });
    props.push({ type: 'flower', x: this.worldW - 46, c: '#f0a0b8' });
    props.sort(function (a, b) { return a.x - b.x; });
    this.props = props;

    if (this.worldW > this.VW) {
      this.camX = (this.worldW - this.VW) * 0.5;
    } else {
      this.camX = (this.worldW - this.VW) / 2;
    }
    this.camTarget = this.camX;

    this.syncVillagers(rebuild);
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
        var span = Math.max(40, self.worldW - 80);
        var x = 40 + (i + 0.5) * (span / Math.max(1, want.length));
        var v = new Villager(ch, x);
        v.dir = i % 2 ? -1 : 1;
        return v;
      });
      return;
    }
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

    if (this.worldW > this.VW) {
      if (this.camDrag === null) {
        if (this.t - (this._lastPan || 0) > 10) {
          this._lastPan = this.t;
          this.camTarget = Math.random() * (this.worldW - this.VW);
        }
        this.camX += (this.camTarget - this.camX) * Math.min(1, dt * 0.5);
      }
      this.camX = Math.max(0, Math.min(this.worldW - this.VW, this.camX));
    } else this.camX = (this.worldW - this.VW) / 2;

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
          continue;
        }
      } else {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.type === 'dust') p.vy += 18 * dt;
        if (p.type === 'spark') p.vy += 40 * dt;
        if (p.type === 'heart') p.vy += 8 * dt;
      }
      out.push(p);
    }
    this.particles = out;

    if (Math.random() < dt * (this.night ? 2.5 : 0.8)) {
      if (this.night) this.particles.push({ type: 'firefly', x: Math.random() * this.worldW, y: this.groundY - 10 - Math.random() * 30, vx: 2, vy: 0, life: 4 + Math.random() * 3, max: 7 });
      else this.particles.push({ type: 'dust', x: Math.random() * this.worldW, y: -2, vx: 3, vy: 3, life: 4, max: 4 });
    }
  };

  Scene.prototype.drawBackdrop = function (ctx) {
    var gy = this.groundY, W = this.worldW;
    // distant hills (fixed, slightly parallaxed)
    ctx.save();
    ctx.translate(-Math.round(this.camX * 0.35), 0);
    var hills = [
      { x: W * 0.18, w: 120, h: 26, c: this.night ? '#5c6a80' : '#a9c4b0' },
      { x: W * 0.52, w: 160, h: 34, c: this.night ? '#54617a' : '#9dbda8' },
      { x: W * 0.86, w: 130, h: 22, c: this.night ? '#5c6a80' : '#b3cbb6' }
    ];
    hills.forEach(function (h) { drawHill(ctx, h.x, gy + 2, h.w / 2, h.h, h.c); });
    // little forest on the hills
    for (var i = 0; i < 9; i++) {
      var tx = 12 + i * (W / 9) + (i % 3) * 5;
      var th = 6 + (i % 3) * 2;
      ctx.globalAlpha = 0.55;
      px(ctx, tx, gy - th, 1, th, '#4f6a5c');
      px(ctx, tx - 2, gy - th, 5, th - 3, '#5f8069');
      px(ctx, tx - 1, gy - th - 2, 3, 3, '#6a8f74');
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  };

  Scene.prototype.drawSky = function (ctx) {
    var g = ctx.createLinearGradient(0, 0, 0, this.groundY);
    var night = this.night;
    if (night) {
      g.addColorStop(0, 'rgba(40,48,86,0.00)');
      g.addColorStop(0.7, 'rgba(56,64,104,0.20)');
      g.addColorStop(1, 'rgba(84,92,132,0.34)');
    } else {
      g.addColorStop(0, 'rgba(150,200,235,0.00)');
      g.addColorStop(0.65, 'rgba(178,216,240,0.10)');
      g.addColorStop(1, 'rgba(206,232,246,0.18)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.VW, this.groundY);

    var t = this.t * 2.0;
    for (var i = 0; i < 3; i++) {
      var cw = 16 + i * 9;
      var cx = ((i * 211 + t) % (this.worldW + 220)) - 110 - this.camX * 0.2;
      CT.drawCloud(ctx, cx, this.groundY * 0.26 + (i % 3) * this.groundY * 0.2, cw, night ? 0.07 : 0.16);
    }
    if (!night) {
      for (var b = 0; b < 2; b++) {
        var bx = ((this.t * (6 + b * 2) + b * 140) % (this.worldW + 120)) - 40 - this.camX * 0.4;
        var by = this.groundY * 0.16 + b * 6 + Math.sin(this.t * 2 + b) * 1.5;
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
    // draw in world space but cover the visible window only
    var x0 = Math.floor(this.camX), w = W + 2;
    // dirt
    var g = ctx.createLinearGradient(0, gy + 7, 0, H);
    g.addColorStop(0, '#7d5747'); g.addColorStop(1, '#57392f');
    ctx.fillStyle = g;
    ctx.fillRect(x0, gy + 7, w, H - gy - 7);
    for (var i = 0; i < 90; i++) {
      var sx = x0 + ((i * 37 + 11) % w), sy = gy + 9 + ((i * 23) % Math.max(1, (H - gy - 11)));
      var c = i % 3 === 0 ? '#46302a' : (i % 3 === 1 ? '#9a7360' : '#6b4a3a');
      px(ctx, sx, sy, i % 5 === 0 ? 3 : 2, 1, c);
    }
    // sidewalk
    px(ctx, x0, gy, w, 8, '#cfd2cb');
    px(ctx, x0, gy, w, 1, '#e8ebe3');
    px(ctx, x0, gy + 7, w, 1, '#a9ab9f');
    for (var t = 0; t < w + 12; t += 12) {
      var tx = x0 + t - (x0 % 12);
      px(ctx, tx, gy + 1, 1, 6, 'rgba(120,124,116,0.3)');
    }
    for (var k = 0; k < Math.floor(w / 9) + 1; k++) {
      var gx = x0 + (k * 9 + 4);
      if ((k * 7) % 3 === 0) px(ctx, gx, gy - 1, 1, 1, '#6faa54');
      if ((k * 5) % 4 === 0) px(ctx, gx + 2, gy - 1, 1, 1, '#5f9450');
    }
    if (stage >= 2) {
      for (var p = 0; p < Math.floor(w / 26) + 1; p++) px(ctx, x0 + p * 26 + 8, gy + 3, 8, 1, 'rgba(150,152,142,0.45)');
    }
  };

  Scene.prototype.draw = function (ctx) {
    var self = this;
    ctx.clearRect(0, 0, this.VW, this.VH);
    this.drawSky(ctx);

    ctx.save();
    ctx.translate(-Math.round(this.camX), 0);
    this.drawBackdrop(ctx);
    this.drawGround(ctx);

    this.props.forEach(function (p) {
      if (p.type === 'tree') drawTree(ctx, p.x, self.groundY + 1, p.seed || 0, self.night);
      else if (p.type === 'bush') drawBush(ctx, p.x, self.groundY + 1);
      else if (p.type === 'rock') drawRock(ctx, p.x, self.groundY + 1);
    });

    if (CT.stageOf(this.state) >= 2) {
      for (var i = 1; i < this.buildings.length; i++) {
        var a = this.buildings[i - 1], b = this.buildings[i];
        if (!a || !b) continue;
        var y = this.groundY - 42;
        drawBunting(ctx, a.x + a.w - 2, b.x + 2, y, this.t);
      }
    }

    this.buildings.forEach(function (b) {
      var img = buildingImage(b.id, self.night);
      ctx.drawImage(img, Math.round(b.x), Math.round(self.groundY - b.h));
      ART[b.id].live(ctx, Math.round(b.x), self.groundY, b.w, b.h, self.t, self.night);
    });

    this.props.forEach(function (p) {
      if (p.type === 'lamp') drawLamp(ctx, p.x, self.groundY + 1, self.t, self.night);
      else if (p.type === 'mailbox') drawMailbox(ctx, p.x, self.groundY + 1);
      else if (p.type === 'campfire') drawCampfire(ctx, p.x, self.groundY + 1, self.t, self.night);
      else if (p.type === 'flower') drawFlower(ctx, p.x, self.groundY + 1, p.c || '#f0a0b8');
      else if (p.type === 'bench') drawBench(ctx, p.x, self.groundY + 1);
    });

    this.villagers.slice().sort(function (a, b) { return a.x - b.x; }).forEach(function (v) {
      v.draw(ctx, self.t, self.groundY);
    });

    this.particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max));
      if (p.type === 'item') CT.drawFileIcon(ctx, p.cat, p.x - 3, p.y);
      else if (p.type === 'dust') px(ctx, p.x, p.y, 1, 1, '#e6dfd2');
      else if (p.type === 'spark') CT.drawStar(ctx, p.x, p.y, '#ffe9a3');
      else if (p.type === 'heart') CT.drawHeart(ctx, p.x, p.y, '#f07a90');
      else if (p.type === 'firefly') px(ctx, p.x, p.y, 1, 1, '#ffe9a3');
      ctx.globalAlpha = 1;
    });

    ctx.restore();
  };

  Scene.prototype.hitVillager = function (vx, vy) {
    var wx = vx + this.camX;
    for (var i = this.villagers.length - 1; i >= 0; i--) {
      var v = this.villagers[i];
      if (Math.abs(wx - v.x) < 8 && vy > this.groundY - 17 && vy < this.groundY + 2) return v;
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
