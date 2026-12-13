(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (n) { return Math.max(0, Math.min(1, n)); };

  /* Home hero: strike off the wet concrete once the photo is ready */
  var hero = $('.hero');
  if (hero && !reduce) {
    var photo = $('img', hero);
    var go = function () { hero.classList.add('go'); };
    if (photo.complete) setTimeout(go, 250);
    else {
      photo.addEventListener('load', go, { once: true });
      setTimeout(go, 1800);
    }
  }

  /* Float pass over photos */
  var floats = $$('[data-float]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.25 });
    floats.forEach(function (el) { io.observe(el); });
  } else {
    floats.forEach(function (el) { el.classList.add('in'); });
  }

  /* Scroll-driven pieces: the truck and the process chute */
  var road = $('.road');
  var timeline = $('.timeline');
  function onScroll() {
    var vh = window.innerHeight;
    if (road && !reduce) {
      var r = road.getBoundingClientRect();
      var p = clamp(((vh - r.top) / (vh + r.height) - 0.08) / 0.7);
      var truck = $('.truck', road);
      var tw = truck.getBoundingClientRect().width;
      var from = -tw * 0.55;
      var to = road.clientWidth - tw - 10;
      var x = from + p * (to - from);
      truck.style.transform = 'translateX(' + x + 'px)';
      $('.strip', road).style.width = Math.max(0, x + 26) + 'px';
      road.style.setProperty('--turn', (p * 1080) + 'deg');
      road.style.setProperty('--shift', (p * 260) % 26);
    }
    if (timeline) {
      var t = timeline.getBoundingClientRect();
      var filled = reduce ? t.height : clamp((vh * 0.65 - t.top) / t.height) * t.height;
      $('.fill', timeline).style.height = Math.max(0, filled - 12) + 'px';
      $$(':scope > li', timeline).forEach(function (li) {
        li.classList.toggle('wetted', li.offsetTop <= filled);
      });
    }
  }
  if (road || timeline) {
    var ticking = false;
    var queue = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; onScroll(); });
    };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    onScroll();
  }

  /* Driveway cross-section */
  var cut = $('.cut');
  if (cut) {
    var words = [
      'The soil is graded so water runs away from the house, then gravel is spread and compacted to give the slab firm support.',
      'Wood forms set the shape and height. Steel rebar or wire mesh is propped up so it ends up inside the concrete.',
      'Concrete goes into the forms and is screeded level with a straight board. A driveway is commonly about 4 inches thick.',
      'A broom drags in texture for grip. Cut or tooled joints give the slab a planned place to crack as it shrinks.'
    ];
    var buttons = $$('button', cut);
    var timer;
    var show = function (n) {
      $$('.layer', cut).forEach(function (l) { l.classList.toggle('off', +l.dataset.step > n); });
      var fill = $('.pourfill', cut);
      fill.style.fill = n >= 4 ? '#c9c6c0' : '#76736e';
      buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i + 1 === n)); });
      $('.say', cut).textContent = words[n - 1];
    };
    buttons.forEach(function (b, i) {
      b.addEventListener('click', function () { clearInterval(timer); show(i + 1); });
    });
    if (reduce || !('IntersectionObserver' in window)) show(4);
    else {
      show(1);
      var once = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return;
        once.disconnect();
        var n = 1;
        timer = setInterval(function () {
          n += 1;
          show(n);
          if (n === 4) clearInterval(timer);
        }, 1800);
      }, { threshold: 0.6 });
      once.observe($('svg', cut));
    }
  }

  /* Gallery filter and enlarge */
  var filters = $$('.filters button');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filters.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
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
        $('p', box).textContent = img.alt + ' (AI-generated sample image)';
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
