/* Pier Pressure — renderer. Reads PP.G (game state owned by engine.js) and PP.G.level.theme.
   16-bit look: banded/dithered sky, 4 parallax layers, outlined 3-tone sprites, full-outline text.
   Brand colors are constant; everything else comes from the world theme (themes.js). */
(() => {
  const PP = window.PP,
    B = PP.BRAND,
    { SCALE, TS, VW, VH } = PP.C;
  let ctx, G;
  const O = "#1a1020";
  const HORIZON = 150;
  const BACKDROP_PARALLAX_Y_MAX = 64;
  const R = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const patCache = {};
  function dpat(c) {
    if (patCache[c]) return patCache[c];
    const o = document.createElement("canvas");
    o.width = 2;
    o.height = 2;
    const g = o.getContext("2d");
    g.fillStyle = c;
    g.fillRect(0, 0, 1, 1);
    g.fillRect(1, 1, 1, 1);
    return (patCache[c] = ctx.createPattern(o, "repeat"));
  }
  const D = (x, y, w, h, c) => {
    ctx.fillStyle = dpat(c);
    ctx.fillRect(x, y, w, h);
  };
  const ell = (x, y, rx, ry, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  function txt(s, x, y, col = B.ink, size = 8, align = "left") {
    ctx.font = `${size}px Silkscreen, "Courier New", monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    ctx.fillStyle = B.night;
    ctx.fillText(s, x + 1, y);
    ctx.fillText(s, x - 1, y);
    ctx.fillText(s, x, y + 1);
    ctx.fillText(s, x, y - 1);
    ctx.fillText(s, x + 1, y + 1);
    ctx.fillStyle = col;
    ctx.fillText(s, x, y);
  }
  function star(x, y, r1, r2, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? r2 : r1;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }
  function coinShape(x, y, phase) {
    const frame = ((Math.floor(phase / (Math.PI / 4)) % 8) + 8) % 8,
      widths = [10, 8, 4, 2, 4, 8, 10, 12],
      width = widths[frame],
      rows = [2, 6, 10, 10, 12, 12, 12, 12, 12, 10, 10, 6, 2],
      px = Math.round(x),
      py = Math.round(y);
    for (let row = 0; row < rows.length; row++) {
      const w = Math.max(2, Math.round((rows[row] * width) / 24) * 2);
      R(px - w / 2 + 1, py - 6 + row + 1, w, 1, O);
      R(px - w / 2, py - 6 + row, w, 1, B.goldLo);
      if (w > 2) R(px - w / 2 + 1, py - 6 + row, w - 2, 1, B.gold);
    }
    if (width <= 4) R(px, py - 4, 1, 8, "#ffe88a");
    else {
      R(px - Math.max(1, width / 2 - 2), py - 4, 2, 3, "#ffe88a");
      R(px - Math.max(1, width / 2 - 2), py - 1, 1, 2, B.goldHi);
    }
  }

  /* ----- sky cache: one banded canvas per theme ----- */
  const SKY_H = 156,
    skyCache = {};
  function sky(T) {
    if (skyCache[T.id]) return skyCache[T.id];
    const cv = document.createElement("canvas");
    cv.width = VW;
    cv.height = SKY_H;
    const g = cv.getContext("2d");
    const BH = SKY_H / T.sky.length;
    for (let i = 0; i < T.sky.length; i++) {
      const y0 = Math.round(i * BH),
        y1 = Math.round((i + 1) * BH);
      g.fillStyle = T.sky[i];
      g.fillRect(0, y0, VW, y1 - y0);
      if (i < T.sky.length - 1) {
        g.fillStyle = T.sky[i + 1];
        for (let x = 0; x < VW; x += 4) g.fillRect(x, y1 - 2, 1, 1);
        for (let x = 0; x < VW; x += 2) g.fillRect(x + 1, y1 - 1, 1, 1);
      }
    }
    return (skyCache[T.id] = cv);
  }
  const skyAt = (T, y) =>
    T.sky[
      Math.max(
        0,
        Math.min(T.sky.length - 1, Math.floor(y / (SKY_H / T.sky.length))),
      )
    ];

  /* ----- background pieces ----- */
  function cloud(T, x, y, w) {
    const { b, h, t, s } = T.clouds;
    R(x, y + 4, w, 5, b);
    R(x + 6, y + 1, w - 12, 3, b);
    R(x + 12, y - 2, w - 24, 3, b);
    R(x + 6, y + 1, w - 12, 1, h);
    R(x + 12, y - 2, w - 24, 1, t);
    R(x, y + 4, 6, 1, h);
    R(x + w - 6, y + 4, 6, 1, h);
    R(x + 2, y + 9, w - 4, 1, s);
    D(x + 2, y + 7, w - 4, 2, s);
  }
  function ferris(T, x, cy, r) {
    const S = T.silhouette,
      SH = T.silhouetteHi,
      f = G.frame;
    ctx.strokeStyle = S;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 22, HORIZON + 2);
    ctx.lineTo(x, cy);
    ctx.lineTo(x + 22, HORIZON + 2);
    ctx.stroke();
    ctx.strokeStyle = SH;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 20, HORIZON + 2);
    ctx.lineTo(x, cy);
    ctx.stroke();
    ctx.strokeStyle = S;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, cy, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    const rot = f * 0.004;
    for (let i = 0; i < 10; i++) {
      const a = rot + (i * Math.PI) / 5,
        ex = x + Math.cos(a) * r,
        ey = cy + Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(x, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      const gx = Math.round(ex) - 2,
        gy = Math.round(ey) - 1,
        c = i % 2 ? B.pink : B.sun;
      R(gx - 1, gy - 1, 6, 5, S);
      R(gx, gy, 4, 3, c);
      R(gx, gy, 4, 1, i % 2 ? B.pinkHi : B.sunHi);
    }
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10;
      if ((f >> 3) % 2 === i % 2)
        R(
          Math.round(x + Math.cos(a) * r),
          Math.round(cy + Math.sin(a) * r),
          1,
          1,
          B.ink,
        );
    }
    R(x - 2, cy - 2, 4, 4, SH);
    R(x - 1, cy - 1, 2, 2, B.sun);
    // coaster beside it
    const cx0 = x + 60;
    ctx.strokeStyle = S;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const hy = (i) =>
      136 - 26 * Math.pow(Math.abs(Math.sin((i / 180) * Math.PI * 2.5)), 1.6);
    for (let i = 0; i <= 180; i += 4) {
      if (i === 0) ctx.moveTo(cx0 + i, hy(i));
      else ctx.lineTo(cx0 + i, hy(i));
    }
    ctx.stroke();
    ctx.lineWidth = 1;
    for (let i = 8; i < 180; i += 16) {
      ctx.beginPath();
      ctx.moveTo(cx0 + i, hy(i));
      ctx.lineTo(cx0 + i, HORIZON);
      ctx.stroke();
    }
    const ct = ((f * 0.6) % 200) - 10;
    if (ct >= 0 && ct <= 180) {
      R(Math.round(cx0 + ct) - 3, Math.round(hy(ct)) - 4, 7, 3, B.pink);
      R(Math.round(cx0 + ct) - 3, Math.round(hy(ct)) - 4, 7, 1, B.pinkHi);
    }
  }
  function booth(T, x, y, w, c1) {
    R(x, y, w, 16, T.silhouette);
    R(x + 1, y + 1, w - 2, 14, T.silhouetteHi);
    for (let i = 0; i < w; i += 4)
      R(x + i, y - 4, 4, 5, (i / 4) % 2 ? c1 : B.ink);
    R(x, y - 5, w, 1, T.silhouette);
    R(x + 3, y + 5, w - 6, 6, (G.frame >> 4) % 2 ? B.sunHi : B.sun);
  }

  /* Landmarks: drawn on the far (0.18) layer at a point along the level. Each is a silhouette with
   one or two brand-colored accents so it reads against any sky. */
  const LM = {
    ferris: (T, x) => ferris(T, x, 100, 40),
    tower: (T, x) => {
      const S = T.silhouette;
      R(x - 2, 118, 2, HORIZON - 118, S);
      R(x + 10, 118, 2, HORIZON - 118, S);
      R(x - 6, 108, 22, 12, S);
      R(x - 8, 106, 26, 3, S);
      R(x - 4, 111, 18, 5, B.sun);
      R(x - 1, 123, 12, 1, S);
      R(x + 3, 100, 2, 7, S);
      R(x + 3, 100, 6, 3, B.pink);
    },
    bowl: (T, x) => {
      ctx.fillStyle = T.silhouette;
      ctx.beginPath();
      ctx.moveTo(x - 40, HORIZON);
      ctx.quadraticCurveTo(x - 30, 128, x, 126);
      ctx.quadraticCurveTo(x + 30, 128, x + 40, HORIZON);
      ctx.fill();
      R(x - 42, 126, 6, 2, T.silhouetteHi);
      R(x + 36, 126, 6, 2, T.silhouetteHi);
      ctx.strokeStyle = T.silhouetteHi;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 36, 140);
      ctx.quadraticCurveTo(x - 24, 130, x, 129);
      ctx.stroke();
    },
    pier: (T, x) => {
      const S = T.silhouette;
      R(x - 60, 128, 120, 3, S);
      for (let i = 0; i < 10; i++) R(x - 58 + i * 13, 131, 2, HORIZON - 131, S);
      R(x - 14, 112, 28, 16, S);
      R(x - 16, 110, 32, 3, S);
      R(x - 10, 116, 20, 6, B.sun);
      for (let i = 0; i < 6; i++)
        if ((G.frame >> 4) % 2 === i % 2) R(x - 55 + i * 22, 125, 1, 1, B.ink);
    },
    bridge: (T, x, o) => {
      const S = T.silhouette,
        span = (o.span || 2) * 90;
      R(x - span / 2, 118, span, 3, S);
      for (let i = -1; i <= 1; i++) {
        const tx = x + i * (span / 2 - 4);
        R(tx - 3, 86, 6, HORIZON - 86, S);
        R(tx - 1, 84, 2, 4, B.pink);
      }
      ctx.strokeStyle = S;
      ctx.lineWidth = 1;
      for (let i = -1; i < 1; i++) {
        const a = x + i * (span / 2 - 4),
          b = a + span / 2 - 4;
        ctx.beginPath();
        ctx.moveTo(a, 88);
        ctx.quadraticCurveTo((a + b) / 2, 128, b, 88);
        ctx.stroke();
        for (let k = 1; k < 6; k++) {
          const px = a + ((b - a) * k) / 6,
            py = 88 + (128 - 88) * (1 - Math.pow((2 * k) / 6 - 1, 2));
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px, 118);
          ctx.stroke();
        }
      }
      for (let i = 0; i < span; i += 30)
        if ((G.frame >> 4) % 2 === (i / 30) % 2)
          R(x - span / 2 + i + 10, 116, 1, 1, B.sunHi);
    },
    clocktower: (T, x, o) => {
      const S = T.silhouette,
        h = o.tall ? 70 : 50,
        top = HORIZON - h;
      R(x - 7, top + 8, 14, h - 8, S);
      R(x - 9, top + 6, 18, 3, S);
      ctx.fillStyle = S;
      ctx.beginPath();
      ctx.moveTo(x - 7, top + 8);
      ctx.lineTo(x, top - 6);
      ctx.lineTo(x + 7, top + 8);
      ctx.fill();
      R(x - 4, top + 14, 8, 8, B.ink);
      R(x - 1, top + 17, 2, 2, S);
      R(x, top + 15, 1, 3, S);
      R(x - 2, top + 30, 4, 6, B.sun);
      if (o.tall) R(x - 1, top - 10, 2, 5, B.pink);
    },
    sign: (T, x, o, mirrored) => {
      R(x - 24, 112, 48, 24, T.silhouette);
      R(x - 22, 114, 44, 20, T.silhouetteHi);
      if (mirrored) {
        ctx.save();
        ctx.scale(-1, 1);
        txt(o.text || "LOVE", x, 118, B.pink, 16, "center");
        ctx.restore();
      } else txt(o.text || "LOVE", x, 118, B.pink, 16, "center");
      R(x - 3, 136, 6, HORIZON - 136, T.silhouette);
    },
    rock: (T, x) => {
      ctx.fillStyle = T.silhouette;
      ctx.beginPath();
      ctx.moveTo(x - 30, HORIZON);
      ctx.lineTo(x - 22, 128);
      ctx.lineTo(x - 8, 118);
      ctx.lineTo(x + 12, 124);
      ctx.lineTo(x + 28, HORIZON);
      ctx.fill();
      R(x - 10, 120, 10, 2, T.silhouetteHi);
      R(x - 2, 126, 6, 1, T.silhouetteHi);
    },
    jetty: (T, x) => {
      const S = T.silhouette;
      for (let i = 0; i < 14; i++) {
        const top = 142 - (i % 3);
        R(x - 70 + i * 10, top, 10, HORIZON - top, S);
      }
      R(x - 70, 140, 140, 1, T.silhouetteHi);
      R(x + 62, 130, 3, 12, S);
      R(x + 61, 128, 5, 3, B.teal);
    },
    cliff: (T, x, o) => {
      const S = T.silhouette,
        h = o.tall ? 60 : 36;
      ctx.fillStyle = S;
      ctx.beginPath();
      ctx.moveTo(x - 70, HORIZON);
      ctx.lineTo(x - 60, HORIZON - h + 6);
      ctx.lineTo(x - 30, HORIZON - h);
      ctx.lineTo(x + 20, HORIZON - h + 2);
      ctx.lineTo(x + 40, HORIZON - h + 14);
      ctx.lineTo(x + 60, HORIZON);
      ctx.fill();
      R(x - 30, HORIZON - h, 50, 2, T.silhouetteHi);
      D(x - 55, HORIZON - h + 12, 90, h - 12, T.silhouetteHi);
    },
    radar: (T, x) => {
      const S = T.silhouette;
      R(x - 1, 96, 2, HORIZON - 96, S);
      R(x - 8, HORIZON - 3, 16, 3, S);
      ctx.fillStyle = B.ink;
      ctx.beginPath();
      ctx.ellipse(x, 87, 11, 7, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c9c3d9";
      ctx.beginPath();
      ctx.ellipse(x + 2, 88, 7, 4, -0.25, 0, Math.PI * 2);
      ctx.fill();
      R(x - 1, 88, 2, 9, S);
      ctx.strokeStyle = S;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, 87, 13, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    },
    lighthouse: (T, x) => {
      const S = T.silhouette;
      R(x - 5, 100, 10, 50, S);
      R(x - 4, 100, 8, 50, "#d8dceb");
      R(x - 4, 108, 8, 6, "#e2463f");
      R(x - 4, 122, 8, 6, "#e2463f");
      R(x - 4, 136, 8, 6, "#e2463f");
      R(x - 6, 92, 12, 8, S);
      R(x - 4, 94, 8, 5, (G.frame >> 4) % 2 ? B.sunHi : B.sun);
      R(x - 7, 90, 14, 2, S);
      if ((G.frame >> 4) % 2) {
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = B.sunHi;
        ctx.beginPath();
        ctx.moveTo(x, 96);
        ctx.lineTo(x + 60, 80);
        ctx.lineTo(x + 60, 104);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    },
    fort: (T, x) => {
      const S = T.silhouette;
      R(x - 30, 88, 60, 14, S);
      for (let i = 0; i < 8; i++) R(x - 30 + i * 8, 84, 4, 4, S);
      R(x - 28, 92, 56, 1, T.silhouetteHi);
      R(x - 6, 94, 4, 4, B.sun);
      R(x + 8, 94, 4, 4, B.sun);
    },
    gondola: (T, x) => {
      const S = T.silhouette;
      ctx.strokeStyle = S;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 90, 130);
      ctx.lineTo(x + 90, 70);
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        const tx = x + i * 70,
          ty = 130 - ((tx - (x - 90)) / 180) * 60;
        R(tx - 2, ty - 2, 4, HORIZON - ty + 2, S);
        R(tx - 6, ty - 3, 12, 3, S);
      }
      const t = (G.frame * 0.25) % 180,
        gx = x - 90 + t,
        gy = 130 - (t / 180) * 60;
      R(gx - 4, gy + 1, 8, 8, S);
      R(gx - 3, gy + 2, 6, 3, B.teal);
      R(gx, gy - 1, 1, 3, S);
    },
    tram: (T, x, o) => {
      const S = T.silhouette;
      ctx.strokeStyle = S;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 100, 136);
      ctx.lineTo(x + 60, 76);
      ctx.stroke();
      R(x + 56, 70, 10, 80, S);
      R(x + 52, 68, 18, 4, S);
      R(x - 102, 130, 8, 20, S);
      const t = (G.frame * 0.2) % 160,
        gx = x - 100 + t,
        gy = 136 - (t / 160) * 60;
      R(gx - 7, gy + 1, 14, 10, S);
      R(gx - 6, gy + 2, 12, 5, o.red ? "#e2463f" : B.pink);
      R(gx - 1, gy - 2, 2, 4, S);
    },
    peak: (T, x, o) => {
      const S = T.silhouette,
        h = o.tall ? 90 : 60,
        top = HORIZON - h;
      ctx.fillStyle = S;
      ctx.beginPath();
      ctx.moveTo(x - 80, HORIZON);
      ctx.lineTo(x - 20, top + 10);
      ctx.lineTo(x, top);
      ctx.lineTo(x + 24, top + 16);
      ctx.lineTo(x + 80, HORIZON);
      ctx.fill();
      if (!o.green) {
        ctx.fillStyle = "#e9eef7";
        ctx.beginPath();
        ctx.moveTo(x - 14, top + 13);
        ctx.lineTo(x, top);
        ctx.lineTo(x + 16, top + 11);
        ctx.lineTo(x + 8, top + 16);
        ctx.lineTo(x + 2, top + 12);
        ctx.lineTo(x - 6, top + 18);
        ctx.fill();
      } else D(x - 40, top + 20, 80, h - 20, T.silhouetteHi);
    },
    arch: (T, x) => {
      const S = T.silhouette;
      ctx.fillStyle = S;
      ctx.beginPath();
      ctx.moveTo(x - 40, HORIZON);
      ctx.lineTo(x - 36, 104);
      ctx.quadraticCurveTo(x, 86, x + 36, 104);
      ctx.lineTo(x + 40, HORIZON);
      ctx.lineTo(x + 24, HORIZON);
      ctx.lineTo(x + 22, 116);
      ctx.quadraticCurveTo(x, 104, x - 22, 116);
      ctx.lineTo(x - 24, HORIZON);
      ctx.fill();
      R(x - 30, 100, 60, 2, T.silhouetteHi);
    },
    mesa: (T, x) => {
      const S = T.silhouette;
      ctx.fillStyle = S;
      ctx.beginPath();
      ctx.moveTo(x - 90, HORIZON);
      ctx.lineTo(x - 70, 104);
      ctx.lineTo(x + 60, 104);
      ctx.lineTo(x + 90, HORIZON);
      ctx.fill();
      R(x - 70, 104, 130, 2, T.silhouetteHi);
      R(x - 66, 112, 122, 2, T.silhouetteHi);
      D(x - 70, 120, 136, 30, T.silhouetteHi);
    },
    heli: (T, x, o) => {
      const S = T.silhouette,
        bob = Math.round(Math.sin(G.frame * 0.08) * 2),
        y = (o.y || 70) + bob;
      R(x - 10, y, 20, 8, S);
      R(x + 10, y + 2, 16, 3, S);
      R(x + 24, y - 2, 3, 8, S);
      R(x - 1, y - 3, 2, 3, S);
      R(x - 22 + (G.frame % 2) * 4, y - 4, 44, 1, S);
      R(x - 7, y + 2, 7, 3, B.teal);
      R(x - 12, y + 8, 2, 4, S);
      R(x + 6, y + 8, 2, 4, S);
      R(x - 14, y + 12, 26, 1, S);
      if ((G.frame >> 3) % 2) R(x + 8, y + 1, 2, 2, "#e2463f");
    },
    cable: (T, x) => {
      const S = T.silhouette;
      R(x - 2, 96, 4, 54, S);
      R(x - 10, 94, 20, 3, S);
      ctx.strokeStyle = S;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 120, 100);
      ctx.lineTo(x + 120, 100);
      ctx.stroke();
      const t = ((G.frame * 0.8) % 240) - 120;
      R(x + t - 1, 101, 2, 10, S);
      R(x + t - 4, 111, 8, 2, B.teal);
    },
    lake: (T, x) => {
      R(x - 160, 136, 320, HORIZON - 136, "#3a74a8");
      R(x - 160, 136, 320, 1, "#9fd0f0");
      for (let i = 0; i < 12; i++)
        R(
          x - 150 + i * 26 + ((G.frame >> 3) % 3),
          139 + (i % 3),
          10,
          1,
          "#9fd0f0",
        );
    },
  };

  function drawLandmark(T, x, lm, dir) {
    const fn = LM[lm.type];
    if (!fn) return;
    if (dir > 0) {
      fn(T, x, lm, false);
      return;
    }
    ctx.save();
    ctx.translate(x, 0);
    ctx.scale(-1, 1);
    fn(T, 0, lm, true);
    ctx.restore();
  }

  function palm(T, x, y, lean) {
    const S = T.silhouette,
      SH = T.silhouetteHi,
      LO = "#160c28";
    for (let i = 0; i < 10; i++) {
      const t = i / 10,
        px = Math.round(x + lean * (4 * t + 10 * t * t)),
        py = y - i * 8;
      R(px - 2, py - 8, 5, 8, S);
      R(px - 2, py - 8, 1, 8, SH);
      R(px - 2, py - 1, 5, 1, LO);
    }
    const tx = Math.round(x + lean * 14),
      ty = y - 80;
    for (const [col, w, dy] of [
      [S, 3, 0],
      [SH, 1, -1],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * Math.PI,
          ex = tx + Math.cos(a) * 28,
          ey = ty + 14 - Math.sin(a) * 14;
        ctx.beginPath();
        ctx.moveTo(tx, ty + dy);
        ctx.quadraticCurveTo(tx + Math.cos(a) * 14, ty - 12 + dy, ex, ey + dy);
        ctx.stroke();
      }
    }
    R(tx - 3, ty - 1, 3, 3, LO);
    R(tx + 1, ty, 3, 3, LO);
  }
  function pine(T, x, y, h) {
    const S = T.silhouette,
      SH = T.silhouetteHi;
    R(x - 2, y - 10, 4, 10, S);
    for (let i = 0; i < 4; i++) {
      const w = 26 - i * 5,
        ty = y - 10 - i * 16;
      ctx.fillStyle = S;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, ty);
      ctx.lineTo(x, ty - 22);
      ctx.lineTo(x + w / 2, ty);
      ctx.fill();
      R(x - w / 2 + 2, ty - 1, w / 2 - 2, 1, SH);
      if (T.flakes) R(x - 3, ty - 14, 6, 2, "#e9eef7");
    }
  }
  function rockPile(T, x, y) {
    const S = T.silhouette,
      SH = T.silhouetteHi;
    ell(x, y - 6, 18, 8, S);
    ell(x + 14, y - 4, 10, 5, S);
    ell(x - 16, y - 3, 9, 4, S);
    R(x - 8, y - 12, 12, 2, SH);
    R(x + 3, y - 32, 4, 28, S);
    R(x - 3, y - 24, 4, 3, S);
    R(x - 3, y - 24, 2, 10, S);
    R(x + 9, y - 20, 2, 8, S);
    R(x + 9, y - 20, 4, 3, S);
    R(x + 4, y - 32, 1, 28, SH);
  }
  /* Utah high desert: sage clumps, a juniper, a boulder — no saguaros (those are Sonoran). */
  function sage(T, x, y, n) {
    const S = T.silhouette,
      SH = T.silhouetteHi,
      G1 = "#5f7a5a",
      G2 = "#86a07c";
    ell(x - 26, y - 4, 12, 5, G1);
    ell(x - 24, y - 6, 8, 3, G2);
    ell(x + 22, y - 3, 10, 4, G1);
    ell(x + 24, y - 5, 6, 2, G2);
    if (n % 2) {
      R(x - 2, y - 22, 4, 22, S);
      R(x - 1, y - 22, 1, 22, SH);
      ell(x, y - 26, 12, 9, "#3f5a3c");
      ell(x - 3, y - 30, 7, 5, "#5a7a55");
      ell(x + 6, y - 24, 6, 4, "#5a7a55");
    } else {
      ell(x + 2, y - 7, 16, 8, S);
      R(x - 6, y - 13, 10, 2, SH);
      ell(x - 12, y - 3, 8, 4, S);
    }
    for (let i = 0; i < 5; i++)
      R(x - 30 + i * 14, y - 1 + (i % 2), 3, 1, "rgba(255,230,200,.35)");
  }
  function lamp(x, teal) {
    R(x, 160, 3, 32, "#2e2550");
    R(x, 160, 1, 32, "#4a3b86");
    R(x - 2, 189, 7, 3, "#2e2550");
    R(x - 2, 189, 7, 1, "#4a3b86");
    R(x - 3, 154, 9, 6, "#2e2550");
    R(x - 2, 155, 7, 4, teal ? B.teal : B.pink);
    R(x - 2, 155, 7, 1, teal ? "#9af0df" : "#ffb3d6");
    R(x - 1, 152, 5, 2, "#2e2550");
    ctx.globalAlpha = 0.18 + 0.06 * Math.sin(G.frame * 0.1 + x);
    R(x - 9, 151, 21, 13, teal ? B.teal : B.pink);
    ctx.globalAlpha = 1;
  }

  function traceSurfBackdropCrown(x, bob) {
    ctx.beginPath();
    ctx.moveTo(x - 240, 190);
    ctx.bezierCurveTo(x - 145, 184, x - 108, 142 + bob, x - 28, 113 + bob);
    ctx.bezierCurveTo(x + 22, 93 + bob, x + 70, 105 + bob, x + 96, 135 + bob);
  }
  function drawSurfBackdrop(cx) {
    const T = G.level.theme,
      Sea = T.sea,
      Gd = T.ground,
      f = G.frame;
    for (let n = -1; n < 3; n++) {
      const x = Math.round(n * 520 + 270 - cx * 0.12),
        bob = Math.sin(f * 0.018 + n * 1.7) * 2;
      ctx.fillStyle = Gd.ledge2;
      traceSurfBackdropCrown(x, bob);
      ctx.bezierCurveTo(x + 132, 167, x + 190, 183, x + 240, 190);
      ctx.lineTo(x + 240, 196);
      ctx.lineTo(x - 240, 196);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = Sea.d2;
      ctx.beginPath();
      ctx.moveTo(x + 34, 121 + bob);
      ctx.bezierCurveTo(
        x + 77,
        118 + bob,
        x + 91,
        141 + bob,
        x + 80,
        158 + bob,
      );
      ctx.bezierCurveTo(x + 65, 179, x + 17, 181, x - 7, 168);
      ctx.bezierCurveTo(x + 12, 155, x + 32, 145 + bob, x + 34, 121 + bob);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        const dy = i * 8;
        ctx.strokeStyle =
          i < 2 ? "rgba(122,243,221,.34)" : "rgba(95,198,220,.28)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 165 + i * 13, 174 + dy * 0.35);
        ctx.bezierCurveTo(
          x - 95,
          165 + dy * 0.3,
          x - 55,
          136 + dy + bob,
          x - 2,
          129 + dy + bob,
        );
        ctx.bezierCurveTo(
          x + 8,
          127 + dy + bob,
          x + 22,
          127 + dy + bob,
          x + 38,
          130 + dy * 0.8 + bob,
        );
        ctx.stroke();
      }
      ctx.strokeStyle = Gd.top;
      ctx.lineWidth = 5;
      traceSurfBackdropCrown(x, bob);
      ctx.bezierCurveTo(
        x + 100,
        143 + bob,
        x + 87,
        154 + bob,
        x + 76,
        151 + bob,
      );
      ctx.stroke();
      ctx.strokeStyle = Sea.hi;
      ctx.lineWidth = 1;
      traceSurfBackdropCrown(x, bob);
      ctx.bezierCurveTo(
        x + 99,
        142 + bob,
        x + 86,
        152 + bob,
        x + 76,
        149 + bob,
      );
      ctx.stroke();
      const spray = [
        [-32, 109],
        [-15, 103],
        [5, 98],
        [26, 99],
        [48, 104],
        [68, 116],
        [82, 130],
      ];
      for (let i = 0; i < spray.length; i++) {
        const [dx, dy] = spray[i],
          lift = (Math.floor(f / 8) + i) % 2;
        R(
          Math.round(x + dx),
          Math.round(dy + bob - lift),
          2 + (i % 2),
          1 + (i % 3 === 0 ? 1 : 0),
          i % 2 ? Sea.hi : Sea.hi2,
        );
      }
    }
  }
  function drawWorldAtmosphere(cx) {
    const L = G.level,
      T = L.theme,
      f = G.frame,
      world = L.world.id;
    if (world === "skateboarding" || L.meta.practice) {
      for (let i = 0; i < 12; i++) {
        const x = ((((i * 53 - cx * 0.11 + f * 0.18) % 470) + 470) % 470) - 35;
        const y = 158 + (i % 4) * 12,
          w = 9 + (i % 3) * 6;
        ctx.globalAlpha = 0.22 + (i % 3) * 0.08;
        R(Math.round(x), y, w, 1, i % 2 ? B.pinkHi : B.sunHi);
        R(
          Math.round(x + 2),
          y + 3,
          Math.max(2, w - 5),
          1,
          i % 2 ? B.teal : T.sea.hi,
        );
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 6; i++) {
        const x = Math.round(
          ((((i * 97 - cx * 0.17 + f * 0.12) % 520) + 520) % 520) - 40,
        );
        R(
          x,
          181 + (i % 2) * 7,
          14,
          1,
          i % 2 ? "rgba(255,159,203,.4)" : "rgba(255,211,138,.4)",
        );
      }
    } else if (world === "snowboarding") {
      for (let i = 0; i < 5; i++) {
        const x =
          ((((i * 118 + f * (0.24 + i * 0.04) - cx * 0.14) % 540) + 540) %
            540) -
          70;
        const y = 160 + i * 15;
        ctx.strokeStyle =
          i % 2 ? "rgba(255,255,255,.35)" : "rgba(185,218,245,.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 38, y - 3, x + 82, y + 1);
        ctx.stroke();
        R(Math.round(x + 18), y - 1, 2, 1, "#ffffff");
      }
    } else if (world === "mountain-biking") {
      for (let i = 0; i < 7; i++) {
        const x = ((((i * 83 + f * 0.1 - cx * 0.1) % 490) + 490) % 490) - 35;
        const y = 174 + (i % 3) * 13,
          w = 12 + (i % 4) * 5;
        ctx.globalAlpha = 0.16 + (i % 2) * 0.07;
        R(Math.round(x), y, w, 2, T.ground.grain2);
        R(
          Math.round(x + 5),
          y - 2,
          Math.max(4, w - 8),
          1,
          "rgba(255,230,200,.32)",
        );
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawBackground(cx) {
    const T = G.level.theme,
      L = G.level,
      f = G.frame;
    ctx.drawImage(sky(T), 0, 0);
    for (let i = 0; i < 34; i++) {
      const x = (((i * 73 - cx * 0.02) % VW) + VW) % VW,
        y = ((i * 37) % 70) + 3;
      if ((f + i * 13) % 90 < 80) {
        R(Math.round(x), y, 1, 1, B.ink);
        if (i % 5 === 0) {
          R(Math.round(x) - 1, y, 3, 1, B.dim);
          R(Math.round(x), y - 1, 1, 3, B.dim);
          R(Math.round(x), y, 1, 1, B.ink);
        }
      }
    }
    for (let i = -1; i < 4; i++) {
      const x = Math.round(i * 260 + 40 - cx * 0.06);
      cloud(T, x, 44 + (i & 1) * 22, 56 + (i & 1) * 18);
      cloud(T, x + 150, 78 - (i & 1) * 20, 40);
    }
    // sun
    const sx = Math.round(280 - cx * 0.03);
    if (T.sun.show) {
      const glow = ctx.createRadialGradient(sx, 146, 10, sx, 146, 84);
      glow.addColorStop(0, "rgba(255,211,138,.45)");
      glow.addColorStop(1, "rgba(255,211,138,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(sx - 84, 62, 168, 94);
      ctx.fillStyle = B.sun;
      ctx.beginPath();
      ctx.arc(sx, 148, 31, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = B.sunHi;
      ctx.beginPath();
      ctx.arc(sx, 148, 29, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#ffe9b0";
      ctx.beginPath();
      ctx.arc(sx - 6, 144, 16, Math.PI, 0);
      ctx.fill();
      if (T.sun.cut)
        for (const [y, h] of [
          [145, 3],
          [139, 2],
          [133, 2],
          [127, 1],
        ])
          R(sx - 32, y, 64, h, skyAt(T, y));
    }
    const vy = Math.round(
      Math.min(BACKDROP_PARALLAX_Y_MAX, Math.max(0, G.camY || 0) * 0.25),
    ); // keep tall-course scenery visible
    ctx.save();
    ctx.translate(0, -vy);
    // far repeating layer (0.18)
    const S = T.silhouette,
      SH = T.silhouetteHi;
    if (T.far === "pier")
      for (let k = -1; k < 6; k++) {
        const wx = Math.round(k * 900 + 320 - cx * 0.18);
        if (wx < -400 || wx > VW + 400) continue;
        R(wx - 80, 140, 520, 3, S);
        R(wx - 80, 140, 520, 1, SH);
        for (let i = 0; i < 44; i++) R(wx - 80 + i * 12, 143, 2, 8, S);
        booth(T, wx - 70, 124, 22, B.pink);
        booth(T, wx - 40, 124, 18, B.teal);
        booth(T, wx + 250, 124, 26, B.sun);
        booth(T, wx + 300, 124, 18, B.pink);
      }
    else if (T.far === "coast")
      for (let k = -1; k < 6; k++) {
        const wx = Math.round(k * 700 + 100 - cx * 0.18);
        ctx.fillStyle = S;
        ctx.beginPath();
        ctx.moveTo(wx, HORIZON);
        ctx.quadraticCurveTo(wx + 120, 118, wx + 260, 134);
        ctx.quadraticCurveTo(wx + 340, 144, wx + 420, HORIZON);
        ctx.fill();
        D(wx + 60, 136, 240, 14, SH);
      }
    else if (T.far === "ridge")
      for (let k = -1; k < 8; k++) {
        const wx = Math.round(k * 420 + 60 - cx * 0.18);
        ctx.fillStyle = S;
        ctx.beginPath();
        ctx.moveTo(wx - 120, HORIZON);
        ctx.lineTo(wx - 40, 112);
        ctx.lineTo(wx, 98);
        ctx.lineTo(wx + 50, 118);
        ctx.lineTo(wx + 110, 104);
        ctx.lineTo(wx + 200, HORIZON);
        ctx.fill();
        ctx.fillStyle = "#e9eef7";
        ctx.beginPath();
        ctx.moveTo(wx - 10, 104);
        ctx.lineTo(wx, 98);
        ctx.lineTo(wx + 12, 104);
        ctx.lineTo(wx + 5, 108);
        ctx.lineTo(wx - 3, 106);
        ctx.fill();
      }
    else if (T.far === "mesa")
      for (let k = -1; k < 8; k++) {
        const wx = Math.round(k * 460 + 80 - cx * 0.18);
        ctx.fillStyle = S;
        ctx.beginPath();
        ctx.moveTo(wx - 120, HORIZON);
        ctx.lineTo(wx - 100, 124);
        ctx.lineTo(wx - 20, 124);
        ctx.lineTo(wx, HORIZON);
        ctx.moveTo(wx + 60, HORIZON);
        ctx.lineTo(wx + 80, 116);
        ctx.lineTo(wx + 160, 116);
        ctx.lineTo(wx + 190, HORIZON);
        ctx.fill();
        R(wx - 100, 124, 80, 2, SH);
        R(wx + 80, 116, 80, 2, SH);
      }
    else if (T.far === "lake")
      for (let k = -1; k < 8; k++) {
        const wx = Math.round(k * 380 + 40 - cx * 0.18);
        R(wx, 138, 300, 12, S);
        for (let i = 0; i < 12; i++) {
          const px = wx + 10 + i * 24;
          ctx.fillStyle = S;
          ctx.beginPath();
          ctx.moveTo(px - 6, 138);
          ctx.lineTo(px, 122 - (i % 3) * 4);
          ctx.lineTo(px + 6, 138);
          ctx.fill();
        }
      }
    // landmarks for this level
    const span = L.W * TS - VW;
    for (const lm of L.meta.landmarks || []) {
      const at = L.dir < 0 ? 1 - lm.at : lm.at;
      const x = Math.round(VW / 2 + at * span * 0.18 - cx * 0.18);
      if (x < -200 || x > VW + 200) continue;
      drawLandmark(T, x, lm, L.dir);
    }
    // water / snowfield / canyon floor
    const Sea = T.sea;
    R(0, HORIZON, VW, VH - HORIZON + vy + 2, Sea.base);
    R(0, HORIZON, VW, 1, Sea.line);
    D(0, 176, VW, 64, Sea.d1);
    D(0, 206, VW, 34, Sea.d2);
    for (let j = 0; j < 16; j++) {
      const y = 152 + j * 5,
        sp = 0.08 + j * 0.012;
      for (let i = 0; i < 7; i++) {
        const x = Math.round(
            ((((i * 61 + j * 29 - cx * sp + f * 0.1 * L.dir) % (VW + 40)) +
              VW +
              40) %
              (VW + 40)) -
              20,
          ),
          w = 6 + ((i + j) % 3) * 4;
        R(x, y, w, 1, j < 6 ? Sea.wave : Sea.wave2);
        R(x, y, 2, 1, j < 6 ? Sea.hi : Sea.hi2);
      }
    }
    if (T.ground.style === "wave")
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        for (let x = -8; x <= VW + 8; x += 8) {
          const y =
            158 +
            j * 20 +
            Math.sin(
              (x + cx * (0.08 + j * 0.02) - f * (0.38 + j * 0.06)) /
                (22 + j * 5),
            ) *
              (2 + j * 0.3);
          if (x === -8) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = j < 2 ? Sea.wave : Sea.wave2;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    if (T.ground.style === "wave") drawSurfBackdrop(cx);
    else drawWorldAtmosphere(cx);
    if (T.sun.show)
      for (let j = 0; j < 9; j++) {
        const w = 48 - j * 5,
          x = sx - w / 2 + (((f >> 3) + j) % 2);
        R(Math.round(x), 153 + j * 6, w, 2, "rgba(255,211,138,.55)");
        R(
          Math.round(x) + 2,
          153 + j * 6,
          Math.max(2, w - 8),
          1,
          "rgba(255,233,176,.7)",
        );
      }
    // mid layer (0.5)
    const base = Math.floor((cx * 0.5) / 240);
    for (let i = -1; i < 4; i++) {
      const n = base + i,
        x = Math.round(n * 240 + 60 - cx * 0.5);
      if (T.mid === "palm") palm(T, x, 202, n % 2 ? 1 : -1);
      else if (T.mid === "pine") pine(T, x, 196, 60);
      else if (T.mid === "rock") rockPile(T, x, 196);
      else if (T.mid === "sage") sage(T, x, 196, n);
    }
    if (T.lamps) {
      const lb = Math.floor((cx * 0.7) / 220);
      for (let i = -1; i < 4; i++) {
        const n = lb + i,
          x = Math.round(n * 220 + 120 - cx * 0.7);
        if (x > -20 && x < VW + 20) lamp(x, n % 2 === 0);
      }
    }
    ctx.restore();
    if (T.flakes)
      for (let i = 0; i < 40; i++) {
        const x =
            (((i * 97 + f * (0.3 + (i % 3) * 0.2) * L.dir - cx * 0.3) % VW) +
              VW) %
            VW,
          y = (i * 53 + f * (0.5 + (i % 2) * 0.4)) % VH;
        R(
          Math.round(x),
          Math.round(y),
          1 + (i % 2),
          1 + (i % 2),
          "rgba(255,255,255,.8)",
        );
      }
  }

  function drawShopBody(x, top, w, h) {
    R(x - 1, top - 1, w + 2, h + 1, B.night);
    R(x, top, w, h, "#2d2357");
    R(x, top, 1, h, "#4a3b86");
    R(x + w - 1, top, 1, h, "#1d1736");
    for (let i = 0; i < h; i += 6) R(x + 1, top + i, w - 2, 1, "#261d4a");
  }
  function drawShopExtension(cx) {
    const L = G.level,
      x = L.shopC * TS - cx;
    if (x > VW || x < -130) return;
    const top = L.surfY(L.shopC + 3),
      bottom = L.rows * TS + 2;
    if (top < bottom) drawShopBody(x, top, 7 * TS, bottom - top);
  }
  function drawShop(cx) {
    const L = G.level,
      x = L.shopC * TS - cx;
    if (x > VW || x < -130) return;
    const gy = L.surfY(L.shopC + 3),
      top = gy - 6 * TS,
      h = 6 * TS,
      w = 7 * TS,
      f = G.frame;
    drawShopBody(x, top, w, h);
    R(x - 3, top - 2, w + 6, 4, "#4a3b86");
    R(x - 3, top - 2, w + 6, 1, "#6a58b0");
    R(x - 3, top + 2, w + 6, 1, "#1d1736");
    for (let i = 0; i < 8; i++) {
      const lx = x + 2 + i * 15;
      R(lx, top + 3, 1, 2, "#1d1736");
      R(lx - 1, top + 5, 3, 3, (f >> 4) % 2 === i % 2 ? B.sunHi : B.pink);
    }
    R(x + 8, top + 7, w - 16, 16, B.night);
    R(x + 8, top + 7, w - 16, 1, "#4a3b86");
    R(x + 8, top + 22, w - 16, 1, "#4a3b86");
    ctx.globalAlpha = 0.35 + 0.15 * Math.sin(f * 0.12);
    txt("SHRED SHACK", x + w / 2, top + 11, B.teal, 8, "center");
    ctx.globalAlpha = 1;
    txt("SHRED SHACK", x + w / 2, top + 10, B.tealHi, 8, "center");
    for (let i = 0; i < 7; i++) {
      const c = i % 2 ? B.pink : B.ink,
        cd = i % 2 ? B.pinkLo : "#c9bfae";
      R(x + i * 16, top + 26, 16, 7, c);
      R(x + i * 16, top + 26, 16, 1, i % 2 ? B.pinkHi : "#ffffff");
      R(x + i * 16, top + 32, 16, 1, cd);
      R(x + i * 16 + 2, top + 33, 12, 2, c);
      R(x + i * 16 + 5, top + 35, 6, 1, c);
      R(x + i * 16 + 2, top + 33, 12, 1, cd);
    }
    R(x - 2, top + 33, w + 4, 1, "rgba(18,14,34,.45)");
    const doorL = L.dir > 0 ? x + 43 : x + w - 69; // door faces the arriving player
    for (const wx of L.dir > 0 ? [x + 8, x + w - 32] : [x + 8, x + w - 32]) {
      if (wx > doorL - 26 && wx < doorL + 26) continue;
      R(wx - 1, top + 43, 26, 20, B.night);
      R(wx, top + 44, 24, 18, B.sun);
      R(wx, top + 44, 24, 2, B.sunHi);
      for (let i = 0; i < 6; i++) R(wx + 16 + i, top + 45 + i, 1, 1, B.ink);
      R(wx + 4, top + 48, 3, 12, "#7a4228");
      R(wx + 4, top + 48, 1, 12, "#a5612f");
      R(wx + 10, top + 48, 3, 12, B.teal);
      R(wx + 10, top + 48, 1, 12, B.tealHi);
      R(wx + 16, top + 48, 3, 12, B.pink);
      R(wx + 16, top + 48, 1, 12, B.pinkHi);
      R(wx + 1, top + 60, 22, 2, "#b5713a");
      R(wx + 1, top + 62, 22, 1, B.night);
    }
    R(doorL, top + h - 37, 26, 37, B.night);
    R(doorL + 1, top + h - 36, 24, 2, "#4a3b86");
    R(doorL + 3, top + h - 34, 20, 34, "#1d1736");
    R(doorL + 5, top + h - 30, 16, 10, "#2e2550");
    R(doorL + 6, top + h - 29, 14, 8, "#3a2160");
    R(doorL + 7, top + h - 28, 5, 1, "#4a3b86");
    R(doorL + 19, top + h - 18, 2, 2, B.sun);
    star(L.dir > 0 ? x + 30 : x + w - 30, top + h - 20, 4, 1.8, B.pink);
  }
  function drawCheckpoint(cx, foreground = false) {
    const L = G.level;
    if (L.checkC < 0) return;
    const x = L.checkC * TS + 6 - cx;
    if (x < -20 || x > VW + 20) return;
    const y = L.surfY(L.checkC) - 34,
      d = L.dir,
      wave = L.theme.ground.style === "wave",
      bottom = y + 34;
    if (!foreground) {
      R(x - 1, y - 1, 4, bottom - y + 2, O);
      R(x, y, 2, bottom - y, "#d8dceb");
      R(x, y, 1, bottom - y, "#ffffff");
      R(x - 1, y - 3, 4, 3, "#6f7290");
      R(x, y - 3, 1, 1, "#9ea3c0");
    }
    if (wave && !foreground) return;
    const on = G.checkpoint,
      c = on ? B.teal : "#6f7290",
      cd = on ? B.tealLo : "#4d5070",
      cl = on ? B.tealHi : "#8d90ad";
    const tip = d > 0 ? x + 17 : x - 15,
      bx = d > 0 ? x + 2 : x;
    ctx.fillStyle = O;
    ctx.beginPath();
    ctx.moveTo(bx, y - 1);
    ctx.lineTo(tip, y + 5);
    ctx.lineTo(bx, y + 11);
    ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.lineTo(tip - 2 * d, y + 5);
    ctx.lineTo(bx, y + 10);
    ctx.fill();
    R(d > 0 ? x + 2 : x - 6, y, 6, 1, cl);
    R(d > 0 ? x + 2 : x - 6, y + 9, 6, 1, cd);
    if (on) R(d > 0 ? x + 5 : x - 6, y + 4, 3, 2, B.ink);
  }
  function drawFlag(cx) {
    const L = G.level,
      d = L.dir,
      x = L.flagC * TS + (d > 0 ? 7 : 9) - cx;
    if (x < -30 || x > VW + 30) return;
    const gy = L.surfY(L.flagC),
      top = gy - 9 * TS,
      f = G.frame,
      bottom = gy - 6;
    R(x - 7, gy - 7, 16, 7, O);
    R(x - 6, gy - 6, 14, 6, "#4a3b86");
    R(x - 6, gy - 6, 14, 1, "#6a58b0");
    R(x - 5, gy - 3, 12, 1, "#2e2550");
    R(x - 1, top - 1, 4, bottom - top + 2, O);
    R(x, top, 2, bottom - top, "#d8dceb");
    R(x, top, 1, bottom - top, "#ffffff");
    ctx.fillStyle = O;
    ctx.beginPath();
    ctx.arc(x + 1, top - 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = B.sun;
    ctx.beginPath();
    ctx.arc(x + 1, top - 2, 3, 0, Math.PI * 2);
    ctx.fill();
    R(x - 1, top - 4, 2, 1, B.sunHi);
    const by = Math.round(
        G.state === "clear" && G.clear ? G.clear.flagY : top + 4,
      ),
      wv = Math.round(Math.sin(f * 0.15)) * 1;
    const fx = d > 0 ? x - 16 : x + 2;
    R(fx, by - 1, 16, 12, O);
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 5; j++)
        R(
          fx + 2 + i * 2,
          by + j * 2 + ((d > 0 ? i > 3 : i < 3) ? wv : 0),
          2,
          2,
          (i + j) % 2 ? B.night : B.ink,
        );
    R(fx + 2, by, 14, 1, "rgba(255,255,255,.5)");
  }
  function surfSurfaceY(worldX, row, frame) {
    const swell = Math.sin((worldX - frame * 0.38) / 112) * 9;
    const ripple = Math.sin((worldX + frame * 0.28) / 24) * 1.5;
    return Math.round(row * TS + 2 + swell + ripple);
  }
  function surfBandY(worldX, row, frame, offset) {
    return (
      surfSurfaceY(worldX, row, frame) +
      offset +
      Math.sin((worldX + frame * (0.18 + offset * 0.003)) / (88 + offset)) *
        (offset > 18 ? 3 : 1.5)
    );
  }
  function surfDeckY(
    worldX,
    runs,
    frame,
    offset = 0,
    band = false,
    curlStart = false,
    curlEnd = false,
  ) {
    const surface = (row) =>
      band
        ? surfBandY(worldX, row, frame, offset)
        : surfSurfaceY(worldX, row, frame) + offset;
    const smooth = (value) => value * value * (3 - 2 * value);
    let run = runs.length - 1;
    for (let i = 0; i < runs.length - 1; i++)
      if (worldX < runs[i].end * TS) {
        run = i;
        break;
      }
    let y = surface(runs[run].row);
    for (let i = 1; i < runs.length; i++) {
      const boundary = runs[i].start * TS,
        edge = 16,
        delta = worldX - boundary;
      if (Math.abs(delta) > edge) continue;
      const blend = smooth((delta + edge) / (edge * 2));
      y =
        surface(runs[i - 1].row) +
        (surface(runs[i].row) - surface(runs[i - 1].row)) * blend;
      break;
    }
    const start = runs[0].start * TS,
      end = runs[runs.length - 1].end * TS,
      curl = 8;
    if (curlStart && worldX < start + curl * 2) {
      const blend = Math.max(0, Math.min(1, (worldX - start) / (curl * 2)));
      y += (1 - smooth(blend)) * curl;
    }
    if (curlEnd && worldX > end - curl * 2) {
      const blend = Math.max(0, Math.min(1, (end - worldX) / (curl * 2)));
      y += (1 - smooth(blend)) * curl;
    }
    return y;
  }
  function traceSurfDeck(
    x0,
    x1,
    runs,
    cx,
    frame,
    offset = 0,
    band = false,
    curlStart = false,
    curlEnd = false,
  ) {
    ctx.beginPath();
    let first = true;
    for (let x = x0; x <= x1; x += 4) {
      const px = Math.min(x, x1),
        y = surfDeckY(px + cx, runs, frame, offset, band, curlStart, curlEnd);
      if (first) {
        ctx.moveTo(px, y);
        first = false;
      } else ctx.lineTo(px, y);
    }
  }
  function drawSurfDeck(cx, c0, c1) {
    const L = G.level,
      Gd = L.theme.ground,
      g = L.grid,
      frame = G.frame;
    const topAt = (c) => {
      for (let r = 0; r < L.rows; r++)
        if (g[r][c] === "#" && (r === 0 || g[r - 1][c] !== "#")) return r;
      return -1;
    };
    const drawGroup = (runs) => {
      if (!runs.length) return;
      const firstRun = runs[0],
        lastRun = runs[runs.length - 1],
        x0 = firstRun.start * TS - cx,
        x1 = lastRun.end * TS - cx;
      const topRow = Math.min(...runs.map((run) => run.row)),
        bottom = L.rows * TS + 4;
      const curlStart = firstRun.start > 0 && topAt(firstRun.start - 1) < 0;
      const curlEnd = lastRun.end < L.W && topAt(lastRun.end) < 0;
      const startY = surfDeckY(
        x0 + cx,
        runs,
        frame,
        0,
        false,
        curlStart,
        curlEnd,
      );
      const endY = surfDeckY(
        x1 + cx,
        runs,
        frame,
        0,
        false,
        curlStart,
        curlEnd,
      );
      traceSurfDeck(x0, x1, runs, cx, frame, 0, false, curlStart, curlEnd);
      ctx.quadraticCurveTo(x1 + 18, endY + 24, x1, bottom);
      ctx.lineTo(x0, bottom);
      ctx.quadraticCurveTo(x0 - 18, startY + 24, x0, startY);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      R(
        x0 - 18,
        topRow * TS - 12,
        x1 - x0 + 36,
        bottom - topRow * TS + 24,
        Gd.body,
      );
      for (const [depth, color, width] of [
        [5, Gd.ledge, 13],
        [17, Gd.ledge2, 11],
        [29, Gd.beam, 8],
        [41, Gd.beamLo, 7],
      ]) {
        traceSurfDeck(x0, x1, runs, cx, frame, depth, true, curlStart, curlEnd);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      }
      const flow = (frame * 0.75) % 72;
      for (let band = 0; band < 3; band++) {
        const depth = 9 + band * 14;
        for (let x = x0 - 72 + flow; x < x1 + 24; x += 36) {
          const y = surfDeckY(
            x + cx,
            runs,
            frame,
            depth,
            true,
            curlStart,
            curlEnd,
          );
          ctx.strokeStyle =
            band === 0 ? "rgba(255,255,255,.5)" : "rgba(122,243,221,.34)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 12, y - 2, x + 25, y);
          ctx.stroke();
        }
      }
      ctx.restore();
      traceSurfDeck(x0, x1, runs, cx, frame, 2, false, curlStart, curlEnd);
      ctx.strokeStyle = Gd.ledge2;
      ctx.lineWidth = 6;
      ctx.stroke();
      traceSurfDeck(x0, x1, runs, cx, frame, 0, false, curlStart, curlEnd);
      ctx.strokeStyle = Gd.top;
      ctx.lineWidth = 3;
      ctx.stroke();
      traceSurfDeck(x0, x1, runs, cx, frame, -2, false, curlStart, curlEnd);
      ctx.strokeStyle = Gd.hi;
      ctx.lineWidth = 1;
      ctx.stroke();
      const drift = (frame * 0.9) % 15;
      for (let x = x0 - 15 + drift; x < x1; x += 15) {
        if (x < x0) continue;
        const sy = surfDeckY(x + cx, runs, frame, 0, false, curlStart, curlEnd);
        R(Math.round(x), sy - 4, 3, 2, Gd.top);
        R(
          Math.round(x + 4),
          sy - 7 - ((Math.floor(x / 15) + frame) & 1),
          2,
          2,
          Gd.hi,
        );
        R(Math.round(x + 9), sy - 2, 2, 1, Gd.grain);
      }
    };
    const runs = [];
    let start = c0,
      row = topAt(c0);
    for (let c = c0 + 1; c <= c1 + 1; c++) {
      const next = c <= c1 ? topAt(c) : -1;
      if (next === row) continue;
      if (row >= 0) runs.push({ start, end: c, row });
      start = c;
      row = next;
    }
    let group = [];
    for (const run of runs) {
      if (group.length && group[group.length - 1].end !== run.start) {
        drawGroup(group);
        group = [];
      }
      group.push(run);
    }
    drawGroup(group);
  }
  function surfRailY(worldX, row, frame) {
    return Math.round(row * TS + 6 + Math.sin((worldX - frame * 0.6) / 14));
  }
  function traceSurfRail(x0, x1, row, cx, frame, offset = 0) {
    ctx.beginPath();
    let first = true;
    for (let x = x0; x <= x1; x += 4) {
      const px = Math.min(x, x1),
        y = surfRailY(px + cx, row, frame) + offset;
      if (first) {
        ctx.moveTo(px, y);
        first = false;
      } else ctx.lineTo(px, y);
    }
  }
  function drawRailSupport(x, top, bottom, surf = false) {
    const h = Math.max(2, bottom - top);
    R(Math.round(x) - 2, top, 5, h + 2, O);
    R(Math.round(x) - 1, top, 3, h, surf ? "#4d5070" : "#6f7290");
    R(Math.round(x), top, 1, h, "#8d90ad");
    R(Math.round(x) - 2, bottom - 1, 5, 2, "#9ea3c0");
  }
  function drawRailSupports(cx, c0, c1, r0, r1) {
    const L = G.level,
      g = L.grid,
      surf = L.theme.ground.style === "wave",
      frame = G.frame;
    const bottom = L.rows * TS + 2;
    for (let r = r0; r <= r1; r++) {
      let c = c0;
      while (c <= c1 + 1) {
        if (c > c1 || g[r][c] !== "=") {
          c++;
          continue;
        }
        let start = c,
          end = c;
        while (start > 0 && g[r][start - 1] === "=") start--;
        while (end < L.W - 1 && g[r][end + 1] === "=") end++;
        if (surf) {
          for (const wx of [start * TS + 6, (end + 1) * TS - 6]) {
            const x = wx - cx,
              top = surfRailY(wx, r, frame) + 4;
            if (x >= -8 && x <= VW + 8) drawRailSupport(x, top, bottom, true);
          }
        } else {
          const top = r * TS + 9;
          for (let supportC = start; supportC <= end; supportC++) {
            const atEnd = supportC === start || supportC === end;
            if (!atEnd && supportC % 4 !== 0) continue;
            const x = supportC * TS + 6 - cx;
            if (x >= -8 && x <= VW + 8) drawRailSupport(x, top, bottom);
          }
        }
        c = Math.max(c + 1, end + 1);
      }
    }
  }
  function drawSurfRails(cx, c0, c1, r0, r1) {
    const L = G.level,
      Gd = L.theme.ground,
      g = L.grid,
      frame = G.frame;
    const drawRun = (row, start, end) => {
      const x0 = start * TS - cx,
        x1 = end * TS - cx;
      traceSurfRail(x0, x1, row, cx, frame, 2);
      ctx.strokeStyle = O;
      ctx.lineWidth = 7;
      ctx.stroke();
      traceSurfRail(x0, x1, row, cx, frame, 1);
      ctx.strokeStyle = "#4d5070";
      ctx.lineWidth = 5;
      ctx.stroke();
      traceSurfRail(x0, x1, row, cx, frame);
      ctx.strokeStyle = "#d8dceb";
      ctx.lineWidth = 3;
      ctx.stroke();
      traceSurfRail(x0, x1, row, cx, frame, -1);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      ctx.stroke();
    };
    for (let r = r0; r <= r1; r++) {
      let start = -1;
      for (let c = c0; c <= c1 + 1; c++) {
        const foam = c <= c1 && g[r][c] === "=";
        if (foam && start < 0) start = c;
        else if (!foam && start >= 0) {
          drawRun(r, start, c);
          start = -1;
        }
      }
    }
  }
  function drawBlockTile(x, y, Bk) {
    R(x, y, 16, 16, Bk.dark);
    R(x + 1, y + 1, 14, 14, Bk.base);
    R(x + 1, y + 1, 14, 1, Bk.hi);
    R(x + 1, y + 1, 1, 14, Bk.hi);
    R(x + 1, y + 14, 14, 1, Bk.lo);
    R(x + 14, y + 1, 1, 14, Bk.lo);
    R(x + 2, y + 5, 12, 1, Bk.line);
    R(x + 2, y + 10, 12, 1, Bk.line);
    R(x + 2, y + 6, 12, 1, Bk.line2);
    R(x + 2, y + 11, 12, 1, Bk.line2);
    for (let i = 0; i < 9; i++) R(x + 3 + i, y + 12 - i, 1, 1, Bk.line);
    R(x + 2, y + 2, 1, 1, Bk.bolt);
    R(x + 13, y + 2, 1, 1, Bk.bolt);
    R(x + 2, y + 13, 1, 1, Bk.bolt);
    R(x + 13, y + 13, 1, 1, Bk.bolt);
    R(x + 3, y + 2, 1, 1, Bk.boltHi);
    R(x + 3, y + 13, 1, 1, Bk.boltHi);
  }
  function drawBlockExtension(x, top, bottom, Bk) {
    const h = bottom - top;
    if (h <= 0) return;
    R(x, top, TS, h, Bk.dark);
    R(x + 1, top, TS - 2, h, Bk.base);
    R(x + 1, top, 1, h, Bk.hi);
    R(x + TS - 2, top, 1, h, Bk.lo);
    for (let y = top; y < bottom; y += TS) {
      const bh = Math.min(TS, bottom - y);
      for (const [offset, color] of [
        [5, Bk.line],
        [6, Bk.line2],
        [10, Bk.line],
        [11, Bk.line2],
      ]) {
        if (offset < bh) R(x + 2, y + offset, TS - 4, 1, color);
      }
      for (let i = 0; i < 9; i++)
        if (12 - i < bh) R(x + 3 + i, y + 12 - i, 1, 1, Bk.line);
      if (2 < bh) {
        R(x + 2, y + 2, 1, 1, Bk.bolt);
        R(x + 13, y + 2, 1, 1, Bk.bolt);
        R(x + 3, y + 2, 1, 1, Bk.boltHi);
      }
      if (13 < bh) {
        R(x + 2, y + 13, 1, 1, Bk.bolt);
        R(x + 13, y + 13, 1, 1, Bk.bolt);
        R(x + 3, y + 13, 1, 1, Bk.boltHi);
      }
    }
  }
  function groundSurfaceY(L, c) {
    if (L.terrain) {
      const x = c * TS + 8,
        value = L.hAt ? L.hAt(x) : L.hm?.[Math.round(x)];
      return Number.isFinite(value) ? value : Infinity;
    }
    for (let r = 0; r < L.rows; r++) if (L.grid[r][c] === "#") return r * TS;
    return Infinity;
  }
  function tileMeetsGround(L, c, bottomRow) {
    if (bottomRow + 1 < L.rows && L.grid[bottomRow + 1][c] === "#") return true;
    if (!L.terrain) return false;
    const ground = groundSurfaceY(L, c),
      gap = ground - (bottomRow + 1) * TS;
    return Number.isFinite(gap) && gap >= -2 && gap < TS;
  }
  function drawBagExtension(x, top, bottom, Bg) {
    const h = bottom - top;
    if (h <= 0) return;
    R(x, top, TS, h, Bg.dark);
    R(x + 1, top, TS - 2, h, Bg.a);
    R(x + 1, top, 1, h, Bg.hi);
    R(x + TS - 2, top, 1, h, Bg.seam);
    for (let y = top; y < bottom; y += TS) {
      const bh = Math.min(TS, bottom - y);
      if (bh > 7) {
        R(x + 1, y + 7, 14, 2, Bg.dark);
        R(x + 7, y + 1, 1, 6, Bg.seam);
      }
      if (bh > 9) R(x + 1, y + 9, 14, Math.min(6, bh - 9), Bg.b);
    }
  }
  function drawHazardExtension(x, top, bottom, Hz) {
    const h = bottom - top;
    if (h <= 0) return;
    R(x, top, TS, h, Hz.dark);
    R(x + 1, top, TS - 2, h, Hz.base);
    R(x + 1, top, 1, h, Hz.hi);
    R(x + TS - 2, top, 1, h, Hz.lo);
    R(x + 4, top, 1, h, Hz.rib);
    R(x + 8, top, 1, h, Hz.rib);
    R(x + 11, top, 1, h, Hz.rib);
    R(x + 5, top, 1, h, Hz.hi);
    R(x + 12, top, 1, h, Hz.hi);
  }
  function drawPoleExtension(x, top, bottom) {
    const h = bottom - top;
    if (h <= 0) return;
    R(x - 1, top - 1, 4, h + 2, O);
    R(x, top, 2, h, "#d8dceb");
    R(x, top, 1, h, "#ffffff");
  }
  function drawMarkerExtensions(cx, bottom) {
    const L = G.level;
    if (L.checkC >= 0) {
      const x = L.checkC * TS + 6 - cx;
      if (x >= -20 && x <= VW + 20)
        drawPoleExtension(x, groundSurfaceY(L, L.checkC), bottom);
    }
    const x = L.flagC * TS + (L.dir > 0 ? 7 : 9) - cx;
    if (x >= -30 && x <= VW + 30)
      drawPoleExtension(x, groundSurfaceY(L, L.flagC), bottom);
  }
  function drawStructureExtensions(cx) {
    const L = G.level,
      g = L.grid,
      c0 = Math.max(0, Math.floor(cx / TS)),
      c1 = Math.min(L.W - 1, c0 + Math.ceil(VW / TS) + 1),
      bottom = L.rows * TS + 2;
    for (let c = c0; c <= c1; c++) {
      const bottomRows = { B: -1, S: -1, T: -1 };
      for (let r = 0; r < L.rows; r++)
        if (g[r][c] === "B" || g[r][c] === "S" || g[r][c] === "T")
          bottomRows[g[r][c]] = r;
      for (const tile of ["B", "S", "T"]) {
        const bottomRow = bottomRows[tile];
        if (
          bottomRow < 0 ||
          !tileMeetsGround(L, c, bottomRow) ||
          (tile === "T" && L.theme.ground.style === "wave")
        )
          continue;
        const bump = G.bumps.find((b) => b.c === c && b.r === bottomRow),
          offset = bump ? Math.round(Math.sin((bump.t / 10) * Math.PI) * 4) : 0,
          x = c * TS - cx,
          top = (bottomRow + 1) * TS - offset;
        if (tile === "B") drawBlockExtension(x, top, bottom, L.theme.block);
        else if (tile === "S") drawBagExtension(x, top, bottom, L.theme.bag);
        else drawHazardExtension(x, top, bottom, L.theme.hazard);
      }
    }
    drawRailSupports(cx, c0, c1, 0, L.rows - 1);
    drawMarkerExtensions(cx, bottom);
    drawShopExtension(cx);
  }
  function drawTiles(cx) {
    const L = G.level,
      T = L.theme,
      g = L.grid,
      Gd = T.ground,
      Bk = T.block,
      Hz = T.hazard,
      f = G.frame;
    const c0 = Math.max(0, Math.floor(cx / TS)),
      c1 = Math.min(L.W - 1, c0 + Math.ceil(VW / TS) + 1);
    const cy = Math.round(G.camY || 0),
      r0 = Math.max(0, Math.floor(cy / TS)),
      r1 = Math.min(L.rows - 1, r0 + Math.ceil(VH / TS) + 1);
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) {
        const ch = g[r][c];
        if (ch === ".") continue;
        const x = c * TS - cx;
        let y = r * TS;
        const b = G.bumps.find((b) => b.c === c && b.r === r);
        if (b) y -= Math.round(Math.sin((b.t / 10) * Math.PI) * 4);
        if (ch === "#" && Gd.style === "wave") {
          continue;
        } else if (ch === "#" && Gd.style === "rock") {
          // sandstone: dirt cap with pebbles, then horizontal strata bands with dithered seams
          const top = r === 0 || g[r - 1][c] !== "#";
          R(x, y, 16, 16, Gd.body);
          let yy = 0;
          if (top) {
            R(x, y, 16, 5, Gd.top);
            R(x, y, 16, 1, Gd.hi);
            R(x, y + 4, 16, 1, Gd.lo);
            R(x + 3, y + 2, 2, 1, Gd.grain);
            R(x + 10, y + 3, 2, 1, Gd.grain);
            R(x + 7 + (c % 3), y + 1, 1, 1, Gd.hi);
            R(x, y + 5, 16, 2, Gd.ledge);
            R(x, y + 7, 16, 1, Gd.ledge2);
            yy = 8;
          }
          for (; yy < 16; yy += 4) {
            const k = (r * 4 + yy / 4 + c) % 5;
            R(
              x,
              y + yy,
              16,
              2,
              k === 0 ? Gd.beam : k === 2 ? Gd.beamLo : Gd.body,
            );
            D(x, y + yy + 2, 16, 2, Gd.lattice);
          }
          if ((c * 7 + r * 3) % 6 === 0) {
            R(x + 4 + (c % 5), y + 9, 4, 2, Gd.beamHi);
            R(x + 4 + (c % 5), y + 11, 4, 1, Gd.beamLo);
          }
          const edgeL = c === 0 || g[r][c - 1] === ".",
            edgeR = c === L.W - 1 || g[r][c + 1] === ".";
          if (edgeL) {
            R(x, y, 1, 16, Gd.beamLo);
            R(x + 1, y, 1, 16, Gd.lattice);
          }
          if (edgeR) {
            R(x + 15, y, 1, 16, Gd.beamLo);
            R(x + 14, y, 1, 16, Gd.lattice);
          } // cliff faces
        } else if (ch === "#") {
          const top = r === 0 || g[r - 1][c] !== "#";
          R(x, y, 16, 16, Gd.body);
          if (top) {
            R(x, y, 16, 6, Gd.top);
            R(x, y, 16, 1, Gd.hi);
            R(x, y + 5, 16, 1, Gd.lo);
            R(x + 1, y + 2, 5, 1, Gd.grain);
            R(x + 9, y + 3, 5, 1, Gd.grain);
            R(x + 3, y + 4, 3, 1, Gd.grain2);
            const sx = c % 2 ? 11 : 4;
            R(x + sx, y, 1, 6, Gd.seam);
            R(x + sx + 1, y + 1, 1, 4, Gd.grain2);
            R(x + sx - 2, y + 2, 1, 1, Gd.nail);
            R(x + sx + 3, y + 2, 1, 1, Gd.nail);
            R(x + sx - 2, y + 1, 1, 1, Gd.nailHi);
            R(x + sx + 3, y + 1, 1, 1, Gd.nailHi);
            R(x, y + 6, 16, 2, Gd.ledge);
            R(x, y + 8, 16, 1, Gd.ledge2);
            if (c % 3 === 0) {
              R(x + 5, y + 9, 6, 7, Gd.beam);
              R(x + 5, y + 9, 1, 7, Gd.beamHi);
              R(x + 10, y + 9, 1, 7, Gd.beamLo);
            } else D(x, y + 9, 16, 7, Gd.lattice);
          } else if (c % 3 === 0) {
            R(x + 5, y, 6, 16, Gd.beam);
            R(x + 5, y, 1, 16, Gd.beamHi);
            R(x + 10, y, 1, 16, Gd.beamLo);
            R(x + 5, y + 7, 6, 1, Gd.beamLo);
            R(x + 5, y + 8, 6, 1, Gd.beamHi);
          } else {
            D(x, y, 16, 16, Gd.lattice);
            if (r === L.rows - 1) R(x, y + 13, 16, 3, Gd.foot);
          }
        } else if (ch === "S") {
          // landing stack: two bags/blocks per tile (sandbags in the desert, packed-snow blocks on the mountain)
          const Bg = T.bag || {
            dark: "#5a3a22",
            a: "#c9a46a",
            b: "#b8925a",
            hi: "#e3c48c",
            seam: "#8a6a3a",
          };
          R(x, y, 16, 16, Bg.dark);
          R(x + 1, y + 1, 14, 6, Bg.a);
          R(x + 1, y + 9, 14, 6, Bg.b);
          R(x + 1, y + 1, 14, 1, Bg.hi);
          R(x + 1, y + 9, 14, 1, Bg.hi);
          R(x + 1, y + 7, 14, 2, Bg.dark);
          R(x + 7, y + 1, 1, 6, Bg.seam);
          R(x + 4, y + 9, 1, 6, Bg.seam);
          R(x + 11, y + 9, 1, 6, Bg.seam);
          R(x + 1, y + 6, 14, 1, Bg.seam);
          R(x + 1, y + 14, 14, 1, Bg.seam);
        } else if (ch === "B") {
          drawBlockTile(x, y, Bk);
        } else if (ch === "?") {
          const lit = (f >> 4) % 3 === 0;
          R(x, y, 16, 16, "#3b1c4f");
          R(x + 1, y + 1, 14, 14, lit ? "#ff7fbb" : B.pink);
          R(x + 1, y + 1, 14, 1, "#ffd0e6");
          R(x + 1, y + 1, 1, 14, "#ffd0e6");
          R(x + 1, y + 14, 14, 1, B.pinkLo);
          R(x + 14, y + 1, 1, 14, B.pinkLo);
          R(x + 2, y + 2, 1, 1, B.ink);
          R(x + 13, y + 2, 1, 1, B.ink);
          R(x + 2, y + 13, 1, 1, B.pinkLo);
          R(x + 13, y + 13, 1, 1, B.pinkLo);
          star(x + 9, y + 9.5, 5, 2.2, B.pinkLo);
          star(x + 8, y + 8.5, 5, 2.2, B.ink);
          R(x + 7, y + 5, 1, 1, "#ffffff");
          if (lit) {
            const sw = ((f >> 1) % 24) - 4;
            if (sw > 0 && sw < 12)
              R(x + 1 + sw, y + 1, 2, 14, "rgba(255,255,255,.35)");
          }
        } else if (ch === "U") {
          R(x, y, 16, 16, "#3b1c4f");
          R(x + 1, y + 1, 14, 14, "#6d4470");
          R(x + 1, y + 1, 14, 1, "#8a5a8c");
          R(x + 1, y + 1, 1, 14, "#8a5a8c");
          R(x + 1, y + 14, 14, 1, "#4f2f55");
          R(x + 14, y + 1, 1, 14, "#4f2f55");
          R(x + 2, y + 2, 1, 1, "#3b1c4f");
          R(x + 13, y + 2, 1, 1, "#3b1c4f");
          R(x + 2, y + 13, 1, 1, "#3b1c4f");
          R(x + 13, y + 13, 1, 1, "#3b1c4f");
          R(x + 5, y + 5, 6, 6, "#5a3860");
        } else if (ch === "T") {
          const top = r === 0 || g[r - 1][c] !== "T";
          if (Gd.style === "wave") {
            if (!top) continue;
            const h = L.rows * TS + 2 - y;
            R(x, y, 16, h, Hz.dark);
            R(x + 1, y, 14, h, Hz.base);
            R(x + 1, y, 1, h, Hz.hi);
            R(x + 14, y, 1, h, Hz.lo);
            R(x + 4, y, 1, h, Hz.rib);
            R(x + 8, y, 1, h, Hz.rib);
            R(x + 11, y, 1, h, Hz.rib);
            R(x + 5, y, 1, h, Hz.hi);
            R(x + 12, y, 1, h, Hz.hi);
            R(x - 2, y - 1, 20, 6, O);
            R(x - 1, y, 18, 4, Hz.lid);
            R(x - 1, y, 18, 1, Hz.hi);
            R(x - 1, y + 3, 18, 1, Hz.lidLo);
            R(x + 5, y - 3, 6, 3, Hz.lid);
            R(x + 6, y - 3, 4, 1, Hz.hi);
          } else {
            R(x, y, 16, 16, Hz.dark);
            R(x + 1, y, 14, 16, Hz.base);
            R(x + 1, y, 1, 16, Hz.hi);
            R(x + 14, y, 1, 16, Hz.lo);
            R(x + 4, y, 1, 16, Hz.rib);
            R(x + 8, y, 1, 16, Hz.rib);
            R(x + 11, y, 1, 16, Hz.rib);
            R(x + 5, y, 1, 16, Hz.hi);
            R(x + 12, y, 1, 16, Hz.hi);
            if (top) {
              R(x - 2, y - 1, 20, 6, O);
              R(x - 1, y, 18, 4, Hz.lid);
              R(x - 1, y, 18, 1, Hz.hi);
              R(x - 1, y + 3, 18, 1, Hz.lidLo);
              R(x + 5, y - 3, 6, 3, Hz.lid);
              R(x + 6, y - 3, 4, 1, Hz.hi);
            } else {
              R(x + 1, y + 6, 14, 1, Hz.lo);
              R(x + 1, y + 7, 14, 1, Hz.hi);
            }
          }
        } else if (ch === "=") {
          if (Gd.style === "wave") continue;
          const ends =
            c === 0 ||
            g[r][c - 1] !== "=" ||
            c === L.W - 1 ||
            g[r][c + 1] !== "=";
          R(x, y + 9, 16, 1, "rgba(18,14,34,.35)");
          R(x, y + 4, 16, 1, "#ffffff");
          R(x, y + 5, 16, 2, "#d8dceb");
          R(x, y + 7, 16, 1, "#9ea3c0");
          R(x, y + 8, 16, 1, "#6f7290");
          if (ends) {
            R(x + 7, y + 5, 2, 2, "#9ea3c0");
            R(x + 7, y + 5, 1, 1, "#ffffff");
          }
          if ((c + (f >> 2)) % 12 === 0) R(x + 2, y + 4, 5, 1, "#ffffff");
        } else if (ch === "o") coinShape(x + 8, y + 8, f * 0.08 + c * 0.5);
      }
    if (Gd.style === "wave") {
      drawSurfDeck(cx, c0, c1);
      drawSurfRails(cx, c0, c1, r0, r1);
    }
  }
  function drawKickers(cx) {
    const L = G.level,
      Bk = L.theme.block,
      Gd = L.theme.ground,
      d = L.dir;
    for (const k of G.kickers) {
      const x = k.x - cx,
        y = k.y;
      if (x < -20 || x > VW + 20) continue;
      ctx.save();
      if (d < 0) {
        ctx.translate(x + 8, 0);
        ctx.scale(-1, 1);
        ctx.translate(-x - 8, 0);
      }
      if (Gd.style === "wave") {
        const row = Math.round((y + 10) / TS),
          leftWorld = k.x - 4,
          rightWorld = k.x + 19,
          lipWorld = k.x + 14;
        const leftY = surfSurfaceY(leftWorld, row, G.frame),
          rightY = surfSurfaceY(rightWorld, row, G.frame);
        const lipY =
          Math.min(
            surfSurfaceY(k.x + 8, row, G.frame),
            surfSurfaceY(lipWorld, row, G.frame),
          ) - 7;
        ctx.fillStyle = Gd.body;
        ctx.beginPath();
        ctx.moveTo(x - 4, leftY + 1);
        ctx.quadraticCurveTo(x + 6, leftY - 1, x + 14, lipY);
        ctx.quadraticCurveTo(x + 17, lipY + 2, x + 19, rightY + 1);
        ctx.quadraticCurveTo(x + 7, rightY + 2, x - 4, leftY + 1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = Gd.top;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - 4, leftY);
        ctx.quadraticCurveTo(x + 6, leftY - 1, x + 14, lipY);
        ctx.quadraticCurveTo(x + 17, lipY + 2, x + 19, rightY);
        ctx.stroke();
        ctx.strokeStyle = Gd.hi;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 2, leftY - 2);
        ctx.quadraticCurveTo(x + 7, leftY - 3, x + 14, lipY - 1);
        ctx.quadraticCurveTo(x + 17, lipY + 1, x + 18, rightY - 1);
        ctx.stroke();
        R(x + 13, lipY - 2, 2, 1, Gd.hi);
        R(x + 17, lipY - 1, 1, 2, Gd.hi);
        ctx.restore();
        continue;
      }
      ctx.fillStyle = O;
      ctx.beginPath();
      ctx.moveTo(x - 1, y + 10);
      ctx.quadraticCurveTo(x + 13, y + 10, x + 17, y - 1);
      ctx.lineTo(x + 17, y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = Bk.lo;
      ctx.beginPath();
      ctx.moveTo(x, y + 10);
      ctx.quadraticCurveTo(x + 13, y + 10, x + 16, y);
      ctx.lineTo(x + 16, y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = Bk.base;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 10);
      ctx.quadraticCurveTo(x + 13, y + 9, x + 15, y + 1);
      ctx.lineTo(x + 15, y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = Bk.hi;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y + 9.5);
      ctx.quadraticCurveTo(x + 13, y + 9.5, x + 15.5, y);
      ctx.stroke();
      for (let i = 2; i < 14; i += 3)
        R(x + i, Math.round(y + 10 - ((i - 2) / 13) * 8) + 1, 1, 1, Bk.line);
      R(x + 14, y, 2, 10, Bk.dark);
      R(x + 14, y, 1, 10, Bk.lo);
      R(x + 14, y, 2, 1, "#d8dceb");
      R(x + 13, y + 10, 4, 1, "rgba(18,14,34,.4)");
      ctx.restore();
    }
  }
  function surfGroundSurfaceY(worldX, contactY) {
    const L = G.level,
      c = Math.floor(worldX / TS),
      r = Math.floor(contactY / TS);
    if (r < 0 || r >= L.rows || c < 0 || c >= L.W || L.grid[r][c] !== "#")
      return null;
    return surfSurfaceY(worldX, r, G.frame);
  }
  function surfBoardOffset(p) {
    if (!p || p.dying || G.level.theme.ground.style !== "wave") return 0;
    const worldX = p.x + p.w / 2;
    if (p.onGround) {
      const surface = surfGroundSurfaceY(worldX, p.y + p.h);
      return surface === null ? 0 : surface - (p.y + 21);
    }
    if (p.onRail) {
      const row = Math.floor((p.y + p.h - 5) / TS),
        col = Math.floor(worldX / TS);
      if (
        row >= 0 &&
        row < G.level.rows &&
        col >= 0 &&
        col < G.level.W &&
        G.level.grid[row][col] === "="
      )
        return surfRailY(worldX, row, G.frame) - (p.y + 21);
    }
    return 0;
  }
  function drawSurfWake(cx) {
    if (
      !G.p ||
      G.state !== "play" ||
      G.level.theme.ground.style !== "wave" ||
      (!G.p.onGround && !G.p.onRail) ||
      Math.abs(G.p.vx) < 0.35
    )
      return;
    const p = G.p,
      d = p.vx < 0 ? -1 : 1,
      x = p.x + (d > 0 ? 1 : p.w - 1) - cx,
      y = p.y + p.h - 1 + surfBoardOffset(p);
    const Gd = G.level.theme.ground;
    for (let i = 0; i < 5; i++) {
      const drift = (G.frame * 1.2 + i * 7) % 34,
        alpha = 0.72 - drift / 50;
      ctx.globalAlpha = Math.max(0.16, alpha);
      R(
        Math.round(x - d * (4 + drift)),
        y - (i % 2),
        3 + (i % 3) * 2,
        1,
        i % 2 ? Gd.top : Gd.hi,
      );
      if (i < 2) R(Math.round(x - d * (8 + drift)), y - 3 - i, 1, 1, Gd.hi);
    }
    ctx.globalAlpha = 1;
  }
  function drawSkateTrail(christAir = false) {
    if (christAir) {
      const drift = (G.frame >> 1) % 4;
      ctx.globalAlpha = 0.42;
      R(-7 - drift, 13, 4, 1, "rgba(255,211,138,.65)");
      R(-12 - drift * 2, 15, 3, 1, "rgba(255,159,203,.4)");
      if ((G.frame >> 1) % 2) R(-10 - drift, 11, 1, 1, B.sunHi);
      ctx.globalAlpha = 1;
    } else if (G.p && G.p.onRail) {
      for (let i = 0; i < 4; i++) {
        const dx = -8 - ((G.frame * 1.4 + i * 5) % 12);
        R(dx, 20 - (i % 2), 2, 1, i % 2 ? B.sunHi : "#fff4c9");
        if (i < 2) R(dx - 1, 21 + i, 1, 1, B.pinkHi);
      }
    } else if (G.p && G.p.onGround && Math.abs(G.p.vx) > 0.6) {
      const drift = (G.frame >> 2) % 3;
      R(-7 - drift, 23, 5, 1, "rgba(255,211,138,.35)");
      R(-12 - drift * 2, 22, 3, 1, "rgba(255,159,203,.22)");
    }
  }
  function drawSnowPowder(christAir = false) {
    const p = G.p;
    if (!christAir && (!p || !p.onGround || Math.abs(p.vx) < 0.8)) return;
    const f = G.frame;
    const count = christAir ? 4 : 5,
      baseY = christAir ? 13 : 20;
    for (let i = 0; i < count; i++) {
      const x = -8 - i * 5 - ((f + i * 3) % 4),
        y = baseY + (i % 2) - Math.floor(i / 2);
      ctx.globalAlpha = (christAir ? 0.34 : 0.55) - i * 0.055;
      ell(x, y, 3 + i, 1.5, i % 2 ? "#dcecff" : "#ffffff");
    }
    ctx.globalAlpha = 1;
    R(-9, christAir ? 14 : 21, 6, 1, "rgba(255,255,255,.75)");
  }
  function drawDustTrail(christAir = false) {
    const p = G.p,
      T = G.level.theme;
    if (!christAir && (!p || !p.onGround || Math.abs(p.vx) < 0.8)) return;
    const f = G.frame;
    const count = christAir ? 4 : 5,
      baseY = christAir ? 14 : 22;
    for (let i = 0; i < count; i++) {
      const x = -7 - i * 5 - ((f + i * 5) % 5),
        y = baseY - (i % 2) * 2;
      ctx.globalAlpha = (christAir ? 0.3 : 0.42) - i * 0.05;
      ell(x, y, 2 + i, 1.5 + i * 0.25, i % 2 ? T.ground.grain2 : T.ground.hi);
    }
    ctx.globalAlpha = 1;
    R(-8, christAir ? 14 : 22, 4, 1, T.ground.lo);
  }
  function drawJelly(x, y, C, dead = false) {
    const bob = (G.frame >> 3) % 2;
    if (dead) {
      R(x, y + 6, 14, 5, O);
      R(x + 1, y + 7, 12, 3, C.base);
      R(x + 3, y + 7, 8, 1, C.hi);
      R(x + 2, y + 9, 10, 1, C.lo);
      return;
    }
    ctx.fillStyle = O;
    ctx.beginPath();
    ctx.moveTo(x, y + 7);
    ctx.lineTo(x + 1, y + 3);
    ctx.quadraticCurveTo(x + 7, y - 2, x + 13, y + 3);
    ctx.lineTo(x + 14, y + 7);
    ctx.lineTo(x + 11, y + 9);
    ctx.lineTo(x + 3, y + 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.base;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 7);
    ctx.lineTo(x + 3, y + 3);
    ctx.quadraticCurveTo(x + 7, y + 1, x + 11, y + 3);
    ctx.lineTo(x + 12, y + 7);
    ctx.lineTo(x + 10, y + 8);
    ctx.lineTo(x + 4, y + 8);
    ctx.closePath();
    ctx.fill();
    R(x + 4, y + 2 + bob, 6, 1, C.hi);
    R(x + 3, y + 7, 8, 1, C.mid);
    R(x + 5, y + 4, 1, 1, C.spot);
    R(x + 9, y + 4, 1, 1, C.spot);
    R(x + 4, y + 5, 2, 2, C.eye);
    R(x + 8, y + 5, 2, 2, C.eye);
    R(x + 5, y + 6, 1, 1, O);
    R(x + 9, y + 6, 1, 1, O);
    const sway = (G.frame >> 3) % 2;
    for (const [tx, len] of [
      [2, 4],
      [5, 5],
      [8, 5],
      [11, 4],
    ]) {
      const dx = sway && (tx === 5 || tx === 11) ? 1 : 0;
      R(x + tx + dx - 1, y + 8, 3, len, O);
      R(x + tx + dx, y + 8, 1, len - 1, C.lo);
      R(x + tx + dx + 1, y + 8 + len - 1, 1, 1, C.hi);
    }
  }
  function drawJellyWash(x, surfaceY, Gd) {
    R(x - 2, surfaceY, 18, 1, Gd.hi);
    R(x, surfaceY + 1, 14, 2, Gd.ledge2);
    R(x - 4, surfaceY - 1, 3, 1, Gd.top);
    R(x + 13, surfaceY - 1, 3, 1, Gd.top);
  }
  function drawEnemies(cx) {
    const T = G.level.theme,
      C = T.crab,
      Gl = T.gull,
      f = G.frame;
    for (const e of G.enemies) {
      if (e.gone) continue;
      let y = Math.round(e.y),
        waterY = null;
      if (e.type === "crab" && T.ground.style === "wave" && !e.flung) {
        waterY = surfGroundSurfaceY(e.x + e.w / 2, e.y + e.h);
        if (waterY !== null) y = Math.round(waterY - e.h);
      }
      const x = Math.round(e.x - cx);
      if (x < -20 || x > VW + 20) continue;
      ctx.save();
      const sx = e.type === "gull" && e.vx > 0 ? -1 : 1,
        sy = e.flung ? -1 : 1;
      if (sx < 0 || sy < 0) {
        ctx.translate(x + 7, y + 5);
        ctx.scale(sx, sy);
        ctx.translate(-x - 7, -y - 5);
      }
      if (e.type === "crab") {
        if (T.ground.style === "wave") {
          drawJelly(x, y, C, e.dead && !e.flung);
          if (waterY !== null) drawJellyWash(x, waterY, T.ground);
          ctx.restore();
          continue;
        }
        if (e.dead && !e.flung) {
          R(x, y + 5, 14, 6, O);
          R(x + 1, y + 6, 12, 4, C.base);
          R(x + 3, y + 6, 8, 1, C.hi);
          R(x + 2, y + 9, 10, 1, C.lo);
          ctx.restore();
          continue;
        }
        const step = (f >> 3) % 2,
          cl = (f >> 4) % 2;
        for (const lx of [1, 4 + step, 9 - step, 12]) {
          R(x + lx - 1, y + 8, 3, 3, O);
          R(x + lx, y + 8, 1, 2, C.lo);
        }
        R(x - 1, y + cl, 5, 5, O);
        R(x + 10, y + cl, 5, 5, O);
        R(x, y + 1 + cl, 3, 3, C.base);
        R(x + 11, y + 1 + cl, 3, 3, C.base);
        R(x, y + 1 + cl, 3, 1, C.hi);
        R(x + 11, y + 1 + cl, 3, 1, C.hi);
        R(x + 1, y + 3 + cl, 1, 1, C.lo);
        R(x + 12, y + 3 + cl, 1, 1, C.lo);
        R(x + 1, y + 2, 12, 8, O);
        R(x + 2, y + 3, 10, 6, C.base);
        R(x + 3, y + 3, 8, 1, C.hi);
        R(x + 3, y + 8, 8, 1, C.lo);
        R(x + 2, y + 6, 10, 1, C.mid);
        R(x + 5, y + 4, 1, 1, C.spot);
        R(x + 8, y + 5, 1, 1, C.spot);
        R(x + 4, y, 1, 3, C.lo);
        R(x + 9, y, 1, 3, C.lo);
        R(x + 2, y - 2, 4, 3, O);
        R(x + 8, y - 2, 4, 3, O);
        R(x + 3, y - 1, 2, 2, C.eye);
        R(x + 9, y - 1, 2, 2, C.eye);
        R(x + 4, y, 1, 1, O);
        R(x + 9, y, 1, 1, O);
      } else {
        const up = Math.sin(e.t * 0.3) > 0;
        if (!up) {
          R(x + 4, y + 5, 8, 5, O);
          R(x + 5, y + 6, 6, 3, Gl.shade);
          R(x + 5, y + 6, 6, 1, Gl.body);
        }
        R(x + 2, y + 2, 10, 6, O);
        R(x, y + 1, 6, 5, O);
        R(x + 3, y + 3, 8, 4, Gl.body);
        R(x + 1, y + 2, 4, 3, Gl.body);
        R(x + 3, y + 6, 8, 1, Gl.shade);
        R(x + 1, y + 4, 4, 1, Gl.shade);
        R(x - 2, y + 2, 3, 3, O);
        R(x - 1, y + 3, 2, 1, Gl.beak);
        R(x - 1, y + 4, 1, 1, Gl.beakLo);
        R(x + 2, y + 3, 1, 1, O);
        R(x + 2, y + 2, 1, 1, B.ink);
        R(x + 11, y + 4, 3, 2, Gl.tail);
        R(x + 12, y + 4, 2, 1, Gl.tailHi);
        if (up) {
          R(x + 4, y - 2, 8, 5, O);
          R(x + 5, y - 1, 6, 4, Gl.shade);
          R(x + 5, y - 1, 6, 1, Gl.body);
          R(x + 9, y - 1, 2, 1, Gl.body);
        }
      }
      ctx.restore();
    }
  }
  /* ----- player ----- */
  const SKINS = {
    rook: {
      skin: "#c98d64",
      skinHi: "#dca37a",
      skinLo: "#a8714d",
      hair: "#ff7a2f",
      hairHi: "#ffa15a",
      hairLo: "#d85f1c",
      shirt: B.teal,
      shirtHi: B.tealHi,
      shirtLo: B.tealLo,
      logo: B.pink,
      pants: "#2b3a67",
      pantsHi: "#3d4f8a",
      shoe: "#f2e6c9",
      shoeLo: "#d8c9a8",
      deck: "#1e1a2e",
      deckHi: "#3a3550",
      grip: B.pink,
      gripHi: B.pinkHi,
      horns: false,
    },
    goat: {
      skin: "#ffcf4a",
      skinHi: "#fff2a8",
      skinLo: "#d9a520",
      hair: "#fff2a8",
      hairHi: "#ffffff",
      hairLo: "#e0b830",
      shirt: "#b8781a",
      shirtHi: "#ffcf4a",
      shirtLo: "#8a5a10",
      logo: B.ink,
      pants: "#8a5a10",
      pantsHi: "#b8781a",
      shoe: "#fff2a8",
      shoeLo: "#e0b830",
      deck: "#b8781a",
      deckHi: "#ffcf4a",
      grip: B.ink,
      gripHi: "#ffffff",
      horns: true,
    },
    /* MTB world: freeride race-kit palette (themes.js PP.KIT_MTB). Black jersey, white chest band,
     red sleeves, white pants with a bolt-pattern hip band, black cap, shades, white kicks / gum sole. */
    mtb: (() => {
      const K = PP.KIT_MTB;
      return {
        skin: "#c98d64",
        skinHi: "#dca37a",
        skinLo: "#a8714d",
        hair: K.black,
        hairHi: K.blackHi,
        hairLo: K.black,
        cap: true,
        shades: true,
        shirt: K.black,
        shirtHi: K.blackHi,
        shirtLo: K.black,
        logo: K.white,
        band: true,
        sleeve: K.red,
        pants: K.white,
        pantsHi: K.whiteLo,
        pantsStripe: K.red,
        shoe: K.white,
        shoeLo: K.gum,
        deck: K.black,
        deckHi: K.blackHi,
        grip: K.red,
        gripHi: K.redHi,
        horns: false,
        vehicle: "bike",
      };
    })(),
  };
  SKINS.snow = {
    skin: "#c98d64",
    skinHi: "#dca37a",
    skinLo: "#a8714d",
    hair: B.pink,
    hairHi: B.pinkHi,
    hairLo: B.pinkLo,
    cap: true,
    shades: true,
    shirt: B.teal,
    shirtHi: B.tealHi,
    shirtLo: B.tealLo,
    logo: B.ink,
    sleeve: B.tealLo,
    pants: "#2a2740",
    pantsHi: "#3a3650",
    shoe: "#15141a",
    shoeLo: "#2e2d38",
    deck: "#f4f2ee",
    deckHi: "#ffffff",
    grip: B.teal,
    gripHi: B.tealHi,
    horns: false,
    vehicle: "snowboard",
    binding: "#15141a",
  };
  const skinFor = () =>
    G.skin === "goat"
      ? SKINS.goat
      : SKINS[(G.level.theme || {}).playerSkin] || SKINS.rook;
  /* pixel line for bike tubes */
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++)
      R(
        Math.round(x0 + ((x1 - x0) * i) / n),
        Math.round(y0 + ((y1 - y0) * i) / n),
        1,
        1,
        c,
      );
  }
  const WHEEL = [
    [0, -3],
    [1, -3],
    [-1, -3],
    [2, -2],
    [-2, -2],
    [3, -1],
    [-3, -1],
    [3, 0],
    [-3, 0],
    [3, 1],
    [-3, 1],
    [2, 2],
    [-2, 2],
    [1, 3],
    [0, 3],
    [-1, 3],
  ];
  function wheel(x, y, ang) {
    for (const [dx, dy] of WHEEL) R(x + dx, y + dy, 1, 1, O);
    R(x - 2, y - 2, 5, 5, "rgba(0,0,0,0)");
    for (const [dx, dy] of [
      [2, -1],
      [2, 0],
      [2, 1],
      [-2, -1],
      [-2, 0],
      [-2, 1],
      [-1, -2],
      [0, -2],
      [1, -2],
      [-1, 2],
      [0, 2],
      [1, 2],
    ])
      R(x + dx, y + dy, 1, 1, "#9ea3c0");
    R(
      x + Math.round(Math.cos(ang) * 1.5),
      y + Math.round(Math.sin(ang) * 1.5),
      1,
      1,
      "#d8dceb",
    );
    R(
      x - Math.round(Math.cos(ang) * 1.5),
      y - Math.round(Math.sin(ang) * 1.5),
      1,
      1,
      "#d8dceb",
    );
    R(x, y, 1, 1, "#6f7290");
  }
  /* Mountain bike under the rider. Rider local coords: body x 0..10, feet at y 17. Rear axle (0,19),
   front axle (12,19), bottom bracket (5,17), saddle (2..4,11), head tube (10,12), bars (10..12,10).
   barScale squeezes the bars for a bar spin. */
  function drawBike(K, barScale = 1) {
    const F = K.deck,
      FH = K.deckHi,
      A = K.grip,
      ang = G.frame * 0.35 * (G.p && G.p.facing < 0 ? -1 : 1);
    wheel(0, 19, ang);
    wheel(12, 19, ang + 0.7);
    pline(0, 19, 5, 17, F);
    pline(5, 17, 3, 12, F);
    pline(5, 17, 10, 12, F);
    pline(3, 12, 10, 12, F);
    pline(10, 12, 12, 19, F);
    pline(5, 16, 9, 12, FH);
    R(3, 11, 3, 1, O);
    R(2, 11, 3, 1, F);
    R(2, 10, 3, 1, A); // top-tube highlight, saddle
    pline(5, 17, 9, 14, O);
    pline(6, 17, 9, 14, A);
    R(8, 14, 1, 3, "#9ea3c0");
    pline(10, 12, 11, 18, FH);
    R(10, 12, 1, 2, A);
    R(4, 18, 1, 1, "#9ea3c0");
    R(6, 18, 1, 1, "#9ea3c0");
    R(5, 17, 1, 1, "#d8dceb"); // pedals, crank
    const bw = Math.max(1, Math.round(3 * Math.abs(barScale)));
    R(10, 11, 1, 1, F);
    R(11 - Math.floor((bw - 1) / 2), 10, bw, 1, O);
    R(11 - Math.floor((bw - 1) / 2), 10, bw, 1, FH);
    R(11, 10, 1, 1, A);
  }
  /* Snowboard under the rider: 20 px, nose and tail lifted, two bindings at the feet, base stripe. */
  function drawSnowboard(K) {
    const bnd = K.binding || O;
    ctx.fillStyle = O;
    ctx.beginPath();
    ctx.moveTo(-9, 20);
    ctx.lineTo(-7, 17);
    ctx.lineTo(13, 17);
    ctx.lineTo(18, 19);
    ctx.lineTo(15, 22);
    ctx.lineTo(-7, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = K.deck;
    ctx.beginPath();
    ctx.moveTo(-7, 19);
    ctx.lineTo(-5, 18);
    ctx.lineTo(13, 18);
    ctx.lineTo(16, 19);
    ctx.lineTo(14, 21);
    ctx.lineTo(-6, 21);
    ctx.closePath();
    ctx.fill();
    pline(-5, 19, 14, 18, K.deckHi);
    pline(-5, 21, 14, 20, K.grip);
    R(2, 20, 4, 1, K.gripHi);
    R(-7, 18, 2, 1, K.deck);
    R(14, 18, 3, 1, K.deck);
    R(-1, 17, 4, 2, bnd);
    R(6, 17, 4, 2, bnd);
    R(0, 17, 2, 1, "#6f7290");
    R(7, 17, 2, 1, "#6f7290"); // bindings + highbacks
  }
  function drawBoard(K, dx, dy, w) {
    R(dx - 1, dy - 1, w + 2, 4, O);
    R(dx, dy, w, 2, K.deck);
    R(dx, dy, w, 1, K.deckHi);
    R(dx, dy + 2, w, 1, K.grip);
    R(dx + 2, dy + 2, 3, 1, K.gripHi);
    R(dx - 1, dy - 1, 2, 1, K.deck);
    R(dx + w - 1, dy - 1, 2, 1, K.deck);
  }
  function drawSkateboard(K, dx = 0) {
    ctx.save();
    ctx.translate(dx + 5, 19);
    ctx.rotate(-0.06);
    ctx.translate(-5, -19);
    ctx.fillStyle = O;
    ctx.beginPath();
    ctx.moveTo(-7, 20);
    ctx.quadraticCurveTo(-6, 17, -3, 18);
    ctx.lineTo(13, 18);
    ctx.quadraticCurveTo(16, 18, 17, 20);
    ctx.lineTo(15, 21);
    ctx.lineTo(-5, 21);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = K.deck;
    ctx.beginPath();
    ctx.moveTo(-5, 20);
    ctx.quadraticCurveTo(-4, 18.5, -2, 19);
    ctx.lineTo(12, 19);
    ctx.quadraticCurveTo(14, 19, 15, 20);
    ctx.lineTo(14, 20.5);
    ctx.lineTo(-4, 20.5);
    ctx.closePath();
    ctx.fill();
    R(-2, 19, 15, 1, K.deckHi);
    R(-2, 20, 14, 1, K.grip);
    R(1, 20, 4, 1, K.gripHi);
    R(-1, 21, 5, 1, "#6f7290");
    R(9, 21, 5, 1, "#6f7290");
    R(-2, 22, 3, 2, O);
    R(11, 22, 3, 2, O);
    R(-1, 22, 1, 1, "#fff4e0");
    R(12, 22, 1, 1, "#fff4e0");
    R(-1, 23, 1, 1, K.gripHi);
    R(12, 23, 1, 1, K.gripHi);
    ctx.restore();
  }
  function drawSurfboard(K, dx = 0) {
    const deck = G.skin === "goat" ? K.deck : "#f4f2ee",
      hi = G.skin === "goat" ? K.deckHi : "#ffffff";
    ctx.save();
    ctx.translate(dx + 5, 20);
    ctx.rotate(-0.18);
    ctx.translate(-5, -20);
    ctx.fillStyle = O;
    ctx.beginPath();
    ctx.moveTo(-8, 21);
    ctx.lineTo(-5, 19);
    ctx.lineTo(7, 18);
    ctx.lineTo(19, 16);
    ctx.lineTo(20, 17);
    ctx.lineTo(16, 20);
    ctx.lineTo(8, 21);
    ctx.lineTo(-5, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = deck;
    ctx.beginPath();
    ctx.moveTo(-6, 21);
    ctx.lineTo(-4, 19);
    ctx.lineTo(7, 18.5);
    ctx.lineTo(18, 16.8);
    ctx.lineTo(16, 19.2);
    ctx.lineTo(8, 20);
    ctx.lineTo(-4, 21.3);
    ctx.closePath();
    ctx.fill();
    pline(-3, 20, 16, 17, hi);
    pline(-2, 21, 11, 19, K.grip);
    R(-1, 18, 5, 1, K.grip);
    R(0, 18, 3, 1, K.gripHi);
    ctx.fillStyle = O;
    ctx.beginPath();
    ctx.moveTo(-4, 21);
    ctx.lineTo(-1, 24);
    ctx.lineTo(0, 21);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function drawSurfTailWash(christAir = false) {
    const Gd = G.level.theme.ground,
      tick = (G.frame >> 2) % 3;
    if (christAir) {
      ctx.globalAlpha = 0.42;
      for (let i = 0; i < 4; i++) {
        const x = -8 - i * 4 - ((G.frame + i * 2) % 3),
          y = 12 + (i % 2);
        R(x, y, 3 + i, 1, i % 2 ? Gd.top : Gd.hi);
        if (i < 2) R(x - 1, y - 2, 1, 1, "rgba(255,255,255,.7)");
      }
      ctx.globalAlpha = 1;
      return;
    }
    R(-9, 21 + (tick === 2 ? 1 : 0), 10, 2, Gd.ledge2);
    R(-8, 20, 7, 1, Gd.top);
    R(-6, 19, 3, 1, Gd.hi);
    R(-11, 21 + tick, 2, 1, "rgba(255,255,255,.75)");
    R(-3, 19 + tick, 1, 1, Gd.hi);
  }
  function drawBody(K, c, armsOut, dead) {
    const legTop = 12 + c,
      legH = Math.max(3, 6 - c);
    R(0, legTop, 4, legH + 1, O);
    R(5, legTop, 4, legH + 1, O);
    R(1, legTop, 3, legH, K.pants);
    R(6, legTop, 3, legH, K.pants);
    R(1, legTop, 1, legH, K.pantsHi);
    R(6, legTop, 1, legH, K.pantsHi);
    R(0, 17, 4, 1, K.shoe);
    R(6, 17, 4, 1, K.shoe);
    R(0, 17, 1, 1, K.shoeLo);
    R(6, 17, 1, 1, K.shoeLo);
    if (K.pantsStripe) {
      R(3, legTop, 1, legH, K.pantsStripe);
      R(8, legTop, 1, legH, K.pantsStripe);
    }
    R(0, 5 + c, 10, 8, O);
    R(1, 6 + c, 8, 6, K.shirt);
    R(1, 6 + c, 8, 1, K.shirtHi);
    R(1, 10 + c, 8, 2, K.shirtLo);
    R(8, 6 + c, 1, 6, K.shirtLo);
    R(2, 7 + c, 2, 2, K.logo);
    if (K.band) {
      R(1, 10 + c, 8, 2, K.logo);
      D(1, 10 + c, 8, 2, K.shirt);
    } // bolt-pattern hip band
    const arm = K.sleeve || K.skin,
      armHi = K.sleeve ? K.sleeve : K.skinHi;
    if (K.vehicle === "bike") {
      for (let i = 0; i < 4; i++) {
        R(8 + i, 7 + c + i, 2, 2, O);
      }
      for (let i = 0; i < 3; i++)
        R(9 + i, 8 + c + i, 1, 1, i < 2 ? arm : K.skin);
      R(9, 8 + c, 1, 1, armHi);
    } // arm reaches forward to the bars
    else if (armsOut) {
      R(-3, 6 + c, 4, 4, O);
      R(9, 5 + c, 4, 4, O);
      R(-2, 7 + c, 3, 2, arm);
      R(9, 6 + c, 3, 2, arm);
      R(-2, 7 + c, 3, 1, armHi);
      R(9, 6 + c, 3, 1, armHi);
      if (K.sleeve) {
        R(-2, 8 + c, 1, 1, K.skin);
        R(11, 7 + c, 1, 1, K.skin);
      }
    } else {
      R(5, 7 + c, 3, 5, K.sleeve || K.shirtLo);
      R(5, 8 + c, 2, 4, K.sleeve ? K.sleeve : K.skin);
      R(5, 8 + c, 1, 4, K.sleeve ? K.sleeve : K.skinHi);
      R(5, 12 + c, 2, 1, K.skin);
    }
    R(1, c - 1, 8, 8, O);
    R(2, 1 + c, 6, 5, K.skin);
    R(2, 1 + c, 1, 5, K.skinHi);
    R(7, 2 + c, 1, 4, K.skinLo);
    R(1, c, 7, 2, K.hair);
    R(7, 1 + c, 3, 1, K.hair);
    R(1, c, 7, 1, K.hairHi);
    R(1, 2 + c, 1, 2, "#3a2418");
    R(8, 2 + c, 1, 1, K.hairLo);
    if (K.cap) {
      R(0, c - 1, 9, 1, O);
      R(1, c, 7, 2, K.hair);
      R(7, 1 + c, 4, 1, K.hair);
      R(1, c, 7, 1, K.hairHi);
      R(8, 1 + c, 3, 1, K.hairHi);
      R(1, 2 + c, 1, 2, K.skin);
    } // flat brim cap
    if (K.horns) {
      R(0, c - 3, 2, 3, O);
      R(7, c - 3, 2, 3, O);
      R(0, c - 2, 1, 2, K.skinHi);
      R(8, c - 2, 1, 2, K.skinHi);
      R(2, 5 + c, 4, 2, O);
      R(3, 5 + c, 2, 2, K.hairHi);
    }
    if (K.shades) {
      R(3, 3 + c, 5, 1, O);
      R(4, 3 + c, 1, 1, "#3a3650");
      R(7, 3 + c, 1, 1, "#3a3650");
    } else {
      R(6, 3 + c, 1, 1, O);
      if (dead) R(4, 3 + c, 1, 1, O);
    }
    R(7, 5 + c, 1, 1, K.skinLo);
  }
  function thickLine(x0, y0, x1, y1, width, color) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)),
      off = Math.floor(width / 2);
    for (let i = 0; i <= n; i++)
      R(
        Math.round(x0 + ((x1 - x0) * i) / n) - off,
        Math.round(y0 + ((y1 - y0) * i) / n) - off,
        width,
        width,
        color,
      );
  }
  function drawChristAirBody(K, spread) {
    const lift = Math.round(2 * spread),
      reach = Math.round(3 * spread),
      armY = 7 - lift;
    const leftHand = -8 - reach,
      rightHand = 16,
      leftFoot = -3 - reach,
      rightFoot = 13 + reach;
    const arm = K.sleeve || K.skin,
      pants = K.pants;
    thickLine(3, 12, leftFoot, 19 - lift, 4, O);
    thickLine(3, 12, leftFoot, 19 - lift, 2, pants);
    thickLine(7, 12, rightFoot, 19 - lift, 4, O);
    thickLine(7, 12, rightFoot, 19 - lift, 2, pants);
    R(leftFoot - 3, 17 - lift, 5, 3, O);
    R(leftFoot - 2, 18 - lift, 4, 1, K.shoe);
    R(leftFoot - 2, 18 - lift, 1, 1, K.shoeLo);
    R(rightFoot - 2, 17 - lift, 5, 3, O);
    R(rightFoot - 2, 18 - lift, 4, 1, K.shoe);
    R(rightFoot - 2, 18 - lift, 1, 1, K.shoeLo);
    thickLine(2, 8, leftHand + 3, armY, 4, O);
    thickLine(2, 8, leftHand + 3, armY, 2, arm);
    thickLine(8, 8, rightHand - 2, armY, 4, O);
    thickLine(8, 8, rightHand - 2, armY, 2, arm);
    R(leftHand - 2, armY - 2, 4, 5, O);
    R(leftHand - 1, armY - 1, 2, 3, K.skin);
    R(leftHand - 1, armY - 1, 1, 3, K.skinHi);
    R(rightHand - 1, armY - 2, 4, 5, O);
    R(rightHand, armY - 1, 2, 3, K.skin);
    R(rightHand, armY - 1, 1, 3, K.skinHi);
    R(0, 5, 10, 9, O);
    R(1, 6, 8, 7, K.shirt);
    R(1, 6, 8, 1, K.shirtHi);
    R(1, 10, 8, 2, K.shirtLo);
    R(8, 6, 1, 7, K.shirtLo);
    R(2, 7, 2, 2, K.logo);
    if (K.band) {
      R(1, 10, 8, 2, K.logo);
      D(1, 10, 8, 2, K.shirt);
    }
    R(1, -1, 8, 8, O);
    R(2, 1, 6, 5, K.skin);
    R(2, 1, 1, 5, K.skinHi);
    R(7, 2, 1, 4, K.skinLo);
    R(1, 0, 7, 2, K.hair);
    R(7, 1, 3, 1, K.hair);
    R(1, 0, 7, 1, K.hairHi);
    R(1, 2, 1, 2, "#3a2418");
    R(8, 2, 1, 1, K.hairLo);
    if (K.cap) {
      R(0, -1, 9, 1, O);
      R(1, 0, 7, 2, K.hair);
      R(7, 1, 4, 1, K.hair);
      R(1, 0, 7, 1, K.hairHi);
      R(8, 1, 3, 1, K.hairHi);
      R(1, 2, 1, 2, K.skin);
    }
    if (K.horns) {
      R(0, -3, 2, 3, O);
      R(7, -3, 2, 3, O);
      R(0, -2, 1, 2, K.skinHi);
      R(8, -2, 1, 2, K.skinHi);
      R(2, 5, 4, 2, O);
      R(3, 5, 2, 2, K.hairHi);
    }
    if (K.shades) {
      R(3, 3, 5, 1, O);
      R(4, 3, 1, 1, "#3a3650");
      R(7, 3, 1, 1, "#3a3650");
    } else R(6, 3, 1, 1, O);
    R(7, 5, 1, 1, K.skinLo);
  }
  function drawHeldVehicle(K, surf, skate, spread) {
    const handY = 7 - Math.round(2 * spread),
      world = G.level.world.id;
    ctx.save();
    ctx.translate(16, handY);
    if (world === "mountain-biking") {
      ctx.rotate(-0.52 * spread);
      ctx.scale(0.92, 0.92);
      ctx.translate(-11, -10);
      drawBike(K);
    } else if (world === "snowboarding") {
      ctx.rotate(Math.PI / 2 - 0.12 * spread);
      ctx.scale(0.7, 0.7);
      ctx.translate(-8, -19);
      drawSnowboard(K);
    } else {
      ctx.rotate(Math.PI / 2 - 0.08 * spread);
      ctx.scale(surf ? 0.68 : 0.76, surf ? 0.68 : 0.76);
      ctx.translate(-5, -20);
      if (surf) drawSurfboard(K);
      else if (skate) drawSkateboard(K);
      else drawBoard(K, -3, 20, 16);
    }
    ctx.restore();
  }
  function drawChristAir(K, surf, skate, p) {
    const prog = 1 - p.flip / p.flipMax,
      spread = 0.7 + 0.3 * Math.sin(Math.PI * prog);
    if (surf) drawSurfTailWash(true);
    else if (K.vehicle === "snowboard") drawSnowPowder(true);
    else if (K.vehicle === "bike") drawDustTrail(true);
    else drawSkateTrail(true);
    drawHeldVehicle(K, surf, skate, spread);
    drawChristAirBody(K, spread);
  }
  function drawPlayer(cx, cy) {
    const p = G.p,
      K = skinFor();
    if (!p || p.hidden) return;
    const surf = G.level.theme.ground.style === "wave";
    const skate = G.level.meta.practice || G.level.world.id === "skateboarding";
    const christAir = p.flip > 0 && p.trickBase === "Christ Air";
    const px = christAir
      ? Math.max(36, Math.min(VW - 36, Math.round(p.x - cx)))
      : Math.round(p.x - cx);
    const surfOffset = surf && !christAir ? surfBoardOffset(p) : 0;
    const py = christAir
      ? cy + Math.max(34, Math.min(VH - 64, Math.round(p.y - cy)))
      : Math.round(p.y + surfOffset);
    if (px < -30 || px > VW + 30) return;
    if (!p.dying) {
      const g = G.level.grid;
      let sr = Math.max(0, Math.floor(p.y / TS)),
        sy = -99;
      const col = Math.floor((p.x + p.w / 2) / TS);
      if (G.level.terrain) {
        const hv = G.level.hAt(p.x + p.w / 2);
        sy = Number.isFinite(hv) ? hv : -99;
      } else
        while (sr < G.level.rows) {
          if (col >= 0 && col < G.level.W && PP.C.SOLID.includes(g[sr][col])) {
            sy = sr * TS;
            break;
          }
          sr++;
        }
      if (sy > 0) {
        const shadowY = surf && p.onGround ? sy + surfOffset : sy;
        const dist = Math.max(0, sy - (p.y + p.h)),
          sw = Math.max(4, 14 - dist * 0.1);
        ctx.globalAlpha = Math.max(0, 0.35 - dist * 0.003);
        ell(px + 5, shadowY, sw / 2, 1.5, B.night);
        ctx.globalAlpha = 1;
      }
    }
    ctx.save();
    ctx.translate(px + 5, py);
    if (p.facing < 0) ctx.scale(-1, 1);
    ctx.translate(-5, 0);
    if (
      G.level.terrain &&
      p.onGround &&
      p.flip === 0 &&
      !p.dying &&
      p.bail === 0
    ) {
      // lean with the slope under the board/bike
      const a =
        Math.max(
          -0.6,
          Math.min(0.6, Math.atan(G.level.gradAt(p.x + p.w / 2))),
        ) * p.facing;
      ctx.translate(5, 20);
      ctx.rotate(a);
      ctx.translate(-5, -20);
    }
    if (G.skin === "goat") {
      ctx.globalAlpha = 0.25 + 0.1 * Math.sin(G.frame * 0.2);
      ell(5, 11, 12, 14, B.goldHi);
      ctx.globalAlpha = 1;
    }
    if (p.dying) {
      ctx.translate(5, 11);
      ctx.rotate((Math.min(p.dying, 24) / 24) * Math.PI);
      ctx.translate(-5, -11);
      drawBody(K, 0, true, true);
      ctx.restore();
      return;
    }
    if (p.bail > 0) {
      const off = Math.round((36 - p.bail) * 0.7) + 6;
      if (K.vehicle === "bike") {
        ctx.save();
        ctx.translate(6 + off, 16);
        ctx.rotate((36 - p.bail) * 0.12);
        ctx.translate(-6, -16);
        drawBike(K);
        ctx.restore();
      } else if (K.vehicle === "snowboard") {
        ctx.save();
        ctx.translate(5 + off, 20);
        ctx.rotate((36 - p.bail) * 0.15);
        ctx.translate(-5, -20);
        drawSnowboard(K);
        ctx.restore();
      } else if (surf) drawSurfboard(K, off);
      else if (skate) drawSkateboard(K, off);
      else {
        drawBoard(K, -3 + off, 20, 16);
        R(-1 + off, 22, 2, 2, K.shoe);
        R(9 + off, 22, 2, 2, K.shoe);
      }
      const a = Math.min(1, (36 - p.bail) / 6) * Math.min(1, p.bail / 10);
      ctx.translate(5, 21);
      ctx.rotate(a * 1.4);
      ctx.translate(-5, -21);
      drawBody(K, 1, true, false);
      ctx.restore();
      return;
    }
    const air = !p.onGround && !p.onRail;
    if (christAir) {
      drawChristAir(K, surf, skate, p);
      ctx.restore();
      return;
    }
    if (surf) {
      const crouch = p.flip > 0 || (air && p.vy < -2) || p.onRail ? 2 : 0;
      if (p.flip > 0) {
        const prog = 1 - p.flip / p.flipMax,
          s = Math.cos(prog * Math.PI * 2);
        ctx.save();
        ctx.translate(5, 20);
        if (p.trickBase === "Pop Shove-It")
          ctx.scale(Math.max(0.2, Math.abs(s)), 1);
        else ctx.scale(1, Math.max(0.2, Math.abs(s)));
        ctx.translate(-5, -20);
        drawSurfboard(K);
        ctx.restore();
      } else drawSurfboard(K);
      drawBody(K, crouch, air || p.onRail, false);
      if (p.onGround && !p.flip) drawSurfTailWash();
      ctx.restore();
      return;
    }
    if (K.vehicle === "snowboard") {
      const crouchS = p.flip > 0 || (air && p.vy < -2) || p.onRail ? 2 : 0;
      if (p.flip > 0) {
        const prog = 1 - p.flip / p.flipMax,
          s = Math.cos(prog * Math.PI * 2);
        if (p.trickBase === "Heelflip") {
          ctx.translate(5, 12);
          ctx.rotate(-prog * Math.PI * 2);
          ctx.translate(-5, -12);
          drawSnowboard(K);
        } // Backflip
        else if (p.trickBase === "Kickflip") {
          ctx.translate(5, 0);
          ctx.scale(Math.abs(s) < 0.15 ? 0.15 : s, 1);
          ctx.translate(-5, 0);
          drawSnowboard(K);
        } // Frontside 360: rider and board spin together (body drawn below inherits the turn)
        else {
          const t = Math.sin(prog * Math.PI);
          ctx.save();
          ctx.translate(5, 20);
          ctx.rotate(-0.9 * t);
          ctx.translate(-5, -20 + Math.round(2 * t));
          drawSnowboard(K);
          ctx.restore();
          R(-3, 12 + crouchS, 4, 2, O);
          R(-2, 13 + crouchS, 3, 1, K.skin);
        } // Method: board tweaks, hand grabs
      } else {
        drawSnowboard(K);
        if (p.onGround && Math.abs(p.vx) > 0.5 && G.frame % 2 === 0) {
          R(p.facing > 0 ? -8 : 16, 21, 3, 1, "#ffffff");
          R(p.facing > 0 ? -10 : 19, 20, 2, 1, "rgba(255,255,255,.7)");
        }
      }
      drawBody(K, crouchS, air || p.onRail, false);
      drawSnowPowder();
      ctx.restore();
      return;
    }
    if (K.vehicle === "bike") {
      const crouchB = p.flip > 0 || (air && p.vy < -2) || p.onRail ? 2 : 0;
      if (p.flip > 0) {
        const prog = 1 - p.flip / p.flipMax,
          s = Math.cos(prog * Math.PI * 2);
        if (p.trickBase === "Heelflip") {
          ctx.translate(5, 12);
          ctx.rotate(-prog * Math.PI * 2);
          ctx.translate(-5, -12);
          drawBike(K);
        } // Backflip: rider and bike rotate together
        else if (p.trickBase === "Kickflip") {
          ctx.save();
          ctx.translate(10, 0);
          ctx.scale(Math.abs(s) < 0.2 ? 0.2 : s, 1);
          ctx.translate(-10, 0);
          drawBike(K);
          ctx.restore();
        } // Tailwhip: bike whips round the head tube
        else drawBike(K, s); // Bar Spin
      } else {
        drawBike(K);
        if (p.onGround && Math.abs(p.vx) > 0.5 && G.frame % 3 === 0)
          R(p.facing > 0 ? -5 : 21, 21, 2, 1, B.dim);
      }
      drawBody(K, crouchB, false, false);
      drawDustTrail();
      ctx.restore();
      return;
    }
    if (skate) {
      const crouchS = p.flip > 0 || (air && p.vy < -2) || p.onRail ? 2 : 0;
      if (p.flip > 0) {
        const prog = 1 - p.flip / p.flipMax,
          s = Math.cos(prog * Math.PI * 2);
        ctx.save();
        ctx.translate(5, 20);
        if (p.trickBase === "Pop Shove-It")
          ctx.scale(Math.max(0.2, Math.abs(s)), 1);
        else ctx.scale(1, Math.max(0.2, Math.abs(s)));
        ctx.translate(-5, -20);
        drawSkateboard(K);
        ctx.restore();
      } else drawSkateboard(K);
      drawBody(K, crouchS, air || p.onRail, false);
      drawSkateTrail();
      ctx.restore();
      return;
    }
    if (p.flip > 0) {
      const prog = 1 - p.flip / p.flipMax,
        s = Math.cos(prog * Math.PI * 2);
      if (p.trickBase === "Pop Shove-It") {
        const bw = Math.max(4, Math.round(16 * Math.abs(s)));
        drawBoard(K, Math.round(5 - bw / 2), 20, bw);
      } else {
        const th =
            Math.max(
              1,
              Math.round(3 * Math.abs(Math.sin(prog * Math.PI * 2))),
            ) + 1,
          side = (p.trickBase === "Heelflip" ? -s : s) >= 0;
        R(-4, 19, 18, th + 2, O);
        R(-3, 20, 16, th, side ? K.deck : K.grip);
        R(-3, 20, 16, 1, side ? K.deckHi : K.gripHi);
      }
    } else {
      drawBoard(K, -3, 18, 16);
      R(-1, 20, 3, 2, O);
      R(8, 20, 3, 2, O);
      R(-1, 20, 2, 2, K.shoe);
      R(9, 20, 2, 2, K.shoe);
      R(-1, 20, 2, 1, "#ffffff");
      R(9, 20, 2, 1, "#ffffff");
      R(1, 20, 1, 1, "#6f7290");
      R(8, 20, 1, 1, "#6f7290");
      if (p.onGround && Math.abs(p.vx) > 0.5 && G.frame % 3 === 0)
        R(p.facing > 0 ? -5 : 14, 21, 2, 1, B.dim);
    }
    const crouch = p.flip > 0 || (air && p.vy < -2) || p.onRail ? 2 : 0;
    drawBody(K, crouch, air || p.onRail, false);
    ctx.restore();
  }
  function drawFx(cx, cy) {
    for (const o of G.pops) coinShape(o.x - cx, o.y, G.frame * 0.4);
    for (const o of G.parts) {
      const x = Math.round(o.x - cx),
        y = Math.round(o.y);
      if (o.t > 8) {
        R(x, y, 2, 2, o.c);
        R(x, y, 1, 1, B.ink);
      } else R(x, y, 1, 1, o.c);
    }
    for (const o of G.texts) {
      ctx.globalAlpha = Math.min(1, o.t / 15);
      const margin = Math.max(20, Math.ceil(o.s.length * 8 * 0.3) + 8),
        x = Math.max(margin, Math.min(VW - margin, Math.round(o.x - cx)));
      let textY = Math.round(o.y);
      if (o.s === "CHRIST AIR") {
        const p = G.p,
          poseY = p
            ? Math.max(34, Math.min(VH - 64, Math.round(p.y - cy)))
            : Math.round(o.y - cy);
        const near = poseY <= 158 ? poseY + 38 : poseY - 18;
        textY = cy + Math.max(42, Math.min(VH - 44, near));
      }
      txt(o.s, x, textY, o.c, 8, "center");
      ctx.globalAlpha = 1;
    }
  }
  function lockIcon(x, y, c) {
    R(x + 2, y - 1, 7, 7, c);
    R(x, y + 2, 11, 9, c);
    R(x + 4, y, 3, 4, B.night);
    R(x + 4, y + 5, 3, 3, B.night);
  }
  function tutorialIcon(x, y, c) {
    R(x - 1, y - 1, 8, 10, B.night);
    R(x, y, 2, 8, c);
    R(x + 2, y + 1, 2, 6, c);
    R(x + 4, y + 2, 2, 4, c);
    R(x + 6, y + 3, 1, 2, c);
    R(x, y, 1, 8, "#ffffff");
  }
  function drawHUD() {
    const L = G.level,
      T = L.theme,
      w = L.world,
      idx = w.levels.indexOf(L.meta) + 1,
      playerName = String(PP.playerName || "ROOK")
        .trim()
        .toUpperCase(),
      playerLabel =
        playerName.length > 9 ? playerName.slice(0, 6) + "..." : playerName;
    ctx.fillStyle = "rgba(18,14,34,.4)";
    ctx.fillRect(0, 0, VW, 28);
    R(0, 28, VW, 1, "rgba(255,244,224,.12)");
    txt(
      G.skin === "goat" ? "GOAT" : playerLabel,
      10,
      6,
      G.skin === "goat" ? B.gold : B.pink,
    );
    txt(String(G.score).padStart(7, "0"), 10, 16);
    coinShape(108, 20, G.frame * 0.08);
    txt("x" + String(G.coins).padStart(2, "0"), 116, 16);
    txt(T.currency, 100, 6, B.sun);
    txt(w.short, 196, 6, B.sun);
    txt(w.order + "-" + idx + (L.dir < 0 ? " <" : ""), 196, 16);
    txt("LIVES", 268, 6, B.sun);
    txt(L.meta.practice ? "-" : String(G.lives), 268, 16);
    txt("TIME", 346, 6, B.sun);
    txt(
      G.state === "title" || L.meta.practice
        ? "---"
        : String(Math.max(0, G.time)).padStart(3, "0"),
      346,
      16,
      G.time <= PP.TIMER.warning && G.state === "play" && !L.meta.practice
        ? B.pink
        : B.ink,
    );
    if (G.tutorial && G.state === "play" && !G.paused) {
      const steps = PP.PRACTICE_STEPS,
        st = steps[G.tutorial.step],
        ok = G.tutorial.flash > 0;
      ctx.fillStyle = "rgba(18,14,34,.72)";
      ctx.fillRect(20, 34, VW - 40, 26);
      R(20, 34, 2, 26, ok ? B.teal : B.sun);
      txt(
        "PRACTICE " +
          Math.min(G.tutorial.step + 1, steps.length) +
          "/" +
          steps.length,
        28,
        38,
        ok ? B.teal : B.sun,
      );
      txt(
        G.tutorial.missed
          ? "MISSED IT - ROLL BACK LEFT AND TRY AGAIN"
          : PP.input.gamepad
            ? st.pad
            : st.kb,
        28,
        49,
        G.tutorial.missed ? B.pink : B.ink,
      );
    }
    if (L.meta.draft && G.state === "play")
      txt("DRAFT LAYOUT", VW - 6, 32, "rgba(169,156,200,.8)", 8, "right");
    if (G.attempt && G.attempt.collisions === 0 && G.state === "play")
      star(VW - 12, 40, 4, 1.8, B.gold);
    if (G.combo && G.combo.count && G.state === "play") {
      const names = G.combo.names.join(" + ").toUpperCase();
      ctx.fillStyle = "rgba(18,14,34,.7)";
      ctx.fillRect(0, VH - 34, VW, 34);
      R(0, VH - 34, VW, 1, B.teal);
      R(0, VH - 33, VW, 1, "rgba(47,211,181,.3)");
      txt(names, VW / 2, VH - 30, B.teal, 8, "center");
      txt(
        G.combo.pts + " x " + G.combo.count,
        VW / 2,
        VH - 19,
        B.sun,
        16,
        "center",
      );
    } else if (
      G.pauseHint > 0 &&
      G.state === "play" &&
      !G.paused &&
      !G.tutorial
    ) {
      ctx.fillStyle = "rgba(18,14,34,.65)";
      ctx.fillRect(132, VH - 20, 136, 16);
      txt("P / ESC TO PAUSE", VW / 2, VH - 16, B.dim, 8, "center");
    }
  }
  function panel(h = 160, y = 40) {
    ctx.fillStyle = "rgba(18,14,34,.72)";
    ctx.fillRect(0, 0, VW, VH);
    R(24, y, VW - 48, h, "rgba(18,14,34,.5)");
    R(24, y, VW - 48, 2, B.pink);
    R(24, y + h - 2, VW - 48, 2, B.pink);
    R(24, y, 2, h, B.pink);
    R(VW - 26, y, 2, h, B.pink);
    R(28, y + 4, VW - 56, 1, B.teal);
    R(28, y + h - 5, VW - 56, 1, B.teal);
    R(28, y + 4, 1, h - 8, B.teal);
    R(VW - 29, y + 4, 1, h - 8, B.teal);
    for (const [x, yy] of [
      [22, y - 2],
      [VW - 28, y - 2],
      [22, y + h - 4],
      [VW - 28, y + h - 4],
    ])
      R(x, yy, 6, 6, B.sun);
  }
  const lines = (arr, y, col = B.ink, lh = 12, size = 8) =>
    arr.forEach((s, i) => txt(s, VW / 2, y + i * lh, col, size, "center"));
  function title(s, y, col) {
    txt(s, VW / 2 + 2, y + 2, "#3b1c4f", 24, "center");
    txt(s, VW / 2, y, col, 24, "center");
  }

  /* Controls for the current world, keyboard or gamepad (shown on the pause screen). */
  function controlsCard(y) {
    const tr = (G.level && G.level.theme.tricks) || {},
      flip = (tr.Kickflip || "Kickflip").toUpperCase(),
      heel = (tr.Heelflip || "Heelflip").toUpperCase(),
      shove = (tr["Pop Shove-It"] || "Shove-It").toUpperCase();
    const slope = G.level && G.level.theme.slope;
    const rows = PP.input.gamepad
      ? [
          "STICK / D-PAD  ROLL" + (slope ? " (HOLD BACK TO BRAKE)" : ""),
          "A  OLLIE (HOLD = HIGHER)",
          "X IN THE AIR  " + flip + "  (UP: " + heel + ", DOWN: " + shove + ")",
          "LAND ON RAILS TO GRIND - LAND TO BANK A COMBO",
        ]
      : [
          "ARROWS  ROLL" + (slope ? " (HOLD BACK TO BRAKE)" : ""),
          "Z  OLLIE (HOLD = HIGHER)",
          "X IN THE AIR  " + flip + "  (UP: " + heel + ", DOWN: " + shove + ")",
          "LAND ON RAILS TO GRIND - LAND TO BANK A COMBO",
        ];
    lines(rows, y, B.ink, 14);
  }

  function drawMenus() {
    const blink = (G.frame >> 5) % 2 === 0,
      S = G.save;
    if (G.state === "title") {
      panel();
      title("PIER PRESSURE", 62, B.pink);
      txt("THE ROAD TO THE GOAT", VW / 2, 98, B.sun, 8, "center");
      txt(
        "Four sports. Twenty spots. One golden goat.",
        VW / 2,
        118,
        B.dim,
        8,
        "center",
      );
      if (blink)
        txt("PRESS ENTER OR TAP TO DROP IN", VW / 2, 150, B.ink, 8, "center");
      if (S.goat) txt("GOLDEN GOAT UNLOCKED", VW / 2, 172, B.gold, 8, "center");
      if (G.notice) txt(G.notice.text, VW / 2, 134, B.teal, 8, "center");
      if (PP.PARTNER && PP.PARTNER.name)
        txt(
          (
            (PP.PARTNER.label || "Presented by") +
            " " +
            PP.PARTNER.name
          ).toUpperCase(),
          VW / 2,
          190,
          B.dim,
          8,
          "center",
        );
    } else if (G.state === "offer") {
      panel();
      txt("NEW TO PIER PRESSURE?", VW / 2, 62, B.sun, 16, "center");
      lines(
        [
          "PRACTICE PIER teaches rolling, ollies, tricks,",
          "grinds and combos in about a minute.",
          "Nothing is scored. You can come back any time by",
          "choosing Practice Pier above World 1.",
        ],
        92,
        B.ink,
        13,
      );
      if (blink)
        txt(
          PP.input.gamepad
            ? "A PRACTICE   B SKIP"
            : "ENTER PRACTICE   BACKSPACE SKIP",
          VW / 2,
          168,
          B.ink,
          8,
          "center",
        );
    } else if (G.state === "story") {
      panel();
      lines(
        G.story.lines,
        60 + Math.max(0, (6 - G.story.lines.length) * 6),
        G.story.col || B.ink,
        14,
      );
      if (G.story.t > 20 && blink)
        txt("ENTER", VW / 2, 180, B.dim, 8, "center");
    } else if (G.state === "worlds") {
      panel(188, 26);
      txt("CHOOSE A WORLD", VW / 2, 34, B.sun, 8, "center");
      const ws = PP.visibleWorlds();
      const practiceSelected = G.menu.practice;
      txt("WORLD", 52, 52, "rgba(169,156,200,.7)");
      txt("CLEARED", 292, 52, "rgba(169,156,200,.7)", 8, "right");
      txt("STATUS", 352, 52, "rgba(169,156,200,.7)", 8, "right");
      R(52, 62, VW - 104, 1, "rgba(169,156,200,.25)");
      const practiceY = 72;
      if (practiceSelected) {
        R(40, practiceY - 4, VW - 80, 20, "rgba(47,211,181,.16)");
        R(40, practiceY - 4, 3, 20, B.teal);
      }
      tutorialIcon(
        52,
        practiceY,
        practiceSelected ? B.teal : "rgba(169,156,200,.6)",
      );
      txt("PRACTICE PIER", 70, practiceY, practiceSelected ? B.ink : B.dim);
      txt(
        "-",
        292,
        practiceY,
        practiceSelected ? B.teal : "rgba(169,156,200,.6)",
        8,
        "right",
      );
      txt(
        "UNSCORED",
        352,
        practiceY,
        practiceSelected ? B.teal : "rgba(169,156,200,.6)",
        8,
        "right",
      );
      ws.forEach((w, i) => {
        const y = 92 + i * 20,
          sel = !practiceSelected && i === G.menu.wi,
          prog = w.levels.filter(
            (l) => S.levels[l.id] && S.levels[l.id].cleared,
          ).length,
          stars = w.levels.filter(
            (l) => S.levels[l.id] && S.levels[l.id].star,
          ).length,
          locked = PP.worldLocked(w, S);
        if (sel) {
          R(40, y - 4, VW - 80, 20, "rgba(255,94,168,.18)");
          R(40, y - 4, 3, 20, B.pink);
        }
        txt(
          w.order +
            "  " +
            w.name.toUpperCase() +
            (w.pending ? "  (PENDING)" : ""),
          52,
          y,
          locked ? "rgba(169,156,200,.45)" : sel ? B.ink : B.dim,
        );
        txt(
          prog + "/" + w.levels.length,
          292,
          y,
          prog === w.levels.length
            ? B.teal
            : locked
              ? "rgba(169,156,200,.45)"
              : B.dim,
          8,
          "right",
        );
        if (locked) {
          lockIcon(302, y + 2, "rgba(169,156,200,.65)");
          txt("LOCKED", 352, y, "rgba(169,156,200,.45)", 8, "right");
        } else if (G.menu.unlock === w.id)
          txt("UNLOCKED!", 352, y, blink ? B.teal : B.ink, 8, "right");
        else
          txt(
            stars + (stars === 1 ? " STAR" : " STARS"),
            352,
            y,
            stars > 0 ? B.gold : sel ? B.teal : B.dim,
            8,
            "right",
          );
        if (sel && locked)
          txt(
            "CLEAR EVERY " + ws[i - 1].short + " LEVEL TO UNLOCK",
            VW / 2,
            174,
            (G.menu.flash >> 3) % 2 ? B.ink : B.pink,
            8,
            "center",
          );
      });
      const selected = ws[G.menu.wi],
        selectedLocked = !practiceSelected && PP.worldLocked(selected, S);
      if (practiceSelected)
        txt(
          "LEARN THE CONTROLS WITHOUT A SCORE - PRESS ENTER",
          VW / 2,
          174,
          blink ? B.teal : B.ink,
          8,
          "center",
        );
      else if (!selectedLocked && G.menu.unlock === selected.id)
        txt(
          "NEW WORLD UNLOCKED - PRESS ENTER",
          VW / 2,
          174,
          blink ? B.teal : B.ink,
          8,
          "center",
        );
      txt(
        (G.skin === "goat" ? "SKIN: GOLDEN GOAT" : "SKIN: ROOK") +
          (S.goat ? "  (G to switch)" : ""),
        VW / 2,
        184,
        S.goat ? B.gold : B.dim,
        8,
        "center",
      );
      txt(
        selectedLocked ? "LOCKED   ESC back" : "ENTER select   ESC back",
        VW / 2,
        200,
        "rgba(169,156,200,.7)",
        8,
        "center",
      );
    } else if (G.state === "levels") {
      const w = PP.visibleWorlds()[G.menu.wi];
      panel(188, 26);
      txt(
        ("WORLD " + w.order + " · " + w.name).toUpperCase(),
        VW / 2,
        34,
        B.sun,
        8,
        "center",
      );
      w.levels.forEach((l, i) => {
        const y = 52 + i * 22,
          sel = i === G.menu.li,
          rec = S.levels[l.id],
          locked =
            !PP.FLAGS.unlockAll &&
            i > 0 &&
            !(
              S.levels[w.levels[i - 1].id] &&
              S.levels[w.levels[i - 1].id].cleared
            );
        if (sel) {
          R(40, y - 4, VW - 80, 19, "rgba(47,211,181,.16)");
          R(40, y - 4, 3, 19, B.teal);
        }
        const col = locked ? "rgba(169,156,200,.45)" : sel ? B.ink : B.dim;
        txt(
          w.order +
            "-" +
            (i + 1) +
            "  " +
            l.name.toUpperCase() +
            (l.boss ? "  BOSS" : "") +
            (l.dir < 0 ? "  ←" : "  →"),
          52,
          y,
          col,
        );
        if (locked) {
          lockIcon(286, y + 2, "rgba(169,156,200,.65)");
          txt("LOCKED", 352, y, "rgba(169,156,200,.45)", 8, "right");
        } else if (rec && rec.cleared) {
          txt(String(rec.best).padStart(6, "0"), 290, y, B.teal);
          if (rec.star) star(352, y + 4, 4, 1.8, B.gold);
        }
        if (sel && !locked)
          txt(
            l.place.toUpperCase() + (l.draft ? "  ·  DRAFT" : ""),
            VW / 2,
            166,
            "rgba(169,156,200,.8)",
            8,
            "center",
          );
        if (sel && locked)
          txt(
            "CLEAR " + w.levels[i - 1].name.toUpperCase() + " TO UNLOCK",
            VW / 2,
            166,
            (G.menu.flash >> 3) % 2 ? B.ink : B.pink,
            8,
            "center",
          );
      });
      const selLocked =
        !PP.FLAGS.unlockAll &&
        G.menu.li > 0 &&
        !(
          S.levels[w.levels[G.menu.li - 1].id] &&
          S.levels[w.levels[G.menu.li - 1].id].cleared
        );
      txt(
        selLocked ? "LOCKED   ESC back" : "ENTER play   ESC back",
        VW / 2,
        196,
        "rgba(169,156,200,.7)",
        8,
        "center",
      );
    } else if (G.state === "over") {
      panel();
      title("GAME OVER", 84, B.pink);
      txt("SCORE " + G.score, VW / 2, 120, B.sun, 8, "center");
      if (blink)
        txt("ENTER TO RETRY   ESC FOR MAP", VW / 2, 150, B.ink, 8, "center");
    } else if (
      G.state === "clear" &&
      G.clear.phase === 3 &&
      G.level.meta.practice
    ) {
      panel();
      title("PRACTICE COMPLETE", 66, B.teal);
      lines(
        [
          "You know the moves. Combos pay points x tricks,",
          "and a level with zero wipeouts earns a star.",
        ],
        104,
        B.ink,
        13,
      );
      if (blink && G.clear.t > 30)
        txt("ENTER TO THE WORLD MAP", VW / 2, 156, B.ink, 8, "center");
    } else if (G.state === "clear" && G.clear.phase === 3) {
      const L = G.level,
        res = G.result || {};
      panel();
      title(L.meta.name.toUpperCase() + " CLEAR!", 60, B.teal);
      txt("SCORE " + G.score, VW / 2, 96, B.sun, 8, "center");
      if (res.starEarned) {
        star(VW / 2 - 40, 114, 5, 2.2, B.gold);
        txt("NO-RETRY STAR", VW / 2 + 6, 110, B.gold, 8, "center");
      } else
        txt(
          "RETRIES: " + (res.collisionCount || 0) + "  (no star)",
          VW / 2,
          110,
          B.dim,
          8,
          "center",
        );
      const sv = G.saveStatus;
      txt(
        sv === "saved"
          ? "RESULT SAVED"
          : sv === "local"
            ? "SAVED ON THIS DEVICE ONLY - NOT SENT TO SERVER"
            : sv === "error"
              ? "SAVE FAILED - WILL RETRY"
              : sv === "rejected"
                ? "SERVER REJECTED RESULT - NOT SAVED"
                : "SAVING...",
        VW / 2,
        128,
        sv === "saved"
          ? B.teal
          : sv === "error" || sv === "rejected"
            ? B.pink
            : B.dim,
        8,
        "center",
      );
      if (blink && G.clear.t > 30)
        txt(
          L.meta.final ? "ENTER" : "ENTER NEXT   ESC MAP",
          VW / 2,
          156,
          B.ink,
          8,
          "center",
        );
    } else if (G.state === "ending") {
      const t = G.ending.t;
      ctx.fillStyle = `rgba(18,14,34,${Math.min(0.85, t / 120)})`;
      ctx.fillRect(0, 0, VW, VH);
      if (t > 60) {
        const k = Math.min(1, (t - 60) / 120);
        ctx.globalAlpha = k;
        R(0, 0, VW, VH, "rgba(255,207,74," + 0.25 * k + ")");
        ctx.globalAlpha = 1;
      }
      if (t > 120) lines(PP.STORY.finale, 40, B.ink, 14);
      if (t > 320) {
        lines(PP.STORY.goatUnlock, 146, B.gold, 12);
        if (blink) txt("ENTER", VW / 2, 200, B.dim, 8, "center");
      }
      if (t > 60 && t < 320)
        for (let i = 0; i < 24; i++) {
          const a = t * 0.03 + i,
            r = 20 + ((t * 1.3 + i * 17) % 90);
          R(
            Math.round(VW / 2 + Math.cos(a) * r),
            Math.round(130 + Math.sin(a) * r * 0.5),
            2,
            2,
            i % 2 ? B.gold : B.goldHi,
          );
        }
    } else if (G.state === "play" && G.paused) {
      panel();
      txt("PAUSED", VW / 2, 58, B.ink, 16, "center");
      controlsCard(86);
      txt(
        PP.input.gamepad
          ? "START / SELECT RESUME   B WORLD MAP"
          : "P / ESC RESUME   BACKSPACE WORLD MAP",
        VW / 2,
        168,
        B.dim,
        8,
        "center",
      );
    }
  }

  /* ----- height-map terrain: pre-rendered once per level into an offscreen canvas ----- */
  let terrainCv = null,
    terrainFor = null;
  const hex = (c) => [
    parseInt(c.slice(1, 3), 16),
    parseInt(c.slice(3, 5), 16),
    parseInt(c.slice(5, 7), 16),
  ];
  function buildTerrain(L) {
    const T = L.theme,
      Gd = T.ground,
      W = L.W * TS,
      H = L.rows * TS,
      hm = L.hm;
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const g = cv.getContext("2d");
    const img = g.createImageData(W, H),
      d = img.data;
    const C = {
      top: hex(Gd.top),
      hi: hex(Gd.hi),
      lo: hex(Gd.lo),
      grain: hex(Gd.grain),
      ledge: hex(Gd.ledge),
      ledge2: hex(Gd.ledge2),
      body: hex(Gd.body),
      beam: hex(Gd.beam),
      beamHi: hex(Gd.beamHi),
      beamLo: hex(Gd.beamLo),
      lat: hex(Gd.lattice),
      foot: hex(Gd.foot),
    };
    const px = (x, y, c) => {
      if (y < 0 || y >= H) return;
      const i = (y * W + x) * 4;
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = 255;
    };
    for (let x = 0; x < W; x++) {
      const h = hm[x];
      if (!Number.isFinite(h)) continue;
      const top = Math.round(h),
        prev = hm[x - 1],
        next = hm[x + 1];
      const cliffL = Number.isFinite(prev) ? prev - h > 6 : true,
        cliffR = Number.isFinite(next) ? next - h > 6 : true; // face drops away beside this column
      for (let y = top; y < H; y++) {
        const dy = y - top;
        let c;
        if (dy === 0) c = C.hi;
        else if (dy < 4) c = (x * 7 + y * 3) % 11 === 0 ? C.grain : C.top;
        else if (dy === 4) c = C.lo;
        else if (dy < 7) c = C.ledge;
        else if (dy === 7) c = C.ledge2;
        else {
          const k = ((y >> 2) + (x >> 4)) % 5,
            odd = (y >> 2) & 1;
          c = k === 0 ? C.beam : k === 2 ? C.beamLo : C.body;
          if (odd && (x + y) & 1) c = C.lat;
          if ((x * 7 + (y >> 2) * 3) % 29 === 0 && (y & 3) < 2) c = C.beamHi;
        }
        if (y >= H - 3) c = C.foot;
        px(x, y, c);
      }
      if (cliffL || cliffR)
        for (let y = top; y < H; y++) px(x, y, (y + x) & 1 ? C.beamLo : C.lat); // shaded cliff face edge
    }
    g.putImageData(img, 0, 0);
    // vertical faces: where the surface jumps, paint the exposed wall between the two heights
    g.fillStyle = Gd.beamLo;
    for (let x = 1; x < W; x++) {
      const a = hm[x - 1],
        b = hm[x];
      if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) > 6) {
        const y0 = Math.round(Math.min(a, b)),
          y1 = Math.round(Math.max(a, b));
        g.fillRect(x - 1, y0, 2, y1 - y0);
        g.fillStyle = Gd.lattice;
        g.fillRect(x - (b > a ? 1 : 0), y0 + 2, 1, y1 - y0 - 2);
        g.fillStyle = Gd.beamLo;
      }
    }
    terrainCv = cv;
    terrainFor = L;
  }
  function drawTerrain(cx, cy) {
    const L = G.level;
    if (!L.terrain) return;
    if (terrainFor !== L) buildTerrain(L);
    ctx.drawImage(terrainCv, cx, cy, VW, VH, 0, cy, VW, VH);
  }

  PP.render = {
    init(canvas) {
      ctx = canvas.getContext("2d");
      G = PP.G;
    },
    levelLoaded(L) {
      if (L.terrain && ctx) buildTerrain(L);
    },
    draw() {
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      ctx.imageSmoothingEnabled = false;
      const cx = Math.round(G.camX),
        cy = Math.round(G.camY || 0);
      drawBackground(cx);
      ctx.translate(0, -cy); // world layers scroll vertically on tall levels
      drawStructureExtensions(cx);
      drawTerrain(cx, cy);
      drawShop(cx);
      drawCheckpoint(cx);
      drawFlag(cx);
      drawTiles(cx);
      drawKickers(cx);
      if (G.level.theme.ground.style === "wave") drawCheckpoint(cx, true);
      drawEnemies(cx);
      drawSurfWake(cx);
      if (
        G.state === "play" ||
        G.state === "clear" ||
        G.state === "over" ||
        G.state === "ending"
      )
        drawPlayer(cx, cy);
      drawFx(cx, cy);
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); // HUD and menus are screen-fixed
      drawHUD();
      drawMenus();
    },
  };
})();
