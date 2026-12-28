/* ---- the figures of the page. All of them are him, live, painted in the studio ---- */
(() => {
  const $ = (s, e = document) => e.querySelector(s),
    $$ = (s, e = document) => [...e.querySelectorAll(s)],
    css = getComputedStyle(document.documentElement),
    INK = css.getPropertyValue('--ink').trim(),
    SOFT = css.getPropertyValue('--soft').trim(),
    POINT = css.getPropertyValue('--point').trim(),
    dpr = Math.min(2, devicePixelRatio || 1),
    still = matchMedia('(prefers-reduced-motion: reduce)').matches,
    type = (px, bold) => `${bold ? 700 : 400} ${px}px "STIX Two", serif`;

  /* a canvas on the page, kept as sharp as the screen; back comes its brush, in css pixels */
  const brush = (cv) => {
    const w = cv.clientWidth,
      h = cv.clientHeight,
      a = Math.round(w * dpr),
      b = Math.round(h * dpr);
    if (cv.width !== a || cv.height !== b) {
      cv.width = a;
      cv.height = b;
    }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    return [g, w, h];
  };
  /* only what can be seen is drawn */
  const seen = new Map(),
    io = new IntersectionObserver((l) => l.forEach((e) => (seen.get(e.target).on = e.isIntersecting)), { rootMargin: '120px' }),
    act = [],
    figure = (el, make) => {
      const f = { on: false, make };
      seen.set(el, f);
      io.observe(el);
      act.push(f);
    };
  window.page = { $, $$, brush, figure, INK, SOFT, POINT, still, type };
  const segment = (el, f) =>
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      $$('button', el).forEach((x) => x.setAttribute('aria-pressed', x === b));
      f(b.dataset.v, b);
    });
  /* drag sideways to walk round him, up and down to climb */
  const orbit = (el, o) => {
    let p = null;
    el.addEventListener('pointerdown', (e) => {
      p = [e.clientX, e.clientY];
      if (e.pointerType === 'mouse') e.preventDefault();
    });
    addEventListener('pointermove', (e) => {
      if (!p) return;
      o.a -= ((e.clientX - p[0]) / 230) * (o.way || 1);
      if (e.pointerType === 'mouse') o.el = clamp(o.el + (e.clientY - p[1]) / 420, 0.06, 0.95);
      p = [e.clientX, e.clientY];
      o.moved = true;
    });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (p = null));
  };

  /* ---- figures 4 and 5: eight sides, and which paws are down ---- */
  const NAMES = ['From the front', 'Front left', 'From his left', 'Back left', 'From behind', 'Back right', 'From his right', 'Front right'],
    plate = $('#plate'),
    cells = NAMES.map((n) => {
      const d = document.createElement('div'),
        c = document.createElement('canvas'),
        s = document.createElement('span');
      s.textContent = n;
      c.setAttribute('role', 'img');
      c.setAttribute('aria-label', 'The cat, ' + n.toLowerCase());
      d.append(c, s);
      plate.append(d);
      return { c, k: {} };
    }),
    walk = { top: 1, low: 0, speed: still ? 0 : 1, skin: 'cat', a: 0, el: 0.3, went: 0, past: [], T: 0 };
  segment($('#gait'), (v) => {
    [walk.top, walk.low] = v.split(',').map(Number);
    if (walk.speed === 0) setSpeed(1);
  });
  segment($('#skin'), (v) => (walk.skin = v));
  const setSpeed = (v) => {
    walk.speed = +v;
    $('#speed').value = v;
    $('#speedo').textContent = +v === 0 ? 'stopped' : +v === 1 ? 'full' : Math.round(v * 100) + '%';
  };
  $('#speed').addEventListener('input', (e) => setSpeed(+e.target.value));
  setSpeed(walk.speed);
  orbit(plate, walk);
  /* the track under him, marked every half body length, seen by the same camera */
  const track = (g, m, th, k, went) => {
    const s = S(th),
      c = Q(th),
      at = (f, l) => m.spot([s * f + c * l, 0, c * f - s * l]).map((v) => v * k),
      o = went % 0.5,
      R = 0.44;
    g.strokeStyle = '#e2a51c';
    g.lineWidth = 1.2;
    g.beginPath();
    for (const l of [-R, R]) {
      g.moveTo(...at(-9, l));
      g.lineTo(...at(9, l));
    }
    for (let i = -20; i <= 20; i++) {
      g.moveTo(...at(i * 0.5 - o, -R));
      g.lineTo(...at(i * 0.5 - o, R));
    }
    g.stroke();
  };
  let one;
  figure(plate, (dt) => {
    if (!one) {
      one = walk.cat = new Model({ tall: 1.62, aimy: 0.39 });
      for (let i = 0; i < 90; i++) {
        one.pace(walk.top, walk.low);
        one.run_(1 / 60);
      }
    }
    const d = dt * walk.speed;
    if (d > 0) {
      one.pace(walk.top, walk.low);
      one.run_(d);
      // stretched out he is longer: the cameras step back a little
      one.tall = lerp(one.tall, 1.62 + 0.3 * smooth((one.sp - 1.2) / 2) + 0.2 * one.low, 1 - Math.exp(-d * 4));
      walk.went += one.sp * d;
      walk.T += d;
      walk.past.push([walk.T, one.foot.map((f) => (f.s ? 0 : 1))]);
      while (walk.past.length && walk.past[0][0] < walk.T - 2.05) walk.past.shift();
    }
    const cw = cells[0].c.clientWidth,
      px = Math.round(cw * dpr * walk.fine);
    one.out = [px, Math.round((px * 6) / 7)];
    cells.forEach((q, i) => {
      const [g, w, h] = brush(q.c),
        a = walk.a + (i * PI) / 4,
        pic = one.from(a, q.k, walk.el),
        k = w / one.w,
        el = one.el;
      one.el = walk.el;
      track(g, one, wrap(a), k, walk.went);
      one.el = el;
      if (walk.skin === 'bones') g.globalAlpha = 0.14;
      g.drawImage(pic, 0, 0, w, h);
      g.globalAlpha = 1;
      if (walk.skin !== 'cat') bones(g, one.pts, k, POINT, w / 92, 0);
    });
  });
  walk.fine = 1;
  const PAWS = [
    ['Left hind', 2],
    ['Left front', 0],
    ['Right hind', 3],
    ['Right front', 1],
  ];
  figure($('#falls'), () => {
    const [g, w, h] = brush($('#falls')),
      x0 = w < 600 ? 88 : 104,
      x1 = w - (w < 600 ? 4 : 190),
      row = (h - 30) / 4,
      X = (t) => x1 - ((walk.T - t) / 2) * (x1 - x0);
    g.font = type(w < 600 ? 15 : 17);
    g.textBaseline = 'middle';
    PAWS.forEach(([n, i], r) => {
      const y = r * row + row / 2;
      g.fillStyle = INK;
      g.fillText(n, 0, y);
      g.fillStyle = '#0b0b0c12';
      g.fillRect(x0, y - 0.5, x1 - x0, 1);
      g.fillStyle = INK;
      let a = null;
      const P = walk.past;
      for (let j = 0; j <= P.length; j++) {
        const on = j < P.length && P[j][1][i];
        if (on && a === null) a = P[j][0];
        if (!on && a !== null) {
          const l = Math.max(x0, X(a)),
            e = Math.min(x1, X(P[Math.min(j, P.length - 1)][0]));
          if (e - l > 1) {
            g.beginPath();
            g.roundRect(l, y - row * 0.31, e - l, row * 0.62, Math.min(row * 0.31, (e - l) / 2));
            g.fill();
          }
          a = null;
        }
      }
    });
    g.fillStyle = SOFT;
    g.font = type(15);
    g.textBaseline = 'alphabetic';
    for (const t of [2, 1.5, 1, 0.5, 0]) {
      g.textAlign = t === 2 ? 'left' : t ? 'center' : 'right';
      g.fillText(t ? `${t} s ago` : 'now', X(walk.T - t), h - 5);
    }
    g.textAlign = 'left';
    if (one && w >= 600) {
      const f = one.freq,
        n = one.foot.filter((q) => !q.s).length,
        x = x1 + 28;
      g.fillStyle = INK;
      [
        [one.sp.toFixed(1), 'body lengths a second'],
        [f.toFixed(1), 'strides a second'],
        [n, n === 1 ? 'paw down' : 'paws down'],
      ].forEach(([a, b], i) => {
        g.font = `400 27px "Bagel Fat One"`;
        g.fillText(a, x, 30 + i * 54);
        g.font = type(15);
        g.fillStyle = SOFT;
        g.fillText(b, x, 48 + i * 54);
        g.fillStyle = INK;
      });
    }
  });

  /* ---- figure 6: from photograph to cat. One stride is painted once, then it can be turned by hand ---- */
  const N = 78,
    /* as they were read off the photographs: x and height of hip, back, shoulder, head, in widths of the picture */
    READ = STRIDE.read,
    photos = Array.from({ length: 13 }, (_, i) => {
      const im = new Image();
      im.src = `photos/${String(i).padStart(2, '0')}.webp`;
      return im;
    }),
    ride = { u: 0, on: !still, frames: null },
    steps = $$('#steps canvas');
  const point = (r, j, k) => [(216 + r[j] * 390) * k, (185 - r[j + 1] * 390) * k];
  /* between two photographs: the same closed curve the cat runs on */
  const between = (u) => {
    const v = (((u % 1) + 1) % 1) * 13,
      i = Math.floor(v),
      f = v - i,
      p = (k) => READ[(i + k + 13) % 13];
    const [a, b, c, d] = [-1, 0, 1, 2].map(p);
    return b.map((x, j) => x + 0.5 * f * (c[j] - a[j] + f * (2 * a[j] - 5 * x + 4 * c[j] - d[j] + f * (3 * (x - c[j]) + d[j] - a[j]))));
  };
  const record = () => {
    const m = new Model({ tall: 1, aimy: 0.35, el: 0.1, th: PI / 2, out: [780, 400] }),
      k = {};
    for (let i = 0; i < 200; i++) {
      m.pace(5);
      m.run_(1 / 60);
    }
    // one whole stride, in small steps, and of those the ones that fall on the places wanted
    const out = [];
    let was = m.ph,
      n = -1;
    while (out.length < N) {
      m.pace(5);
      m.run_(1 / 600);
      if (n < 0 && m.ph < was) n = 0;
      was = m.ph;
      if (n >= 0 && m.ph >= n / N) {
        m.from(0, k, 0.1);
        const c = document.createElement('canvas');
        c.width = m.w;
        c.height = m.h;
        c.getContext('2d').drawImage(Model.cv, 0, 0);
        out.push({ c, p: m.pts });
        n++;
      }
    }
    return out;
  };
  figure($('#steps'), (dt) => {
    if (!ride.frames) ride.frames = record();
    if (ride.on) {
      ride.u = (ride.u + dt * 0.62) % 1;
      $('#phase').value = ride.u;
    }
    const u = ride.u,
      k13 = Math.floor(u * 13) % 13,
      fr = ride.frames[Math.floor(u * N) % N];
    steps.forEach((cv, s) => {
      const [g, w, h] = brush(cv),
        k = w / 390,
        dy = (h - 200 * k) / 2;
      g.lineCap = g.lineJoin = 'round';
      const dots = (P, r, col) => {
          g.fillStyle = g.strokeStyle = col;
          g.lineWidth = r * 0.6;
          g.beginPath();
          P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
          g.stroke();
          for (const p of P) {
            g.beginPath();
            g.arc(...p, r, 0, TAU);
            g.fill();
          }
        },
        ground = () => {
          g.fillStyle = '#0b0b0c22';
          g.fillRect(w * 0.06, 185 * k + dy, w * 0.88, 1.5);
        };
      if (s < 2) {
        const im = photos[k13];
        if (im.complete && im.naturalWidth) {
          g.save();
          g.beginPath();
          g.roundRect(0, 0, w, h, 12);
          g.clip();
          g.globalAlpha = s ? 0.42 : 1;
          g.drawImage(im, 0, 0, w, h);
          g.restore();
          if (s) dots([0, 2, 4, 6].map((j) => point(READ[k13], j, k)), Math.max(4, w / 60), POINT);
          if (!s) {
            g.font = type(15, 1);
            g.fillStyle = '#fff';
            g.fillText(`${k13 + 1} of 13`, 12, h - 12);
          }
        }
      }
      if (s === 2) {
        g.save();
        g.translate(0, dy);
        for (const j of [0, 2, 4, 6]) {
          g.strokeStyle = POINT + '59';
          g.lineWidth = Math.max(1.4, w / 150);
          g.beginPath();
          for (let i = 0; i <= 78; i++) g[i ? 'lineTo' : 'moveTo'](...point(between(i / 78), j, k));
          g.stroke();
          g.fillStyle = POINT + '80';
          for (let i = 0; i < 13; i++) {
            g.beginPath();
            g.arc(...point(READ[i], j, k), Math.max(1.6, w / 130), 0, TAU);
            g.fill();
          }
        }
        dots([0, 2, 4, 6].map((j) => point(between(u), j, k)), Math.max(4, w / 50), POINT);
        g.restore();
        ground();
      }
      if (s > 2) {
        const z = w / fr.c.width;
        if (s === 3) {
          bones(g, fr.p, z, POINT, Math.max(3, w / 66), 1);
          g.fillStyle = '#0b0b0c22';
        } else g.drawImage(fr.c, 0, 0, w, h);
      }
    });
  });
  const turn = (u) => {
    ride.on = false;
    ride.u = ((u % 1) + 1) % 1;
    $('#phase').value = ride.u;
    label();
  };
  const label = () => {
    $('#play').textContent = ride.on ? 'Stop' : 'Run';
    $('#play').setAttribute('aria-label', ride.on ? 'Stop the stride' : 'Run the stride');
  };
  label();
  $('#play').addEventListener('click', () => {
    ride.on = !ride.on;
    label();
  });
  $('#phase').addEventListener('input', (e) => turn(Math.min(0.999, +e.target.value)));
  {
    let p = null;
    const el = $('#steps');
    el.addEventListener('pointerdown', (e) => (p = e.clientX));
    addEventListener('pointermove', (e) => {
      if (p === null || Math.abs(e.clientX - p) < 1) return;
      turn(ride.u + (e.clientX - p) / 420);
      p = e.clientX;
    });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (p = null));
  }

  /* ---- figure 7: before and now ---- */
  const TRY = {
    run: ['Running, before and now', 'Before, he ran like a stiff tube. Now he gathers, pushes off and is stretched out in the air.'],
    jump: ['Jumping, before and now', 'Now he crouches first, leaves the ground with straight hind legs, and lands on his front paws.'],
    roll: ['Rolling over, before and now', 'Before, he lay on his back in a heap. Now he settles on his side, stretches, and rolls over with his paws in the air.'],
  };
  const trial = (v) => {
    const im = $('#tryimg');
    if (!im.src.endsWith(`then-now-${v}.webp`)) im.src = `media/then-now-${v}.webp`;
    im.alt = TRY[v][0];
    $('#trytext').textContent = TRY[v][1];
  };
  trial('run');
  segment($('#try'), trial);

  /* ---- table 1: what he does ---- */
  const DOES = [
      ['stretch', 'Stretch', 'Front first, chest to the floor. Then each hind leg.'],
      ['groom', 'Wash', 'A paw is licked, and goes over the ear.'],
      ['flop', 'Belly', 'Down on his side, then over, paws in the air.'],
      ['yawn', 'Yawn', 'The whole head opens. Eyes shut, ears back.'],
      ['knead', 'Knead', 'Front paws, left and right, on something soft.'],
      ['pounce', 'Pounce', 'He sinks, his hind end wiggles, and he is gone.'],
      ['scratch', 'Scratch', 'Hind foot to the ear, very fast.'],
      ['startle', 'Startle', 'All four feet leave the ground at once.'],
      ['shake', 'Shake', 'From the nose to the tail.'],
      ['bread', 'Loaf', 'Paws folded in. No legs to be seen.'],
      ['sleep', 'Sleep', 'Curled up, nose under tail. The ears stay on duty.'],
    ],
    show = { a: 0, el: 0.42, k: {}, eye: null };
  const body = $('#etho tbody');
  DOES.forEach(([m, n, t]) => {
    const r = document.createElement('tr'),
      l = LONG[m];
    r.innerHTML = `<td><button type="button">${n}</button></td><td>${t}</td><td>${l ? l.toFixed(1) + ' s' : m === 'sleep' ? 'hours' : 'a while'}</td>`;
    r.addEventListener('click', () => perform(m, r));
    body.append(r);
  });
  const perform = (m, r) => {
    $$('tr', body).forEach((x) => x.classList.toggle('on', x === r));
    show.next = m;
    show.row = r;
  };
  orbit($('.stage'), show);
  $('.stage').addEventListener('pointermove', (e) => {
    const b = e.currentTarget.getBoundingClientRect();
    show.eye = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height];
  });
  $('.stage').addEventListener('pointerleave', () => (show.eye = null));
  figure($('.stage'), (dt) => {
    let m = show.cat;
    if (!m) {
      m = show.cat = new Model({ tall: 1.95, aimy: 0.56, el: 0.42, th: -0.75, auto: true });
      m.act('sit');
      m.sd = 1;
      for (let i = 0; i < 90; i++) m.run_(1 / 60);
      perform('stretch', body.rows[0]);
    }
    if (show.next && !m.tr) {
      const n = show.next;
      show.next = null;
      show.cur = n;
      show.since = 0;
      m.far = 0.45;
      m.brisk = 0;
      m.sd = 1;
      if (Math.abs(wrap(m.th + 0.75)) > 1.2) m.th = -0.75;
      m.act(n);
    }
    show.since += dt;
    if (show.cur && LONG[show.cur] && show.since > 0.5 && m.mode !== show.cur) {
      show.row.classList.remove('on');
      show.cur = null;
    }
    // when it is over he sits down again, and looks at whatever moves
    if (!show.cur && m.mode === 'move' && m.t > 0.9 && !m.tr) m.act('sit');
    const v = show.eye;
    m.eyeOn = v && ['sit', 'bread', 'move'].includes(m.mode) && Math.abs(show.a) < 0.4 ? [(v[0] - 0.5) * 1.7, 0.5, clamp((0.62 - v[1]) * 1.7, 0, 1)] : null;
    m.run_(dt);
    const [g, w, h] = brush($('#stage'));
    const px = Math.round(w * dpr * walk.fine);
    m.out = [px, Math.round((px * h) / w)];
    m.tall = 1.95;
    const pic = m.from(show.a, show.k, show.el);
    g.drawImage(pic, 0, 0, w, h);
  });

  /* ---- figure 8: what he feels ---- */
  const FEELS = [
      ['calm', 'Calm'],
      ['curious', 'Curious'],
      ['hunt', 'Hunting'],
      ['scared', 'Scared'],
      ['cross', 'Cross'],
      ['bored', 'Bored'],
      ['doubt', 'Doubtful'],
      ['sleepy', 'Sleepy'],
      ['sweet', 'Sweet'],
      ['content', 'Content'],
      ['sad', 'Sad'],
      ['dizzy', 'Dizzy'],
    ],
    faces = FEELS.map(([m, n], i) => {
      const d = document.createElement('div'),
        c = document.createElement('canvas'),
        s = document.createElement('span');
      s.textContent = n;
      c.setAttribute('role', 'img');
      c.setAttribute('aria-label', 'The cat, ' + n.toLowerCase());
      d.append(c, s);
      $('#faces').append(d);
      return { m, c, k: {}, i };
    });
  let turnOf = 0;
  figure($('#faces'), (dt) => {
    // three of the twelve in every frame: enough for a blink and an ear
    for (let j = 0; j < 3; j++) {
      const f = faces[turnOf++ % 12];
      let m = f.cat;
      if (!m) {
        m = f.cat = new Model({ tall: 0.66, aimy: 0.72, el: 0.16, th: f.i % 2 ? 0.34 : -0.34, sd: f.i % 2 ? -1 : 1 });
        m.act('sit');
        m.sd = f.i % 2 ? -1 : 1;
        m.mood = f.m;
        for (let i = 0; i < 100; i++) m.run_(1 / 60);
        m.T += f.i * 0.7;
      }
      m.mood = f.m;
      m.run_(Math.min(0.1, dt * 4));
      const [g, w] = brush(f.c),
        px = Math.round(w * dpr);
      m.out = [px, px];
      const h = m.bd.H,
        p = m.place(h);
      m.aimy = lerp(m.aimy, p[1] - 0.005, 0.2);
      m.pos = [-p[0], 0];
      m.shadow = 0;
      const pic = m.from(0, f.k, 0.16);
      m.pos = [0, 0];
      // the neck fades out: this is a picture of a head
      g.drawImage(pic, 0, 0, w, w);
      g.globalCompositeOperation = 'destination-in';
      const y = g.createLinearGradient(0, w * 0.8, 0, w * 0.97);
      y.addColorStop(0, '#000');
      y.addColorStop(1, '#0000');
      g.fillStyle = y;
      g.fillRect(0, 0, w, w);
      g.globalCompositeOperation = 'source-over';
    }
  });

  /* ---- at the end he is asleep ---- */
  let nap;
  figure($('#asleep'), (dt) => {
    if (!nap) {
      nap = new Model({ tall: 0.86, aimy: 0.15, el: 0.42, th: -0.9 });
      nap.act('sleep');
      nap.sd = 1;
      for (let i = 0; i < 200; i++) nap.run_(1 / 60);
      nap.k_ = {};
    }
    nap.run_(dt);
    const [g, w, h] = brush($('#asleep'));
    nap.out = [Math.round(w * dpr), Math.round(h * dpr)];
    g.drawImage(nap.from(0, nap.k_, 0.42), 0, 0, w, h);
  });

  /* ---- and the real one, as he lives on a desktop: here his windows are the letters of his name, or, let out, the pictures on the page ---- */
  const hero = $('#hero'),
    cv = $('#cat'),
    out = $('#out'),
    host = { W: 1, H: 1, perches: [], rects: [], work: 0 },
    keep = new Map(),
    MAY = ['rest', 'watch', 'wash', 'stroll', 'visit', 'hunt', 'zoom', 'roll', 'tail', 'stare', 'sneeze', 'boop', 'chatter', 'company', 'nap'];
  let free = false,
    L = null;
  const letters = () => {
    const h = $('#word'),
      g = document.createElement('canvas').getContext('2d'),
      st = getComputedStyle(h),
      top = hero.getBoundingClientRect().top;
    g.font = `400 ${st.fontSize} "Bagel Fat One"`;
    return $$('span', h).map((s, i) => {
      const r = s.getBoundingClientRect(),
        m = g.measureText(i ? 'o' : 'C'),
        b = r.top - top + m.fontBoundingBoxAscent,
        t = m.actualBoundingBoxAscent;
      return ['l' + i, r.left + r.width * (i ? 0.03 : 0.2), r.right - r.width * (i ? 0.03 : 0.12), b - t + 2];
    });
  };
  const ledges = () => {
    let list;
    if (free) {
      host.W = innerWidth;
      host.H = innerHeight;
      list = $$('#plate, #tryimg, .stage, #etho, #steps, .home, h2').flatMap((e, i) => {
        const r = e.getBoundingClientRect();
        return r.top > 60 && r.top < innerHeight - 40 && e.tagName !== 'H2' ? [['p' + i, r.left, r.right, r.top]] : [];
      });
    } else {
      host.W = hero.clientWidth;
      host.H = hero.clientHeight;
      list = letters();
    }
    host.perches = list.map(([id, x0, x1, y]) => {
      if (!keep.has(id)) keep.set(id, {});
      return Object.assign(keep.get(id), { x0, x1, y });
    });
  };
  const place = (x, y) => (free ? [x, y] : [x, y - hero.getBoundingClientRect().top]);
  const begin = () => {
    const cat = new Cat(cv, { eyes: 1, style: 'icon' });
    L = new Life(cat, host, { size: clamp(innerWidth * 0.105, 84, 150) });
    const choose = L.choose;
    L.choose = function () {
      for (let i = 0; i < 14; i++) {
        const n = choose.call(this);
        if (MAY.includes(n)) return n;
      }
      return 'watch';
    };
    L.$climb = function* () {
      const p = host.perches[1],
        x = clamp(this.x, p.x0 + this.U, p.x1 - this.U);
      yield* this.leap({ x, y: p.y, perch: p });
      yield* this.settle('sit', 1);
      yield 3;
    };
    ledges();
    // he is already there when you come: on his own name
    const p = host.perches[1];
    Object.assign(L, { x: p.x0 + (p.x1 - p.x0) * 0.42, y: p.y, on: p, elTo: 0.27, first: 1, play: 0.8, e: 0.9 });
    Object.assign(cat, { el: 0.27, th: 0.72, sd: -1 });
    cat.act('sit');
    L.name = 'watch';
    L.until = 7;
    L.job = (function* () {})();
  };
  /* back on his name: he drops in from above */
  const home = () => {
    const p = host.perches[1];
    Object.assign(L, { x: p.x0 + (p.x1 - p.x0) * 0.42, y: p.y - 1.3 * L.U, on: null, arc: null, sleeping: 0 });
    L.do('dropped');
  };
  const see = (e) => L && e.pointerType === 'mouse' && L.pointer(...place(e.clientX, e.clientY));
  addEventListener('pointermove', (e) => {
    see(e);
    if (L && L.grab) L.drag(...place(e.clientX, e.clientY));
  });
  addEventListener('pointerdown', (e) => {
    if (!L || e.target.closest('a,button,input')) return;
    const p = place(e.clientX, e.clientY);
    if (e.pointerType !== 'mouse' && L.over(...p)) L.pointer(...p);
    if (L.press(...p)) e.preventDefault();
  });
  addEventListener('pointerup', () => L && L.release());
  addEventListener('keydown', () => L && L.typing());
  out.addEventListener('click', () => {
    if (!L) return;
    const r = hero.getBoundingClientRect(),
      dy = free ? -r.top : r.top;
    free = !free;
    cv.classList.toggle('free', free);
    out.classList.toggle('free', free);
    out.setAttribute('aria-pressed', free);
    out.textContent = free ? 'Call him back' : 'Let him out on this page';
    (free ? document.body : hero).append(cv);
    (free ? document.body : $('.get')).insertBefore(out, free ? null : $('.get p'));
    L.on = null;
    L.arc = null;
    L.sleeping = 0;
    ledges();
    if (free) {
      L.y += dy;
      L.do('dropped');
    } else {
      scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
      home();
    }
  });
  addEventListener('resize', () => L && L.resize(clamp(innerWidth * 0.105, 84, 150)));
  let gone = 0;
  const live = (dt) => {
    if (!L) return;
    ledges();
    // the letter or picture he sat on has scrolled away: he comes walking in to where you are now
    if (free) {
      const o = L.y < -20 || L.y > innerHeight + L.U || (L.on && !host.perches.includes(L.on));
      gone = o ? gone + dt : 0;
      if (gone > 0.35 && L.cat.mode !== 'held') {
        gone = 0;
        L.on = null;
        L.arc = null;
        L.sleeping = 0;
        L.cat.act2('move');
        L.do('enter');
      }
    } else {
      if (hero.getBoundingClientRect().bottom < -40) return;
      // down among the words he is in the way: after a moment he climbs back up
      gone = L.on || L.arc || L.grab || L.cat.mode === 'held' ? 0 : gone + dt;
      if (gone > 4 && L.y > host.perches[1].y + 0.3 * L.U && L.cat.mode !== 'leap') {
        gone = 0;
        L.do('climb');
      }
    }
    L.tick(dt);
  };

  /* ---- time ---- */
  let last = 0,
    slow = 0;
  const frame = (n) => {
    requestAnimationFrame(frame);
    const gap = Math.min(0.1, (n - last) / 1000);
    last = n;
    // a slow machine gets smaller pictures before it gets fewer of them
    slow = lerp(slow, gap > 0.026 ? 1 : 0, 0.03);
    if (slow > 0.7 && walk.fine > 0.5) {
      walk.fine = Math.max(0.5, walk.fine - 0.17);
      slow = 0;
    }
    live(gap);
    for (const f of act) if (f.on) f.make(gap);
  };
  document.fonts.load('400 100px "Bagel Fat One"').then(() => {
    begin();
    requestAnimationFrame((n) => {
      last = n;
      frame(n);
    });
  });
  window.comma = { walk, ride, show, faces, get L() { return L; } };
})();
