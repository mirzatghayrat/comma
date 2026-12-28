/* ---- a studio for him. He is painted on one hidden canvas and copied from there to every figure on the page.
   The same instant can be painted from any side, and the points inside him can be read off while he is painted ---- */
const TAU = Math.PI * 2;
class Model extends Cat {
  constructor(o = {}) {
    const cv = Model.cv || (Model.cv = document.createElement('canvas'));
    super(cv, { follow: true, auto: false, free: false, pos: [0, 0], stop: 0.05, tall: 2.3, aimy: 0.5, el: 0.5, mode: 'move', th: 0, eyes: 1, style: 'icon', ...o });
    this.moved = [0, 0];
    this.out = o.out || [420, 360];
  }
  /* all of them share one canvas, whatever size each picture is */
  size() {
    const M = Model,
      g = this.g_,
      [w, h] = this.out;
    this.w = w;
    this.h = h;
    this.span = [(this.tall * w) / h, this.tall];
    if (M.w === w && M.h === h && M.by === this) return;
    if (M.w !== w || M.h !== h) {
      M.cv.width = M.w = w;
      M.cv.height = M.h = h;
    }
    M.by = this;
    if (this.bw === w && this.bh === h) return;
    this.bw = w;
    this.bh = h;
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb);
    this.tx.forEach((t, i) => {
      g.bindTexture(g.TEXTURE_2D, t);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      const f = i ? g.NEAREST : g.LINEAR;
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, t, 0);
    });
    g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]);
  }
  run_(dt) {
    this.fr = clamp(dt * 60, 0.1, 3);
    for (let l = Math.min(dt, 0.1); l > 1e-4; l -= 1 / 60) this.step(Math.min(l, 1 / 60));
  }
  /* walk on for ever at this pace */
  pace(top, low = 0) {
    this.top = top;
    this.lowTo = low;
    this.acl = 9;
    this.brk = 7;
    this.goal = [S(this.th) * 60, Q(this.th) * 60];
  }
  /* paint him, and note where his joints are on the picture */
  paint() {
    const g = this.g_,
      u = this.A.u,
      got = {};
    const wide = this.wide;
    g.uniform4fv = function (l, v) {
      for (const k of ['LA', 'LB', 'LC', 'LD', 'R', 'M', 'C', 'T']) if (l === u[k]) got[k] = Array.from(v);
      // a cat is wider than he is high, and round is what he is drawn: from above his waist is given that width
      if (wide && l === u.M) (v = Array.from(v))[3] = wide;
      if (wide && l === u.C) (v = Array.from(v))[3] *= 1.08;
      return WebGL2RenderingContext.prototype.uniform4fv.call(this, l, v);
    };
    g.uniform3fv = function (l, v) {
      if (l === u.HP) got.H = Array.from(v);
      return WebGL2RenderingContext.prototype.uniform3fv.call(this, l, v);
    };
    super.paint();
    delete g.uniform4fv;
    delete g.uniform3fv;
    const at = (a, i = 0) => this.spot(a.slice(i * 4, i * 4 + 3)),
      m = got.R.map((v, i) => (v + 2 * got.M[i] + got.C[i]) / 4);
    this.pts = {
      spine: [at(got.R), this.spot(m), at(got.C), this.spot(got.H)],
      legs: [0, 1, 2, 3].map((i) => [at(got.LA, i), at(got.LB, i), at(got.LC, i), at(got.LD, i)]),
      tail: [0, 3, 6, 9, 12, 15, 17].map((i) => at(got.T, i)),
    };
  }
  /* a point of his world on the picture, in its pixels */
  spot([x, y, z]) {
    const un = this.w / this.span[0];
    return [this.w / 2 + x * un, this.h / 2 - ((y - this.aimy) * Q(this.el) - z * S(this.el)) * un];
  }
  /* the same instant with the camera moved round him by a. k: what this camera remembers from picture to picture */
  from(a, k, el = this.el) {
    const c = Q(a),
      s = S(a),
      rot = (p) => [c * p[0] + s * p[2], p[1], c * p[2] - s * p[0]],
      was = { th: this.th, el: this.el, tail: this.tail, hv: this.hv, aw: this.aw, fm: this.fm, yaw: this.bd.yaw },
      ft = this.foot.map((f) => ({ w: f.w, ph_: f.ph_, bn: f.bn, toe: f.toe, up: f.up }));
    this.size();
    this.th = wrap(this.th + a);
    this.el = el;
    this.tail = this.tail.map(rot);
    this.hv = rot(this.hv || [0, 0, 0]);
    this.foot.forEach((f, i) => Object.assign(f, k.ft ? k.ft[i] : { ph_: null, bn: null, toe: null, up: null }, { w: rot(f.w) }));
    if (this.mode === 'move' && !this.eyeOn) {
      // he turns his face a little to whoever is looking, unless he is walking away
      let y = this.bd.yaw + (Math.abs(this.th) < 2.2 ? clamp(-this.th, -0.85, 0.85) * (1 - this.run * 0.5) * (1 - this.g * 0.72) : 0);
      const w = wrap(this.th + y),
        m = Math.abs(w);
      if (m > 1.12) y = clamp(y + Math.sign(w) * (1.12 - m) * (1 - smooth((m - 1.95) / 0.6)), -1.15, 1.15);
      k.y = lerp(k.y ?? y, y, 0.25);
      this.bd.yaw = k.y;
    }
    const m = Math.max(Math.abs(this.th) - 0.3, 0);
    k.away = k.away ? m > 1.55 : m > 1.82;
    k.aw = k.aw == null ? +k.away : k.aw + clamp(+k.away - k.aw, -0.09, 0.09);
    this.aw = this.mode === 'net' ? was.aw : k.aw; // over his shoulder he does show his face
    this.fm = k.fm;
    this.paint();
    k.fm = this.fm;
    k.ft = this.foot.map((f) => ({ ph_: f.ph_, bn: f.bn, toe: f.toe, up: f.up }));
    this.foot.forEach((f, i) => Object.assign(f, ft[i]));
    this.bd.yaw = was.yaw;
    Object.assign(this, { th: was.th, el: was.el, tail: was.tail, hv: was.hv, aw: was.aw, fm: was.fm });
    this.seenEl = el;
    return Model.cv;
  }
}
/* the points and the bones over a picture. k: picture pixels to canvas units */
function bones(g, p, k, ink, dot, far) {
  const line = (q) => {
      g.beginPath();
      q.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](v[0] * k, v[1] * k));
      g.stroke();
    },
    dots = (q, r) => {
      for (const v of q) {
        g.beginPath();
        g.arc(v[0] * k, v[1] * k, r, 0, TAU);
        g.fill();
      }
    };
  g.save();
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = g.fillStyle = ink;
  g.lineWidth = dot * 0.55;
  p.legs.forEach((l, i) => {
    g.globalAlpha = far && i % 2 === far - 1 ? 0.45 : 1;
    line(l);
    dots(l, dot * 0.85);
  });
  g.globalAlpha = 1;
  line(p.tail);
  dots(p.tail, dot * 0.5);
  line([p.tail[0], p.spine[0]]);
  line(p.spine);
  dots(p.spine, dot * 1.25);
  g.restore();
}
