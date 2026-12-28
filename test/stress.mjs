// Everything at once and nothing in order, on a clock of its own: windows move, the arrow goes wild, he is carried from screen to screen.
//   node test/stress.mjs build/Comma.app/Contents/Resources/desk.html <seconds> <seed> [seed ...]      ONLY=company to run one behaviour as often as possible
// Prints what he did per seed and fails if anything broke: an error, a number that is not one, stuck, a leap, off the screen, something left behind.
import { chromium } from 'playwright-core';
import path from 'node:path';

const [page, secs, ...seeds] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu'] });
  const run = async (seed) => {
    const p = await b.newPage({ viewport: { width: 1512, height: 982 } }),
      errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((s) => {
      let a = s * 7919;
      Math.random = () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      window.requestAnimationFrame = () => 0;
      let now = 1e12;
      Date.now = () => now;
      window.adv = (s) => (now += s * 1e3);
    }, seed);
    if (process.env.ONLY)
      await p.addInitScript((o) => {
        window.ONLY = o;
      }, process.env.ONLY);
    await p.goto('file://' + path.resolve(page));
    const r = await p.evaluate(
      ({ seed, secs }) => {
        set('style', ['icon', 'ink', 'gold'][seed % 3]);
        set('theme', seed % 4 > 1 ? 'dark' : 'light');
        const mess = seed % 3 !== 0;
        let W = 1512,
          H = 940,
          goto_ = 0,
          trips = 0,
          ltrip = '';
        const rnd = (a, b) => a + Math.random() * (b - a);
        let wins = [];
        const lay = () => {
          const k = Math.floor(rnd(0, 4));
          wins =
            k === 0
              ? [[1, 0, 34, W, H - 34]]
              : k === 1
                ? []
                : k === 2
                  ? [
                      [1, 120, rnd(260, 560), 500, 300],
                      [2, 620 + rnd(40, 230), rnd(260, 560), 480, 300],
                    ]
                  : [[3, rnd(0, 800), rnd(150, 500), rnd(260, 620), rnd(150, 400)]];
        };
        lay();
        const sw = () => ({
          w: [[0, 0, W, H - 2], ...wins.filter((a) => a[2] > 120).map((a) => [a[0], a[1] + 8, a[1] + a[3] - 8, a[2] + 1])],
          r: wins.map((a) => [a[1], a[2], a[1] + a[3], a[2] + a[4]]),
          h: H,
        });
        const chk = (o, path, d, out) => {
          if (typeof o === 'number') {
            if (!Number.isFinite(o)) out.push(path);
            return;
          }
          if (!o || typeof o !== 'object' || d > 4 || o instanceof Node || ArrayBuffer.isView(o) || /WebGL|Canvas/.test(o.constructor?.name)) return;
          for (const k in o) if (!['g_', 'A', 'B', 'fb', 'tx', 'cv', 'L', 'cat', 'host'].includes(k)) chk(o[k], path + '.' + k, d + 1, out);
        };
        let mx = 600,
          my = 500,
          tx = mx,
          ty = my,
          key = 99,
          cl = 99,
          n = 0,
          typ = 0,
          circ = 0,
          wig = 0,
          rel = 0,
          arr = 0,
          away = 0,
          bad = [],
          cnt = {},
          was = '',
          since = 0,
          bs = 0,
          was2 = [0, 0],
          dbl = 0,
          idle = 0,
          maxj = 0,
          jat = '';
        L.eager = 5;
        if (window.ONLY) {
          TRICK.length = 0;
          TRICK.push(window.ONLY);
          L.eager = 99;
        }
        for (let t = 0; t < secs; t += 1 / 60) {
          n++;
          adv(1 / 60);
          key += 1 / 60;
          cl += 1 / 60;
          idle += 1 / 60;
          const R = Math.random();
          if (!away) {
            if (R < 0.008) {
              tx = rnd(0, W);
              ty = rnd(0, H);
            }
            if (R > 0.9994) typ = t + rnd(4, mess ? 30 : 70);
            if (R > 0.9988 && R < 0.999) circ = t + 3;
            if (R > 0.9984 && R < 0.9988) wig = t + 2;
            if (R > 0.998 && R < 0.9984 && !L.off) {
              dbl = 2;
              tx = mx = rnd(0, W);
              ty = my = rnd(40, H);
            }
            if (R > 0.996 && R < 0.9966 && L.bowl?.ask) {
              mx = tx = L.bowl.x;
              my = ty = L.bowl.y - 12;
              L.press(mx, my);
              L.release();
            }
            if (R > 0.9966 && R < 0.9972) {
              mx = tx = L.x + rnd(-25, 25);
              my = ty = L.y - rnd(4, 60);
              cl = 0;
              if (L.press(mx, my) && Math.random() < 0.3) {
                L.pointer(mx + 30, my - 40);
                L.drag(mx + 30, my - 40);
                rel = t + 1;
              } else L.release();
            }
          }
          if (window.ONLY) {
            L.nt = Math.min(L.nt ?? 0, L.T + 6);
            if (L.trick && L.tg && L.tg.n === L.trick && L.tg.click && Math.random() < 0.004) {
              const q = L.tg.x ?? L.tg.t[L.tg.me].x;
              if (q > 0) {
                tx = mx = q + rnd(-30, 30);
                ty = my = L.plan.y - rnd(5, 60);
                cl = 0;
                dbl = Math.random() < 0.4 ? 2 : 0;
                L.press(mx, my);
                L.release();
              }
            }
          }
          if (typ > t && n % 9 === 0) key = 0;
          if (dbl && n % 10 === 0) {
            cl = 0;
            dbl--;
          }
          if (circ > t) {
            const a = t * 7;
            mx = L.x + Math.cos(a) * 140;
            my = L.y - 34 + Math.sin(a) * 80;
            tx = mx;
            ty = my;
          } else if (wig > t) {
            mx = tx + Math.sin(t * 22) * 40;
          } else {
            mx += (tx - mx) * 0.12;
            my += (ty - my) * 0.12;
          }
          if (mess) {
            if (R < 0.00012) lay();
            if (R > 0.5 && R < 0.50003 && !arr && !goto_) {
              L.do('gone');
              arr = t + 9;
            }
            if (R > 0.6 && R < 0.60003) {
              hideNow();
              L.do('arrive', 1, L.y);
            }
            if (R > 0.7 && R < 0.70004 && wins[0]) {
              wins[0][1] += 30;
              wins[0][2] += 20;
            }
          }
          if (R > 0.8 && R < 0.80002 && !away) away = t + 300;
          if (away && t > away) {
            away = 0;
            tx += 50;
            idle = 0;
          }
          if (!away) idle = 0.1;
          if (rel && t > rel) {
            rel = 0;
            L.release();
          }
          if (arr && t > arr) {
            arr = 0;
            L.do('arrive', -1, L.y);
          }
          const o = { x: mx, y: my, key, cl, dn: cl < 0.1 ? 1 : 0, idle, work: mess ? t * 3 : 0 };
          if (n % 6 === 1) Object.assign(o, sw());
          /* the other screen: above, below or beside, bigger or smaller */
          const other = () => (W === 1512 ? [2400, 1500] : [1512, 940]),
            swap = (f) => {
              const [w, h] = other(),
                d = goto_.d,
                ox = (W - w) / 2;
              const D = d === 'U' ? [-ox, h] : d === 'D' ? [-ox, -H] : d === 'L' ? [w, 0] : [-W, 0];
              W = w;
              H = h;
              wins = [];
              tx = mx = clamp(mx + D[0], 0, W);
              ty = my = clamp(my + D[1], 0, H);
              trips++;
              f(D[0], D[1], W, H);
            };
          let rr = sense(o);
          if (mess) {
            if (goto_) {
              if (rr & 4) {
                const g = goto_,
                  to = { U: 'D', D: 'U', L: 'R', R: 'L' }[g.d];
                swap((a, b, w, h) => L.over_(a, b, w, h, to, g.c ? { x: rnd(0, w), y: rnd(0, h) } : null));
                goto_ = 0;
              } else if (t - goto_.t > 16) goto_ = 0;
            } else if (rr & 2 && Math.random() < 0.004) {
              goto_ = { d: pick(['U', 'D', 'L', 'R']) };
              swap((a, b, w, h) => L.carry(a, b, w, h));
              goto_ = 0;
            } else if (rr & 8 && !arr && Math.random() < 0.0012) {
              const d = pick(['U', 'D', 'L', 'R']),
                c = Math.random() < 0.4 ? 1 : 0;
              goto_ = { d, c, t };
              L.do('gone', d, d === 'U' || d === 'D' ? 100 : 0, d === 'U' || d === 'D' ? W - 100 : H, c);
            }
          }
          if (L.name !== 'gone') ltrip = '';
          else if (!ltrip) ltrip = t;
          else if (!L.off && t - ltrip > 15) {
            bad.push('STUCK gone ' + cat.mode);
            ltrip = '';
          }
          try {
            L.tick(Math.random() < 0.01 ? 0 : 1 / 60);
            if (L.want === 'gone' || L.hurry) for (let i = 0; i < 3; i++) L.tick(1 / 60);
            props();
          } catch (e) {
            bad.push('EXC ' + L.name + ' ' + cat.mode + ' ' + e.message + ' ' + e.stack.split('\n')[1].slice(-40));
            if (bad.length > 4) break;
            L.tidy(1);
            L.do('rest');
          }
          {
            const g =
              L.target &&
              typeof L.target !== 'function' &&
              cat.mode === 'move' &&
              !L.arc &&
              !L.off &&
              L.dist(L.target) > 1.5 &&
              cat.sp < 0.45 &&
              !cat.lowTo &&
              cat.top > 0.6;
            window.sl_ = g ? (window.sl_ || 0) + 1 / 60 : 0;
            if (sl_ > 3.5) {
              bad.push('SLOW ' + L.name + ' ' + t.toFixed(0) + ' th ' + cat.th.toFixed(1));
              sl_ = 0;
            }
          }
          if (L.name !== was) {
            cnt[L.name] = (cnt[L.name] || 0) + 1;
            was = L.name;
            since = t;
          }
          if (n % 5 === 0) {
            const out = [];
            chk(cat, 'cat', 0, out);
            if (!Number.isFinite(L.x + L.y + L.h)) out.push('L');
            if (out.length) {
              bad.push('NAN ' + L.name + ' ' + cat.mode + ' ' + out.slice(0, 3));
              break;
            }
          }
          if ((t - since > 200 && L.name !== 'type' && L.name !== 'nap') || t - since > 420) {
            bad.push(
              'LONG ' +
                JSON.stringify([cat.let, cat.lain, cat.hold, cat.T, L.T, L.hug]) +
                ' ' +
                L.name +
                ' ' +
                cat.mode +
                ' ' +
                cat.t.toFixed(0) +
                ' ' +
                (L.until && L.until.toString().slice(0, 60)),
            );
            since = t;
            L.do('rest');
          }
          if (L.bowl && L.name !== 'feed') {
            window.bb = (window.bb || 0) + 1;
            if (bb > 240) bad.push('BOWL ' + L.name);
          } else window.bb = 0;
          if (L.ball) {
            bs += 1 / 60;
            if (bs > 170) {
              bad.push('BALL ' + L.name);
              bs = 0;
            }
          } else bs = 0;
          if ((cat.cling && !L.hang) || (L.hang && cat.mode !== 'held')) bad.push('HANG ' + L.name + ' ' + cat.mode);
          if (!L.trick && !L.fade && (cat.nosh || (L.ly && L.ly.b.style.display !== 'none'))) bad.push('LEFT ' + L.name);
          if (L.off && !['hide', 'gone', 'held', 'door', 'melt', 'feed', 'basket', 'icons', 'behind', 'gift'].includes(L.name))
            bad.push('GONE ' + L.name);
          if (
            (L.x < -3 * L.U || L.x > W + 3 * L.U || L.y > H + 3 * L.U || L.y < -L.U) &&
            !['held', 'hunt', 'dropped', 'gone', 'arrive'].includes(L.name)
          )
            bad.push('OUT ' + L.name + ' ' + (L.x | 0) + ' ' + (L.y | 0));
          // 'long': stretched from one window to the next, he is handed over to the far one. his mark moves, his body does not
          const NOJ = ['arrive', 'door', 'melt', 'hide', 'basket', 'icons', 'behind', 'gift', 'long'];
          const J = Math.hypot(L.x - was2[0], L.y - L.h - was2[1]) / L.U;
          if (
            n > 5 &&
            !L.off &&
            J > maxj &&
            !NOJ.includes(L.name) &&
            cat.mode !== 'held' &&
            !L.hurry
          ) {
            maxj = J;
            jat = L.name + ' ' + cat.mode + ' ' + t.toFixed(0);
          }
          was2 = [L.x, L.y - L.h];
          if (
            J > 1.2 &&
            n > 5 &&
            !L.off &&
            !NOJ.includes(L.name) &&
            cat.mode !== 'held' &&
            !L.hurry
          )
            bad.push('LEAP ' + L.name + ' ' + cat.mode + ' ' + J.toFixed(1));
          if (bad.length > 6) break;
        }
        const o = {};
        for (const k of bad) o[k] = (o[k] || 0) + 1;
        return JSON.stringify({ trips, cnt, mended: cat.mended || 0, maxj: +maxj.toFixed(2), jat, bad: o });
      },
      { seed: +seed, secs: +secs },
    );
    console.log(seed, r, errs.slice(0, 2).join('|'));
    if (errs.length || !r.endsWith('"bad":{}}')) process.exitCode = 1;
    await p.close();
  };
  await Promise.all(seeds.map(run));
  await b.close();
})();
