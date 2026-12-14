(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (n) { return Math.max(0, Math.min(1, n)); };

  /* Home hero: a scraper pushes the wet concrete off the photo */
  var hero = $('.hero');
  if (hero && !reduce) {
    var photo = $('img', hero), wet = $('.wet', hero), tool = $('.tool', hero);
    var REST = 34, TRAIL = 340, MS = 3400, ready = false;
    var clear = function () { wet.remove(); tool.remove(); };
    /* The browser runs both slides itself, so they stay smooth and in step while the page is still loading */
    var go = function () {
      if (ready) return;
      ready = true;
      if (!wet.animate) { clear(); return; }
      wet.style.animation = tool.style.animation = 'none';
      var keys = [
        { transform: 'translate3d(' + REST + 'px,0,0)' },
        { transform: 'translate3d(' + (hero.clientWidth + TRAIL) + 'px,0,0)' }
      ];
      var timing = { duration: MS, delay: 450, easing: 'cubic-bezier(.37,0,.63,1)', fill: 'forwards' };
      wet.animate(keys, timing);
      /* wet concrete flows down the blade while it swipes; two layers at different speeds */
      var fall = (hero.clientWidth + TRAIL - REST) * 0.7;
      $$('.ridge i', hero).forEach(function (el, n) {
        var tile = n ? 91 : 134;
        var d = Math.ceil(fall * (n ? 1.3 : 1) / tile) * tile; /* whole tiles, so nothing jumps at the start */
        el.style.top = -d + 'px';
        el.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,' + d + 'px,0)' }], timing);
      });
      tool.animate(keys, timing).onfinish = clear;
    };
    if (photo.complete) go();
    else {
      photo.addEventListener('load', go, { once: true });
      setTimeout(go, 1800);
    }
  }

  /* Driveway cutaway */
  var cut = $('.cut');
  if (cut) {
    var words = [
      'The soil is graded so water runs away from the house, then crushed stone is spread and compacted to give the slab firm, even support.',
      'Wood forms are staked to the finished height. Steel rebar is tied in a grid and set on chairs so it ends up in the middle of the concrete.',
      'Concrete goes into the forms and is screeded level with a straight board. A driveway is commonly about 4 inches thick.',
      'The forms come off and a broom drags in texture for grip. Cut or tooled joints give the slab a planned place to crack as it shrinks.'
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
        big.src = img.src;
        big.alt = img.alt;
        $('p', box).textContent = img.alt;
        box.showModal();
      });
    });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  }

  /* Contact: concrete calculator, a live slab drawn from photo textures */
  var calc = $('#calc');
  var sizeLine = '';
  if (calc) {
    var VW = 760, VH = 330, M = 14, TG = 26, TS = 20, EX = { L: 40, W: 12 };
    var AX = Math.cos(24 * Math.PI / 180) * 0.5, AY = -Math.sin(24 * Math.PI / 180) * 0.5;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var stage = $('#slabstage'), scene = $('#slabscene'), out = $('#calcout');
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
    var place = function (el, x, y, f, tx, ty, onlyY) {
      if (!onlyY) el.style.left = ((x * f + tx) / VW * 100) + '%';
      el.style.top = ((y * f + ty) / VH * 100) + '%';
    };
    var loaded = false;
    var loadTex = function () {
      if (loaded) return; loaded = true;
      [].forEach.call(scene.querySelectorAll('image[data-src]'), function (im) { im.setAttribute('href', im.getAttribute('data-src')); });
    };
    var cur = { L: 8, W: 3, T: 4 }, tgt = { L: EX.L, W: EX.W, T: 4 }, raf = 0, last = 0;
    var fmt = function (n) { return (+n.toFixed(2)).toString(); };

    var paint = function () {
      var dL = Math.min(Math.max(cur.L, 1), 500), dW = Math.min(Math.max(cur.W, 1), 500);
      var s = Math.min(24, 420 / dL, 400 / dW), len = dL * s, dx = dW * s * AX, dy = dW * s * AY;
      var dh = Math.hypot(dx, dy), tc = 8 + cur.T * 4, k = (dh + 2 * M) / dh, ux = dx / dh, uy = dy / dh;
      var gx = -M - ux * M, gy = tc - uy * M, lg = len + 2 * M, bot = gy + TG + TS;
      box('c', 0, 0, len, dx, dy, tc, true);
      box('g', gx, gy, lg, dx * k, dy * k, TG, true);
      box('o', gx, gy + TG, lg, dx * k, dy * k, TS, false);
      // saw-cut joints on the finished top, about every 10 ft
      var nL = Math.max(1, Math.min(60, Math.round(dL / 10))), nW = Math.max(1, Math.min(60, Math.round(dW / 10))), d = '', i;
      for (i = 1; i < nL; i++) d += 'M' + (len * i / nL) + ' 0V' + dh;
      for (i = 1; i < nW; i++) d += 'M0 ' + (dh * i / nW) + 'H' + len;
      $('#kjoints').setAttribute('d', d);
      $('#kjoints').parentNode.setAttribute('transform', F.ct.getAttribute('transform'));
      var dxk = dx * k, dyk = dy * k;
      // ground shadow
      $('#kshadow').setAttribute('points', [[gx + 6, bot + 9], [gx + lg + 6, bot + 9], [gx + lg + dxk + 6, bot + dyk + 9], [gx + dxk + 6, bot + dyk + 9]].map(function (p) { return p.join(','); }).join(' '));
      // dimension lines, outside the block
      var yl = bot + 24, xr = len + 22;
      $('#kdims').setAttribute('d',
        'M0 ' + yl + 'H' + len + 'M0 ' + (yl - 6) + 'V' + (yl + 6) + 'M' + len + ' ' + (yl - 6) + 'V' + (yl + 6) +
        'M' + xr + ' 0l' + dx + ' ' + dy + 'M' + (xr - 6) + ' 0h12M' + (xr + dx - 6) + ' ' + dy + 'h12');
      // fit and centre the whole drawing
      var sw = stage.clientWidth || 600, reserve = (sw < 440 ? 84 : 104) / (sw / VW);
      var x0 = gx, x1 = gx + lg + dxk + reserve, y0 = Math.min(dy, gy + dyk) - 6, y1 = yl + 22;
      var f = Math.min(1, (VW - 16) / (x1 - x0), (VH - 12) / (y1 - y0));
      var tx = (VW - (x1 - x0) * f) / 2 - x0 * f, ty = (VH - (y1 - y0) * f) / 2 - y0 * f;
      scene.setAttribute('transform', 'translate(' + tx + ' ' + ty + ') scale(' + f + ')');
      place($('#dlen'), len / 2, yl, f, tx, ty);
      place($('#dwid'), xr + dx / 2, dy / 2, f, tx, ty);
      var tgx = gx + lg + dxk + 8, gap = 24 / (sw / VW), ys = [dy + tc / 2, gy + dyk + TG / 2, gy + dyk + TG + TS / 2].map(function (y) { return y * f + ty; }), i2;
      for (i2 = 1; i2 < 3; i2++) if (ys[i2] < ys[i2 - 1] + gap) ys[i2] = ys[i2 - 1] + gap;
      ['#tc', '#tg', '#to'].forEach(function (id, n) {
        $(id).style.left = ((tgx * f + tx) / VW * 100) + '%';
        $(id).style.top = (ys[n] / VH * 100) + '%';
      });
      $('#dlen').textContent = fmt(cur.L) + ' ft';
      $('#dwid').textContent = fmt(cur.W) + ' ft';
      $('#tc').textContent = 'Concrete ' + Math.round(cur.T) + ' in';
      // numbers follow the drawing
      var sq = cur.L * cur.W, yd = (sq * cur.T / 12) / 27, ord = Math.ceil(yd * 1.1 * 4) / 4;
      $('#yards').textContent = yd.toFixed(1);
      $('#yardsu').textContent = 'cubic yards';
      $('#order').textContent = fmt(ord);
      $('#sqft').textContent = Math.round(sq).toLocaleString();
      $('#sqftu').textContent = 'sq ft at ' + Math.round(cur.T) + ' inches';
      if (ord <= 1) {
        $('#dlvt').textContent = 'Or mix by bag';
        $('#dlv').textContent = Math.ceil(yd * 1.1 * 45) + ' bags';
        $('#dlvu').textContent = '80 lb bags, mixed on site';
      } else {
        var loads = Math.ceil(ord / 10);
        $('#dlvt').textContent = 'Delivery';
        $('#dlv').textContent = loads + (loads === 1 ? ' truck' : ' trucks');
        $('#dlvu').textContent = 'a mixer truck carries about 10 yards';
      }
    };
    var frame = function (t) {
      var dt = Math.min(64, t - last), k = 1 - Math.exp(-dt / 110), done = true;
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
    var update = function () {
      var l = parseFloat($('#len').value), w = parseFloat($('#wid').value), th = parseFloat($('#thick').value);
      var ok = l > 0 && w > 0;
      tgt.L = l > 0 ? l : EX.L; tgt.W = w > 0 ? w : EX.W; tgt.T = th;
      out.classList.toggle('ex', !ok);
      $('#eg').textContent = ok
        ? 'Your size: ' + fmt(l) + ' x ' + fmt(w) + ' ft at ' + th + ' inches.'
        : (l > 0 || w > 0 ? 'Add the ' + (l > 0 ? 'width' : 'length') + ' to see your numbers. The drawing shows an example for now.' : 'Showing a ' + EX.L + ' x ' + EX.W + ' ft example. Type your length and width, or pick a job above.');
      [].forEach.call(calc.querySelectorAll('.presets button'), function (b) {
        b.setAttribute('aria-pressed', ok && +b.dataset.l === l && +b.dataset.w === w && +b.dataset.t === th ? 'true' : 'false');
      });
      var yd = ok ? (l * w * th / 12) / 27 : 0;
      sizeLine = ok ? 'Size: ' + l + ' x ' + w + ' ft, ' + th + ' in thick (about ' + yd.toFixed(1) + ' yd)' : '';
      $('#say').textContent = ok ? 'About ' + yd.toFixed(1) + ' cubic yards for ' + Math.round(l * w).toLocaleString() + ' square feet at ' + th + ' inches.' : '';
      loadTex();
      go();
    };
    calc.addEventListener('input', update);
    calc.addEventListener('submit', function (e) { e.preventDefault(); });
    [].forEach.call(calc.querySelectorAll('.presets button'), function (b) {
      b.addEventListener('click', function () {
        $('#len').value = b.dataset.l; $('#wid').value = b.dataset.w; $('#thick').value = b.dataset.t;
        update();
      });
    });
    window.addEventListener('resize', paint);
    update();
    if (reduce) { cur.L = tgt.L; cur.W = tgt.W; cur.T = tgt.T; paint(); }
    else {
      paint();
      if ('IntersectionObserver' in window) {
        var o1 = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { loadTex(); o1.disconnect(); } }, { rootMargin: '700px' });
        o1.observe(stage);
        var o2 = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { go(); o2.disconnect(); } }, { threshold: 0.35 });
        o2.observe(stage);
        // hold the small starting slab until the diagram is on screen
        cancelAnimationFrame(raf); raf = 0;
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
