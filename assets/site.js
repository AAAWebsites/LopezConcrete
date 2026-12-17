(function () {
  var reduce = false; /* the owner wants the hero and the animations to play for everyone, whatever the device's reduce-motion setting says */
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (n) { return Math.max(0, Math.min(1, n)); };

  /* Home hero: photos of finished work fade into each other once the scraper has passed */
  var hero = $('.hero');
  var slides = hero ? $$('.slide', hero) : [];
  var slideshow = { begin: function () {} };
  if (slides.length > 1) {
    var HOLD = 5500, cur = 0, want = 0, timer = 0, paused = reduce, began = false;
    var PAUSE = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 1h3v10H2zM7 1h3v10H7z" fill="currentColor"/></svg>';
    var PLAY = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 1l8 5-8 5z" fill="currentColor"/></svg>';
    var bar = document.createElement('div');
    bar.className = 'dots';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Photos of recent jobs');
    /* the extra photos only download when the slideshow starts, so they never compete with the first one */
    var load = function (n) {
      var s = slides[n];
      if (s.firstChild) return;
      var src = document.createElement('source');
      src.media = '(max-width: 700px)';
      src.srcset = s.getAttribute('data-tall');
      var im = new Image();
      im.alt = s.getAttribute('data-alt');
      im.width = 1600;
      im.height = 900;
      im.decoding = 'async';
      im.src = s.getAttribute('data-wide');
      s.appendChild(src);
      s.appendChild(im);
    };
    var dots = slides.map(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show photo ' + (i + 1) + ' of ' + slides.length);
      b.addEventListener('click', function () { show(i); tick(); });
      bar.appendChild(b);
      return b;
    });
    var pp = document.createElement('button');
    pp.type = 'button';
    pp.className = 'pp';
    var label = function () {
      pp.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      pp.innerHTML = paused ? PLAY : PAUSE;
    };
    pp.addEventListener('click', function () { paused = !paused; label(); tick(); });
    bar.appendChild(pp);
    label();
    var mark = function () { dots.forEach(function (d, i) { d.setAttribute('aria-current', String(i === cur)); }); };
    var show = function (n) {
      n = (n + slides.length) % slides.length;
      want = n;
      if (n === cur) return;
      load(n);
      var next = slides[n], im = $('img', next);
      var swap = function () {
        if (want !== n || n === cur) return;
        var old = slides[cur];
        slides.forEach(function (x) { x.classList.remove('prev'); });
        old.classList.remove('on');
        old.classList.add('prev'); /* the old photo stays solid underneath until the new one has faded in */
        next.classList.add('on');
        cur = n;
        mark();
        load((n + 1) % slides.length);
        setTimeout(function () { old.classList.remove('prev'); }, 1600);
      };
      if (im.complete && im.naturalWidth) swap();
      else im.addEventListener('load', swap, { once: true });
    };
    var tick = function () {
      clearTimeout(timer);
      if (paused || document.hidden) return;
      timer = setTimeout(function () { show(cur + 1); tick(); }, HOLD);
    };
    document.addEventListener('visibilitychange', tick);
    slideshow.begin = function () {
      if (began) return;
      began = true;
      hero.appendChild(bar);
      mark();
      load(1);
      requestAnimationFrame(function () { bar.classList.add('live'); });
      tick();
    };
  }

  /* Home hero: a scraper pushes the wet concrete off the photo */
  if (hero && !reduce) {
    var photo = $('img', hero), wet = $('.wet', hero), tool = $('.tool', hero);
    var REST = 34, TRAIL = 340, MS = 3400, FLOW = 2, ready = false;
    var clear = function () { wet.remove(); tool.remove(); };
    /* The browser runs both slides itself, so they stay smooth and in step while the page is still loading */
    var go = function () {
      if (ready) return;
      ready = true;
      if (!wet.animate) { clear(); slideshow.begin(); return; }
      wet.style.animation = tool.style.animation = 'none';
      var keys = [
        { transform: 'translate3d(' + REST + 'px,0,0)' },
        { transform: 'translate3d(' + (hero.clientWidth + TRAIL) + 'px,0,0)' }
      ];
      var timing = { duration: MS, delay: 450, easing: 'cubic-bezier(.37,0,.63,1)', fill: 'both' };
      wet.animate(keys, timing);
      var fall = (hero.clientWidth + TRAIL - REST) * 0.7 * FLOW; /* how far the narrow concrete runs down the blade */
      /* the big slab also drifts down, at a quarter of the speed of the narrow concrete on the blade */
      var sw = slab.naturalWidth, sh = slab.naturalHeight;
      var ridge0 = $('.ridge i', hero);
      if (sw && sh && ridge0) {
        var W = hero.clientWidth, H = hero.clientHeight;
        var tile0 = parseFloat(getComputedStyle(ridge0).backgroundSize.split(' ')[1]) || 361;
        var drop = Math.ceil(fall / tile0) * tile0 / 4; /* a quarter of the narrow strip's travel */
        var k = Math.max(W / sw, H / sh), bw = sw * k, bh = sh * k; /* same "cover" fit the slab had */
        /* the photo is placed exactly where it sat before; a mirrored copy above it supplies texture for the part that slides into view */
        var sheet = document.createElement('div');
        sheet.className = 'sheet';
        sheet.style.cssText = 'top:' + (-drop) + 'px;height:' + (H + drop) + 'px';
        var y0 = drop + (H - bh) / 2;
        [0, 1].forEach(function (flip) {
          var part = document.createElement('i');
          part.style.cssText = 'left:' + ((W - bw) / 2) + 'px;width:' + bw + 'px;height:' + bh + 'px;top:' + (flip ? y0 - bh + 0.5 : y0) + 'px;background-image:url(' + slabUrl + ');' + (flip ? 'transform:scaleY(-1)' : '');
          sheet.appendChild(part);
        });
        wet.appendChild(sheet);
        wet.classList.add('layered');
        sheet.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,' + drop + 'px,0)' }], timing);
      }
      /* wet concrete flows down the blade while it swipes; two layers at different speeds */
      $$('.ridge i', hero).forEach(function (el, n) {
        var tile = parseFloat(getComputedStyle(el).backgroundSize.split(' ')[1]) || 361;
        var d = Math.ceil(fall * (n ? 1.3 : 1) / tile) * tile; /* whole tiles, so nothing jumps at the start */
        el.style.top = -d + 'px';
        el.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,' + d + 'px,0)' }], timing);
      });
      tool.animate(keys, timing).onfinish = function () { clear(); slideshow.begin(); };
      setTimeout(slideshow.begin, MS + 2500); /* in case the finish event never fires */
    };
    /* start once the photo and the tool picture are in, so the handle never pops in mid-slide */
    var slab = new Image();
    var slabUrl = getComputedStyle(wet).backgroundImage.replace(/^url\(["']?|["']?\)$/g, '');
    slab.src = slabUrl;
    var wait = [photo, $('.tool .handle', hero), slab].filter(function (im) { return im && !im.complete; });
    var left = wait.length;
    if (!left) go();
    else {
      wait.forEach(function (im) {
        var done = function () { if (--left <= 0) go(); };
        im.addEventListener('load', done, { once: true });
        im.addEventListener('error', done, { once: true });
      });
      setTimeout(go, 1800);
    }
  }

  if (reduce) slideshow.begin();

  /* Foundation cutaway */
  var cut = $('.cut');
  if (cut) {
    var words = [
      'The soil is graded and compacted, then crushed stone is spread and compacted on top to give the slab firm, even support.',
      'Wood forms are staked to the finished height. Steel rebar is tied in a grid and set on chairs so it sits inside the concrete, where the plans call for it.',
      'Concrete goes into the forms and is screeded level with a straight board. Thickness and edge depth follow the plans.',
      'The forms come off and the top is finished. Joints are cut by hand or with a saw, giving the slab a planned place to crack as it shrinks.'
    ];
    var buttons = $$('.stepbtns button', cut);
    var timer;
    var show = function (n) {
      $$('.layer', cut).forEach(function (l) {
        var until = l.dataset.until ? +l.dataset.until : 9;
        l.classList.toggle('off', +l.dataset.step > n || n > until);
      });
      $$('.tag', cut).forEach(function (t) {
        t.classList.toggle('on', n >= +t.dataset.from && n <= +t.dataset.to);
      });
      buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i + 1 === n)); });
      $('.say', cut).textContent = words[n - 1];
    };
    /* load the photo textures only when the drawing is near the screen */
    var textures = function () {
      $$('image[data-src]', cut).forEach(function (im) {
        im.setAttribute('href', im.getAttribute('data-src'));
        im.removeAttribute('data-src');
      });
    };
    buttons.forEach(function (b, i) {
      b.addEventListener('click', function () { clearInterval(timer); show(i + 1); });
    });
    if (!('IntersectionObserver' in window)) { textures(); show(4); }
    else {
      show(reduce ? 4 : 1);
      new IntersectionObserver(function (e, o) {
        if (e[0].isIntersecting) { textures(); o.disconnect(); }
      }, { rootMargin: '600px 0px' }).observe(cut);
      if (!reduce) {
        var once = new IntersectionObserver(function (e) {
          if (!e[0].isIntersecting) return;
          once.disconnect();
          var n = 1;
          timer = setInterval(function () {
            n += 1;
            show(n);
            if (n === 4) clearInterval(timer);
          }, 2200);
        }, { threshold: 0.55 });
        once.observe($('svg', cut));
      }
    }
  }

  /* Gallery filter and enlarge */
  var filters = $$('.filters button');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filters.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      $('.shots').classList.toggle('filtered', b.dataset.kind !== 'all');
      $$('.shots button').forEach(function (s) {
        s.hidden = b.dataset.kind !== 'all' && s.dataset.kind !== b.dataset.kind;
      });
    });
  });
  var box = $('dialog');
  if (box) {
    $$('.shots button').forEach(function (s) {
      s.addEventListener('click', function () {
        var img = $('img', s);
        var big = $('img', box);
        big.src = s.dataset.full || img.src;
        big.alt = img.alt;
        $('p', box).textContent = img.alt;
        box.showModal();
      });
    });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  }

  /* Contact: concrete calculator, a live slab drawn from photo textures, with a truck count */
  var calc = $('#calc');
  var sizeLine = '';
  if (calc) {
    var VW = 760, VH = 330, M = 14, TG = 26, TS = 20, EX = { L: 40, W: 12 }, TRUCK = 10;
    var AX = Math.cos(24 * Math.PI / 180) * 0.5, AY = -Math.sin(24 * Math.PI / 180) * 0.5;
    var reduce = false;
    var stage = $('#slabstage'), scene = $('#slabscene'), out = $('#calcout'), fleet = $('#fleet');
    var F = {};
    [].forEach.call(scene.querySelectorAll('[data-f]'), function (g) { F[g.getAttribute('data-f')] = g; });
    var setBox = function (g, w, h) {
      for (var i = 0; i < 3; i++) { g.children[i].setAttribute('width', w); g.children[i].setAttribute('height', h); }
    };
    var put = function (k, tf, w, h) { F[k].setAttribute('transform', tf); setBox(F[k], w, h); };
    var box = function (n, x, y, len, dx, dy, h, top) {
      var dh = Math.hypot(dx, dy) || 1, a = dx / dh, b = dy / dh;
      put(n + 'f', 'translate(' + x + ' ' + y + ')', len, h);
      put(n + 's', 'matrix(' + a + ' ' + b + ' 0 1 ' + (x + len) + ' ' + y + ')', dh, h);
      if (top) put(n + 't', 'matrix(1 0 ' + a + ' ' + b + ' ' + x + ' ' + y + ')', len, dh);
    };
    var loaded = false;
    var loadTex = function () {
      if (loaded) return; loaded = true;
      [].forEach.call(stage.querySelectorAll('image[data-src]'), function (im) { im.setAttribute('href', im.getAttribute('data-src')); });
    };
    var cur = { L: 8, W: 3, T: 4 }, tgt = { L: EX.L, W: EX.W, T: 4 }, raf = 0, last = 0, sw = stage.clientWidth || 600;
    var fmt = function (n) { return (+n.toFixed(2)).toString(); };
    var shown = {};
    var txt = function (id, v) { if (shown[id] !== v) { shown[id] = v; $('#' + id).textContent = v; } };

    /* the drawing: follows the animated values, nothing here changes text */
    var paint = function () {
      var dL = Math.min(Math.max(cur.L, 1), 500), dW = Math.min(Math.max(cur.W, 1), 500);
      var s = Math.min(24, 420 / dL, 400 / dW), len = dL * s, dx = dW * s * AX, dy = dW * s * AY;
      var dh = Math.hypot(dx, dy), tc = 8 + cur.T * 4, k = (dh + 2 * M) / dh, ux = dx / dh, uy = dy / dh;
      var gx = -M - ux * M, gy = tc - uy * M, lg = len + 2 * M, bot = gy + TG + TS, dxk = dx * k, dyk = dy * k;
      box('c', 0, 0, len, dx, dy, tc, true);
      box('g', gx, gy, lg, dxk, dyk, TG, true);
      box('o', gx, gy + TG, lg, dxk, dyk, TS, false);
      var nL = Math.max(1, Math.min(60, Math.round(dL / 10))), nW = Math.max(1, Math.min(60, Math.round(dW / 10))), d = '', i;
      for (i = 1; i < nL; i++) d += 'M' + (len * i / nL) + ' 0V' + dh;
      for (i = 1; i < nW; i++) d += 'M0 ' + (dh * i / nW) + 'H' + len;
      var jp = $('#kjoints');
      jp.setAttribute('d', d);
      jp.parentNode.setAttribute('transform', F.ct.getAttribute('transform'));
      $('#kshadow').setAttribute('points', [[gx + 6, bot + 9], [gx + lg + 6, bot + 9], [gx + lg + dxk + 6, bot + dyk + 9], [gx + dxk + 6, bot + dyk + 9]].map(function (p) { return p.join(','); }).join(' '));
      var yl = bot + 24, xr = len + 22;
      $('#kdims').setAttribute('d',
        'M0 ' + yl + 'H' + len + 'M0 ' + (yl - 6) + 'V' + (yl + 6) + 'M' + len + ' ' + (yl - 6) + 'V' + (yl + 6) +
        'M' + xr + ' 0l' + dx + ' ' + dy + 'M' + (xr - 6) + ' 0h12M' + (xr + dx - 6) + ' ' + dy + 'h12');
      var reserve = (sw < 440 ? 84 : 104) / (sw / VW);
      var x0 = gx, x1 = gx + lg + dxk + reserve, y0 = Math.min(dy, gy + dyk) - 6, y1 = yl + 22;
      var f = Math.min(1, (VW - 16) / (x1 - x0), (VH - 12) / (y1 - y0));
      var tx = (VW - (x1 - x0) * f) / 2 - x0 * f, ty = (VH - (y1 - y0) * f) / 2 - y0 * f;
      scene.setAttribute('transform', 'translate(' + tx + ' ' + ty + ') scale(' + f + ')');
      var pos = function (el, x, y) { el.style.left = ((x * f + tx) / VW * 100) + '%'; el.style.top = ((y * f + ty) / VH * 100) + '%'; };
      pos($('#dlen'), len / 2, yl);
      pos($('#dwid'), xr + dx / 2, dy / 2);
      var tgx = gx + lg + dxk + 8, gap = 24 / (sw / VW);
      var ys = [dy + tc / 2, gy + dyk + TG / 2, gy + dyk + TG + TS / 2].map(function (y) { return y * f + ty; });
      for (i = 1; i < 3; i++) if (ys[i] < ys[i - 1] + gap) ys[i] = ys[i - 1] + gap;
      ['#tc', '#tg', '#to'].forEach(function (id, n) {
        $(id).style.left = ((tgx * f + tx) / VW * 100) + '%';
        $(id).style.top = (ys[n] / VH * 100) + '%';
      });
    };
    var frame = function (t) {
      var dt = Math.min(64, t - last), k = 1 - Math.exp(-dt / 130), done = true;
      last = t;
      ['L', 'W', 'T'].forEach(function (key) {
        var d = tgt[key] - cur[key];
        if (Math.abs(d) > 0.003 * Math.max(1, Math.abs(tgt[key]))) { cur[key] += d * k; done = false; } else cur[key] = tgt[key];
      });
      paint();
      raf = done ? 0 : requestAnimationFrame(frame);
    };
    var go = function () {
      if (reduce) { cur.L = tgt.L; cur.W = tgt.W; cur.T = tgt.T; paint(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    /* the trucks: one per load, the last one filled to whatever is left */
    var trucks = [];
    var truckHTML = '<svg viewBox="0 0 150 86" focusable="false"><use href="#tkA"/><g clip-path="url(#tkClip)"><g class="tf"><rect x="-10" y="16" width="170" height="70" fill="#8d8a85"/><rect x="-10" y="16" width="170" height="3" fill="#c3bfb8"/></g></g><use href="#tkB"/></svg>';
    var level = function (el, frac) {
      if (el._f === frac) return;
      el._f = frac;
      el.querySelector('.tf').style.transform = 'translateY(' + ((1 - frac) * 49).toFixed(1) + 'px)';
    };
    var fleetSize = function () {
      var cols = Math.max(1, getComputedStyle(fleet).gridTemplateColumns.split(' ').length);
      var gapPx = parseFloat(getComputedStyle(fleet).columnGap) || 4;
      var cell = (fleet.clientWidth - (cols - 1) * gapPx) / cols;
      fleet.style.minHeight = (2 * cell * 86 / 150 + gapPx) + 'px';
      return cols * 2;
    };
    var drawFleet = function (ord, tiny) {
      var cap = fleetSize(), n = Math.max(1, Math.ceil(ord / TRUCK - 1e-9)), count = Math.min(n, cap), rem = ord - TRUCK * (n - 1);
      var from = trucks.length, i;
      while (trucks.length < count) {
        var el = document.createElement('div');
        el.className = 'truck';
        el.style.animationDelay = Math.min(600, (trucks.length - from) * 45) + 'ms';
        el.innerHTML = truckHTML;
        fleet.appendChild(el);
        trucks.push(el);
      }
      while (trucks.length > count) fleet.removeChild(trucks.pop());
      trucks.forEach(function (el, idx) {
        var frac = n > cap || idx < n - 1 ? 1 : Math.max(0.06, Math.min(1, rem / TRUCK));
        if (el._f === undefined) { level(el, 0); setTimeout(function () { level(el, frac); }, 40); } else level(el, frac);
      });
      var cap2;
      if (tiny) cap2 = 'A very small pour. Bags can be easier than a truck.';
      else if (n === 1) cap2 = 'One truck, loaded with about ' + fmt(rem) + ' of its ' + TRUCK + ' yards.';
      else if (rem >= TRUCK - 0.01) cap2 = n + ' full trucks of about ' + TRUCK + ' yards each.';
      else cap2 = (n - 1) + ' full trucks and one more with about ' + fmt(rem) + ' yards.';
      if (n > cap) cap2 += ' Showing ' + cap + ' of ' + n + '.';
      txt('fleetcap', cap2);
    };

    /* numbers and labels: set once per change, from the target size */
    var commit = function () {
      var sq = tgt.L * tgt.W, yd = (sq * tgt.T / 12) / 27, ord = Math.max(0.25, Math.ceil(yd * 1.1 * 4) / 4);
      txt('yards', yd.toFixed(1));
      txt('order', fmt(ord));
      txt('sqft', Math.round(sq).toLocaleString());
      txt('sqftu', 'sq ft at ' + tgt.T + ' inches');
      var tiny = ord <= 1;
      if (tiny) {
        txt('dlvt', 'Or mix by bag');
        txt('dlv', Math.ceil(yd * 1.1 * 45) + ' bags');
        txt('dlvu', '80 lb bags, mixed on site');
      } else {
        var loads = Math.ceil(ord / TRUCK - 1e-9);
        txt('dlvt', 'Delivery');
        txt('dlv', loads + (loads === 1 ? ' truck' : ' trucks'));
        txt('dlvu', 'a mixer truck carries about ' + TRUCK + ' yards');
      }
      txt('dlen', fmt(tgt.L) + ' ft');
      txt('dwid', fmt(tgt.W) + ' ft');
      txt('tc', 'Concrete ' + tgt.T + ' in');
      drawFleet(ord, tiny);
    };

    var timer = 0;
    var apply = function () {
      var l = parseFloat($('#len').value), w = parseFloat($('#wid').value), th = parseFloat($('#thick').value);
      var ok = l > 0 && w > 0;
      tgt.L = l > 0 ? Math.min(l, 100000) : EX.L; tgt.W = w > 0 ? Math.min(w, 100000) : EX.W; tgt.T = th;
      out.classList.toggle('ex', !ok);
      commit();
      go();
    };
    /* typing is read at once for the message and labels, but the drawing waits for a pause so it does not lurch */
    var update = function (soon) {
      var l = parseFloat($('#len').value), w = parseFloat($('#wid').value), th = parseFloat($('#thick').value);
      var ok = l > 0 && w > 0;
      txt('eg', ok
        ? 'Your size: ' + fmt(l) + ' x ' + fmt(w) + ' ft at ' + th + ' inches.'
        : (l > 0 || w > 0 ? 'Add the ' + (l > 0 ? 'width' : 'length') + ' to see your numbers. The drawing shows an example for now.' : 'Showing a ' + EX.L + ' x ' + EX.W + ' ft example. Type your length and width, or pick a job above.'));
      [].forEach.call(calc.querySelectorAll('.presets button'), function (b) {
        b.setAttribute('aria-pressed', ok && +b.dataset.l === l && +b.dataset.w === w && +b.dataset.t === th ? 'true' : 'false');
      });
      var yd = ok ? (l * w * th / 12) / 27 : 0;
      sizeLine = ok ? 'Size: ' + l + ' x ' + w + ' ft, ' + th + ' in thick (about ' + yd.toFixed(1) + ' yd)' : '';
      txt('say', ok ? 'About ' + yd.toFixed(1) + ' cubic yards for ' + Math.round(l * w).toLocaleString() + ' square feet at ' + th + ' inches.' : '');
      loadTex();
      clearTimeout(timer);
      if (soon) timer = setTimeout(apply, 320); else apply();
    };
    calc.addEventListener('input', function (e) { update(e.target.tagName === 'INPUT'); });
    calc.addEventListener('submit', function (e) { e.preventDefault(); });
    [].forEach.call(calc.querySelectorAll('.presets button'), function (b) {
      b.addEventListener('click', function () {
        $('#len').value = b.dataset.l; $('#wid').value = b.dataset.w; $('#thick').value = b.dataset.t;
        update(false);
      });
    });
    var resize = function () { sw = stage.clientWidth || sw; paint(); fleetSize(); };
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);
    update(false);
    if (reduce) { cur.L = tgt.L; cur.W = tgt.W; cur.T = tgt.T; paint(); }
    else {
      paint();
      if ('IntersectionObserver' in window) {
        var o1 = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { loadTex(); o1.disconnect(); } }, { rootMargin: '700px' });
        o1.observe(stage);
        cancelAnimationFrame(raf); raf = 0;
        var o2 = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { go(); o2.disconnect(); } }, { threshold: 0.35 });
        o2.observe(stage);
      } else go();
    }
  }
  var ask = $('#ask');
  if (ask) {
    var message = function () {
      var v = function (id) { return $('#' + id).value.trim(); };
      return [
        'Hi, I would like an estimate.',
        v('name') && 'Name: ' + v('name'),
        'Job: ' + v('job'),
        v('town') && 'Town: ' + v('town'),
        sizeLine,
        v('details') && 'Details: ' + v('details')
      ].filter(Boolean).join('\n');
    };
    ask.addEventListener('submit', function (e) {
      e.preventDefault();
      var by = e.submitter && e.submitter.value === 'email' ? 'email' : 'text';
      var body = encodeURIComponent(message());
      location.href = by === 'email'
        ? 'mailto:Lopezconcrete.services19@gmail.com?subject=' + encodeURIComponent('Estimate request') + '&body=' + body
        : 'sms:+18434217067?&body=' + body;
      $('#sent').textContent = 'Your ' + (by === 'email' ? 'email' : 'texting') +
        ' app should open with the message filled in. Nothing is sent until you press send.';
    });
  }
})();
