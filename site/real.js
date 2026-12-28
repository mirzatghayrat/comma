/* ---- the cat he took after: Arslan. The film is cut out picture by picture; what was read from it is in walk.json ---- */
(() => {
  const { $, brush, figure, INK, POINT, still, type } = window.page,
    BASE = 'arslan/';
  /* pictures of a film, side by side on one sheet */
  const reel = (name, w, h, cols) => {
    const im = new Image();
    im.src = window.FILM?.[name] || `${BASE}${name}.webp`;
    return {
      ok: () => im.complete && im.naturalWidth > 0,
      draw: (g, i, x, y, W, H) => g.drawImage(im, (i % cols) * w, Math.floor(i / cols) * h, w, h, x, y, W, H),
    };
  };
  const photo = (name) => {
    const im = new Image();
    im.src = window.FILM?.[name] || `${BASE}${name}.webp`;
    return im;
  };

  /* ---- figure 1: the photographs keep still; only the small one moves ---- */
  {
    const small = $('#little'),
      box = $('#family'),
      // where the others are, seen from where he sits
      round = [[-1.5, 0.1], [-0.5, 1], [0.1, 0.2], [1.5, 0.15], [0.9, 1.1], [-1.2, 0.8]];
    let t = 0,
      m,
      eye = null;
    box.addEventListener('pointermove', (e) => {
      const b = small.getBoundingClientRect();
      eye = [(e.clientX - b.left - b.width / 2) / b.width, (b.top + b.height * 0.5 - e.clientY) / b.height];
    });
    box.addEventListener('pointerleave', () => (eye = null));
    const k = {};
    figure(small, (dt) => {
      if (!m) {
        m = new Model({ tall: 1.16, aimy: 0.45, el: 0.12, th: -0.7 });
        m.act('sit');
        m.sd = 1;
        for (let i = 0; i < 120; i++) m.run_(1 / 60);
      }
      // with nothing better to look at, he looks from one Arslan to the next
      t += dt;
      const v = eye || round[Math.floor(t / 2.8) % round.length];
      m.eyeOn = [clamp(v[0] * 1.6, -2.4, 2.4), 0.8, clamp(0.55 + v[1], 0, 1.1)];
      m.run_(dt);
      const [g, w, h] = brush(small);
      m.out = [Math.round(small.width * 1.2), small.height];
      g.drawImage(m.from(0, k, 0.12), -w * 0.2, 0, w * 1.2, h);
    });
  }

  /* ---- figure 2: his walk. The film, what was read from it, the drawn cat in the same step ---- */
  {
    const [cf, cb, cd] = ['film', 'read', 'drawn'].map((n) => $('#walk-' + n)),
      film = reel('walk', 250, 540, 15),
      own = { on: !still, t: 0 },
      k = {};
    let D = window.WALK || null,
      m,
      ph = null;
    if (!D) fetch(BASE + 'walk.json').then((r) => r.json()).then((d) => (D = d));
    const lines = (g, i, z, x0, y0, r) => {
      const P = D.pts,
        at = (n) => [P[n][i][0] * z + x0, P[n][i][1] * z + y0],
        sp = P.spine[i].map(([x, y]) => [x * z + x0, y * z + y0]),
        path = (q, w, a = 1) => {
          g.globalAlpha = a;
          g.lineWidth = w;
          g.beginPath();
          q.forEach((v, j) => g[j ? 'lineTo' : 'moveTo'](...v));
          g.stroke();
        },
        dot = (v, q, a = 1) => {
          g.globalAlpha = a;
          g.beginPath();
          g.arc(...v, q, 0, TAU);
          g.fill();
        };
      g.save();
      g.lineCap = g.lineJoin = 'round';
      g.strokeStyle = g.fillStyle = POINT;
      path(sp, r * 0.75);
      path([sp[12], at('heck'), at('nose')], r * 0.6);
      path([at('left_ear_top'), at('heck'), at('right_ear_top')], r * 0.45);
      path([sp[0], at('tail_top'), at('tail_middle'), at('tail_bottom')].sort((a, b) => a[1] - b[1]), r * 0.5);
      for (const s of ['left', 'right']) {
        // a paw that is under him cannot be read, and is left out
        const a = D.seen[s + '_back_paw'][i],
          q = ['elbow', 'knee', 'paw'].map((n) => at(`${s}_back_${n}`));
        path([sp[0], q[0], q[1]], r * 0.55);
        if (a > 0.5) path([q[1], q[2]], r * 0.55);
        q.forEach((v, j) => (j < 2 || a > 0.5) && dot(v, r * 0.85));
        const e = at(s + '_front_elbow');
        path([sp[10], e], r * 0.55);
        dot(e, r * 0.85);
      }
      sp.forEach((v, j) => dot(v, j % 12 ? r * 0.6 : r));
      for (const n of ['heck', 'nose', 'left_ear_top', 'right_ear_top', 'tail_middle', 'tail_bottom']) dot(at(n), r * 0.8);
      g.restore();
    };
    figure($('#walked'), (dt) => {
      if (!D || !film.ok()) return;
      const len = D.n / D.fps,
        // eight pictures at the seam run into one another
        d = own.on ? Math.min(dt, 0.1) : 0;
      own.t = (own.t + d) % len;
      const i = Math.floor(own.t * D.fps) % D.n,
        f = own.t * D.fps - i,
        next = (i + 1) % D.n,
        P = D.ph[i] + ((next ? D.ph[next] : 3) - D.ph[i]) * f,
        want = (((D.ph0 + P + D.shift) % 1) + 1) % 1;
      if (!m) {
        m = new Model({ tall: 1.52, aimy: 0.2, el: 0.84, th: PI, wide: 0.138 });
        for (let j = 0; j < 150; j++) {
          m.pace(0.54);
          m.run_(1 / 60);
        }
      }
      // he is told where in the step to be, and does the rest himself
      if (d) {
        const n = Math.max(1, Math.round(d * 60)),
          from = ph ?? want,
          go = (((want - from) % 1) + 1) % 1;
        for (let j = 1; j <= n; j++) {
          m.pace(0.54);
          const h = d / n;
          m.th = wrap(m.th + clamp(wrap(PI - D.ang[i] - m.th), -0.5 * h, 0.5 * h));
          m.ph = (((from + (go * j) / n) % 1) + 1 - m.freq * h + 1) % 1;
          m.step(h);
        }
        ph = want;
      }
      [cf, cb, cd].forEach((cv, s) => {
        const [g, w, h] = brush(cv),
          z = Math.min(h / 540, (w / 250) * 1.12),
          x0 = (w - 250 * z) / 2,
          y0 = (h - 540 * z) / 2;
        if (s < 2) {
          if (s) g.globalAlpha = 0.13;
          film.draw(g, i, x0, y0, 250 * z, 540 * z);
          const left = D.n - i;
          if (left <= 6 && !s) {
            g.globalAlpha = 1 - left / 7;
            film.draw(g, 0, x0, y0, 250 * z, 540 * z);
          }
          g.globalAlpha = 1;
          if (s) lines(g, i, z, x0, y0, Math.max(3, h / 125));
        } else {
          m.out = [cv.width, cv.height];
          m.tall = 1.52 * Math.max(1, (0.64 * h) / w);
          g.drawImage(m.from(0, k, 0.84), 0, 0, w, h);
        }
      });
    });
    const b = $('#walkstop');
    const say = () => (b.textContent = own.on ? 'Stop' : 'Walk');
    say();
    b.addEventListener('click', () => {
      own.on = !own.on;
      say();
    });
    window.page.walked = { own, get m() { return m; }, get D() { return D; } };
  }

  /* ---- figure 3: he did it first ---- */
  const cat = (o, act, warm = 120) => {
    const m = new Model(o);
    if (act) {
      m.act(act);
      m.sd = 1;
    }
    for (let i = 0; i < warm; i++) m.run_(1 / 60);
    return m;
  };
  /* sh: how far he is moved to the left, to leave room for the tail */
  const put = (cv, m, k, el, sh = 0) => {
    const [g, w, h] = brush(cv),
      W = 1 + 2 * sh;
    m.out = [Math.round(cv.width * W), cv.height];
    g.drawImage(m.from(0, k, el), -w * sh * 2, 0, w * W, h);
  };
  /* a picture as large as fits, standing on the lower edge or hanging in the middle */
  const lay = (g, im, w, h, s, foot) => {
    const z = Math.min((w * s) / im.naturalWidth, (h * s) / im.naturalHeight),
      a = im.naturalWidth * z,
      b = im.naturalHeight * z;
    g.drawImage(im, (w - a) / 2, foot ? h - b : (h - b) / 2, a, b);
  };
  {
    // the window screen
    const film = reel('net', 270, 480, 12),
      a = $('#net-he'),
      b = $('#net-it'),
      k = {};
    let t = 0,
      m,
      side = 1,
      turn = 0;
    figure(a, (dt) => {
      if (!film.ok()) return;
      t += still ? 0 : dt * 15;
      const n = 37,
        p = t % (2 * n + 24),
        i = Math.floor(p < n + 12 ? Math.min(p, n) : Math.max(0, 2 * n + 12 - p)),
        [g, w, h] = brush(a),
        z = Math.min(h / 480, w / 270);
      film.draw(g, i, (w - 270 * z) / 2, (h - 480 * z) / 2, 270 * z, 480 * z);
    });
    figure(b, (dt) => {
      if (!m) {
        m = new Model({ tall: 2.1, aimy: 0.66, el: 0.05, th: PI });
        for (let i = 0; i < 60; i++) {
          m.mode = 'move';
          m.goal = null;
          m.run_(1 / 60);
        }
        m.netStart();
        m.act('net');
        m.nt.go = 1.2;
        m.shadow = 0;
        for (let i = 0; i < 200; i++) m.run_(1 / 60);
      }
      turn += dt;
      const q = turn % 6;
      m.nt.look = q < 3.6 ? side : 0;
      if (q + dt >= 6) side = -side;
      m.run_(dt);
      m.shadow = 0;
      m.aimy = 0.36;
      put(b, m, k, 0.05);
    });
  }
  {
    // the yawn: two photographs, taken one after the other
    const [shut, open] = [photo('s1'), photo('s2')],
      a = $('#yawn-he'),
      b = $('#yawn-it'),
      k = {};
    let t = 1,
      m,
      o = 0;
    figure(a, (dt) => {
      const on = m && m.mode === 'yawn' && m.t > 0.55 && m.t < 1.75;
      o += ((on ? 1 : 0) - o) * (1 - Math.exp(-dt * 16));
      const [g, w, h] = brush(a);
      if (!shut.naturalWidth || !open.naturalWidth) return;
      lay(g, o > 0.5 ? open : shut, w, h, 0.93, true);
    });
    figure(b, (dt) => {
      if (!m) m = cat({ tall: 1.28, aimy: 0.5, el: 0.1, th: -0.35 }, 'sit');
      t += dt;
      if (t > 4.6 && !m.tr) {
        t = 0;
        m.act('yawn');
      }
      if (m.mode === 'move' && !m.tr) m.act('sit');
      m.run_(dt);
      put(b, m, k, 0.1, 0.09);
    });
  }
  {
    // the belly
    const im = photo('s7'),
      a = $('#belly-he'),
      b = $('#belly-it'),
      k = {};
    let m;
    figure(a, () => {
      const [g, w, h] = brush(a);
      if (im.naturalWidth) lay(g, im, w, h, 0.9, false);
    });
    figure(b, (dt) => {
      if (!m) m = cat({ tall: 1.45, aimy: 0.2, el: 0.5, th: -0.75 }, 'flop', 150);
      if (m.mode === 'move' && m.t > 0.8 && !m.tr) m.act('flop');
      m.run_(dt);
      put(b, m, k, 0.5, 0.08);
    });
  }
  {
    // the ears, of which there is no film
    const b = $('#ears-it'),
      k = {};
    let m,
      t = 0,
      next = 0.8;
    figure(b, (dt) => {
      if (!m) m = cat({ tall: 0.92, aimy: 0.18, el: 0.36, th: -0.75 }, 'sleep', 220);
      t += dt;
      if (t > next) {
        const i = Math.random() < 0.5 ? 0 : 1;
        if (Math.random() < 0.55) {
          m.et = [-0.1, -0.1];
          m.et[i] = 0.75;
          m.eo2 = 1;
          m.en = m.T + 0.7 + Math.random() * 1.2;
        }
        m.twitch(i, 0.9, 0.05);
        next = t + 1.4 + Math.random() * 2.6;
      }
      m.run_(dt);
      put(b, m, k, 0.36);
    });
  }
})();
