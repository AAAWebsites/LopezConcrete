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

  /* Contact: concrete calculator and estimate request */
  var calc = $('#calc');
  var sizeLine = '';
  if (calc) {
    var update = function () {
      var l = parseFloat($('#len').value), w = parseFloat($('#wid').value), th = parseFloat($('#thick').value);
      var ok = l > 0 && w > 0;
      var sq = ok ? l * w : 0;
      var yd = ok ? (sq * th / 12) / 27 : 0;
      $('#yards').textContent = ok ? yd.toFixed(1) + ' cubic yards' : '0 cubic yards';
      $('#sqft').textContent = ok
        ? Math.round(sq).toLocaleString() + ' sq ft at ' + th + ' inches, before any extra for waste'
        : 'Enter a length and width';
      $('.form-box i').style.height = ok ? Math.min(100, 12 + yd * 7) + '%' : '0';
      sizeLine = ok ? 'Size: ' + l + ' x ' + w + ' ft, ' + th + ' in thick (about ' + yd.toFixed(1) + ' yd)' : '';
    };
    calc.addEventListener('input', update);
    calc.addEventListener('submit', function (e) { e.preventDefault(); });
    update();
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
