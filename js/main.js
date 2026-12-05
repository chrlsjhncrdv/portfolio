(function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = window.matchMedia('(max-width: 640px)');

  // Header shadow after scrolling
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var menuBtn = document.getElementById('menu-btn');
  var nav = document.getElementById('site-nav');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus(); }
  });

  // Scroll reveal: only items that start below the first screen get hidden, then fade up as they enter
  var revealSel = '.sec-head, .feature, .card, .explore-card, .proof-item, .timeline li, .award, .skill-row, .personal li, .contact-item, .pipeline li, .cta-band .wrap > *, .edu, .proj-section, .pager-card, .pcard, .metric';
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var fold = window.innerHeight * 0.92;
    var targets = [].filter.call(document.querySelectorAll(revealSel), function (el) {
      return el.getBoundingClientRect().top > fold;
    });
    if (targets.length) {
      document.documentElement.classList.add('js-reveal');
      // stagger siblings in the same row or list
      targets.forEach(function (el) {
        var sibs = [].filter.call(el.parentNode.children, function (s) { return targets.indexOf(s) !== -1; });
        var i = sibs.indexOf(el);
        el.style.setProperty('--d', Math.min(i, 5) * 0.07 + 's');
        el.classList.add('reveal');
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      targets.forEach(function (el) { io.observe(el); });
      // safety net: never leave anything hidden
      setTimeout(function () { targets.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in'); }); }, 2500);
    }
  }

  // Keep the sticky "On this page" bar right under the header
  function setHeaderH() { document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px'); }
  setHeaderH(); window.addEventListener('resize', setHeaderH);

  // Project page: highlight the section you're reading in the "On this page" bar
  var subnav = document.getElementById('subnav-links');
  if (subnav) {
    var tocLinks = [].slice.call(subnav.querySelectorAll('a'));
    var sections = tocLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var current = null;
    function setActive(i) {
      if (i === current) return;
      current = i;
      tocLinks.forEach(function (a, k) { a.classList.toggle('active', k === i); });
      var a = tocLinks[i];
      if (a) subnav.scrollTo({ left: a.offsetLeft - subnav.clientWidth / 2 + a.offsetWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    var ticking = false;
    function update() {
      ticking = false;
      var line = subnav.getBoundingClientRect().bottom + window.innerHeight * 0.22;
      var idx = 0;
      sections.forEach(function (s, k) { if (s && s.getBoundingClientRect().top <= line) idx = k; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) idx = sections.length - 1;
      setActive(idx);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    function edge() { subnav.classList.toggle('at-end', subnav.scrollLeft + subnav.clientWidth >= subnav.scrollWidth - 4); }
    subnav.addEventListener('scroll', edge, { passive: true }); window.addEventListener('resize', edge); edge();
  }

  // 3D model gallery (Flora 3D Plant Models page)
  var mv = document.getElementById('mv');
  if (mv) {
    var picks = [].slice.call(document.querySelectorAll('.mv-pick'));
    var bar = document.getElementById('mv-bar');
    var nameEl = document.getElementById('mv-name'), sciEl = document.getElementById('mv-sci'), owsEl = document.getElementById('mv-ows');
    mv.addEventListener('progress', function (e) {
      var p = e.detail.totalProgress || 0;
      bar.style.opacity = p >= 1 ? '0' : '1';
      bar.style.width = (p * 100) + '%';
    });
    picks.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.getAttribute('aria-pressed') === 'true') return;
        picks.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        bar.style.width = '0'; bar.style.opacity = '1';
        mv.setAttribute('src', btn.dataset.src);
        mv.setAttribute('alt', '3D model of ' + btn.dataset.name + ' (' + btn.dataset.sci + ')');
        nameEl.textContent = btn.dataset.name;
        sciEl.textContent = btn.dataset.sci;
        owsEl.hidden = btn.dataset.ows !== '1';
      });
    });
  }

  // Count-up for the highlight numbers
  var counters = document.querySelectorAll('.proof-item b, .award-rank b, .proj-stats b');
  function countUp(el) {
    var node = el.firstChild;
    if (!node || node.nodeType !== 3) return;
    var target = parseInt(node.nodeValue, 10);
    if (isNaN(target) || target < 3 || reduceMotion || node.nodeValue.indexOf('.') !== -1) return;
    var start = null, dur = 900;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      node.nodeValue = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    }
    node.nodeValue = '0';
    requestAnimationFrame(step);
  }
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  // Project filters + search (Work page)
  var grid = document.getElementById('pgrid');
  if (grid) {
    var filters = document.querySelectorAll('.filter');
    var cards = grid.querySelectorAll('.pcard');
    var search = document.getElementById('project-search');
    var empty = document.getElementById('empty-note');
    var countEl = document.getElementById('result-count');
    var cat = 'all';
    function apply() {
      var q = (search && search.value || '').trim().toLowerCase(), shown = 0;
      cards.forEach(function (c) {
        var okCat = cat === 'all' || c.dataset.cat.split(' ').indexOf(cat) !== -1;
        var okQ = !q || c.dataset.search.indexOf(q) !== -1;
        var show = okCat && okQ;
        var was = !c.hidden;
        c.hidden = !show;
        c.classList.remove('reveal');
        if (show) {
          shown++;
          if (!was && !reduceMotion) { c.classList.remove('pop'); void c.offsetWidth; c.style.animationDelay = Math.min(shown - 1, 5) * 0.05 + 's'; c.classList.add('pop'); }
        }
      });
      grid.classList.toggle('filtered', cat !== 'all' || !!q);
      if (empty) {
        empty.hidden = shown > 0;
        if (!shown) {
          var t = document.getElementById('empty-title'), x = document.getElementById('empty-text');
          var activeBtn = document.querySelector('.filter[aria-pressed="true"]');
          if (q) { t.textContent = 'No projects match "' + q + '"'; x.textContent = 'Try another word or clear the search.'; }
          else { t.textContent = 'No ' + (activeBtn ? activeBtn.dataset.label : 'projects') + ' yet'; x.textContent = 'Projects in this category are coming soon.'; }
        }
      }
      if (countEl) countEl.textContent = 'Showing ' + shown + ' project' + (shown === 1 ? '' : 's');
    }
    filters.forEach(function (f) {
      f.addEventListener('click', function () {
        cat = f.dataset.filter;
        filters.forEach(function (x) { x.setAttribute('aria-pressed', x === f ? 'true' : 'false'); });
        cards.forEach(function (c) { c.hidden = true; });
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
  }

  // Parts tabs (project pages)
  document.querySelectorAll('.parts-tabs').forEach(function (box) {
    var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
        }
      });
    });
    var h = location.hash.slice(1);
    tabs.forEach(function (t) {
      if (t.getAttribute('aria-controls') === h) {
        select(t);
        var sec = box.closest('.proj-section');
        if (sec) setTimeout(function () { sec.scrollIntoView(); }, 50);
      }
    });
  });

  // Lightbox: certificates (Credentials page) and screenshots (project pages)
  var lb = document.getElementById('lightbox');
  var openLightbox = null;
  if (lb) {
    var lbImg = document.getElementById('lb-img');
    var lbTitle = document.getElementById('lb-title');
    var lbPrev = document.getElementById('lb-prev'), lbNext = document.getElementById('lb-next');
    var set = [], pos = 0, owner = null;
    // Scrolling phone screens: a phone-shaped frame the long screen scrolls inside, with the app's tab bar pinned at the bottom
    var lbPhone = document.getElementById('lb-phone'), lbScroller = document.getElementById('lb-scroller');
    var lbLong = document.getElementById('lb-long'), lbBar = document.getElementById('lb-bar'), lbCue = document.getElementById('lb-cue');
    function placeCue() { if (lbCue && lbBar) lbCue.style.bottom = (lbBar.hidden ? 14 : lbBar.offsetHeight + 12) + 'px'; }
    function show(btn) {
      var scroll = lbPhone ? btn.dataset.scroll : null;
      lb.classList.toggle('scrolling', !!scroll);
      lb.classList.toggle('tall', !scroll && !!btn.closest('.screens.phone'));
      if (lbPhone) lbPhone.hidden = !scroll;
      lbImg.hidden = !!scroll;
      if (scroll) {
        var wh = scroll.split('/');
        lbLong.removeAttribute('src');
        lbLong.style.aspectRatio = scroll;
        lbLong.src = btn.dataset.zoom; lbLong.alt = btn.dataset.alt || '';
        var fits = parseFloat(wh[1]) / parseFloat(wh[0]) <= 812 / 375 * 1.04;
        lbPhone.classList.toggle('fits', fits);
        lbPhone.style.aspectRatio = fits ? scroll : '';   // a screen that fits gets a frame of its own shape; long screens scroll in a 375 x 812 frame
        lbPhone.classList.remove('scrolled');
        lbPhone.classList.toggle('has-bar', !!btn.dataset.tabbar);
        lbBar.hidden = !btn.dataset.tabbar;
        if (btn.dataset.tabbar) lbBar.src = btn.dataset.tabbar;
        lbScroller.scrollTop = 0;
        requestAnimationFrame(placeCue);
      }
      var thumb = btn.querySelector('img');   // phone screens keep their own shape (app screenshots and Figma exports differ)
      lbImg.style.aspectRatio = (!scroll && btn.closest('.screens.phone') && thumb && thumb.naturalWidth) ? thumb.naturalWidth + ' / ' + thumb.naturalHeight : '';
      if (!scroll) {
        lbImg.src = btn.dataset.zoom || btn.dataset.cert;
        lbImg.alt = btn.dataset.alt || ('Certificate: ' + btn.dataset.title);
      }
      lbTitle.textContent = (set.length > 1 ? (pos + 1) + ' of ' + set.length + ' · ' : '') + btn.dataset.title.replace('&amp;', '&');
      if (owner) owner.dispatchEvent(new CustomEvent('lb-pos', { detail: pos }));
    }
    // tall pictures (portrait certificates) don't get the "turn your phone sideways" hint
    lbImg.addEventListener('load', function () { lb.classList.toggle('is-portrait', lbImg.naturalHeight > lbImg.naturalWidth); });
    function step(d) {
      if (set.length < 2) return;
      pos = (pos + d + set.length) % set.length;
      show(set[pos]);
    }
    openLightbox = function (list, i, group) {
      set = list; pos = i; owner = group || null;
      lbPrev.hidden = lbNext.hidden = set.length < 2;
      show(set[pos]);
      if (typeof lb.showModal === 'function') lb.showModal();
      if (lb.classList.contains('scrolling')) { lbScroller.focus({ preventScroll: true }); placeCue(); }   // wheel, arrow keys, and Page Down scroll the screen
    };
    document.querySelectorAll('[data-cert], .screens [data-zoom]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.dataset.zoom && btn.closest('[data-gallery]');
        var list = group ? [].slice.call(group.querySelectorAll('[data-zoom]')) : [btn];
        openLightbox(list, list.indexOf(btn), group);
      });
    });
    lbPrev.addEventListener('click', function () { step(-1); });
    lbNext.addEventListener('click', function () { step(1); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
    // swipe left/right on touch screens
    var sx = null;
    var sy = null;
    lbImg.addEventListener('touchstart', function (e) {
      if (e.touches.length > 1) { sx = sy = null; return; }   // let pinch-zoom through
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    lbImg.addEventListener('touchmove', function (e) {
      if (sy === null || e.touches.length > 1) return;
      var dy = e.touches[0].clientY - sy, dx = e.touches[0].clientX - sx;
      if (dy > 0 && dy > Math.abs(dx)) { lbImg.style.transform = 'translateY(' + dy * 0.6 + 'px)'; lbImg.style.opacity = String(Math.max(0.35, 1 - dy / 400)); }
    }, { passive: true });
    lbImg.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = sy = null;
      lbImg.style.transform = ''; lbImg.style.opacity = '';
      if (dy > 90 && dy > Math.abs(dx)) lb.close();
      else if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    }, { passive: true });
    if (lbPhone) {
      lbScroller.addEventListener('scroll', function () { if (lbScroller.scrollTop > 24) lbPhone.classList.add('scrolled'); }, { passive: true });
      lbBar.addEventListener('load', placeCue);
      window.addEventListener('resize', placeCue);
      // touch: swipe up and down scrolls the screen (native); swipe left or right changes screens; swipe down at the very top closes
      var px = null, py = null, pTop = 0;
      lbScroller.addEventListener('touchstart', function (e) {
        if (e.touches.length > 1) { px = py = null; return; }
        px = e.touches[0].clientX; py = e.touches[0].clientY; pTop = lbScroller.scrollTop;
      }, { passive: true });
      lbScroller.addEventListener('touchend', function (e) {
        if (px === null) return;
        var dx = e.changedTouches[0].clientX - px, dy = e.changedTouches[0].clientY - py; px = py = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
        else if (pTop <= 0 && lbScroller.scrollTop <= 0 && dy > 110 && dy > Math.abs(dx) * 1.4) lb.close();
      }, { passive: true });
    }
    document.getElementById('lb-close').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    // Full screen on phones: hides the browser bars, and turns a wide picture sideways where the phone allows it
    var lbFull = document.getElementById('lb-full'), lbBox = lb.querySelector('.lb-inner');
    var reqFull = lbBox && (lbBox.requestFullscreen || lbBox.webkitRequestFullscreen);
    var fullEl = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
    var exitFull = function () {
      if (fullEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      try { screen.orientation.unlock(); } catch (err) {}
    };
    if (lbFull && reqFull && (document.fullscreenEnabled || document.webkitFullscreenEnabled) && window.matchMedia('(pointer: coarse)').matches) {
      lbFull.hidden = false;
      lbFull.addEventListener('click', function () {
        if (fullEl()) { exitFull(); return; }
        var wide = !lb.classList.contains('scrolling') && lbImg.naturalWidth > lbImg.naturalHeight;
        var p = reqFull.call(lbBox, { navigationUI: 'hide' });
        if (p && p.then) p.then(function () {
          if (wide && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
        }).catch(function () {});
      });
      var onFull = function () {
        var on = !!fullEl();
        lb.classList.toggle('is-full', on);
        lbFull.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
        if (!on) { try { screen.orientation.unlock(); } catch (err) {} }
      };
      document.addEventListener('fullscreenchange', onFull);
      document.addEventListener('webkitfullscreenchange', onFull);
      lb.addEventListener('close', exitFull);
    }
  }

  // Desktop screenshots: thumbnails switch the large view; the large view opens the lightbox
  document.querySelectorAll('[data-deck]').forEach(function (deck) {
    var thumbs = [].slice.call(deck.querySelectorAll('.deck-thumb'));
    var img = deck.querySelector('.deck-img');
    var cap = deck.querySelector('.deck-stage figcaption');
    var num = cap.querySelector('.num'), title = cap.querySelector('b'), text = cap.querySelector('span:last-child');
    var cur = 0;
    function select(i) {
      if (i === cur) return;
      cur = i;
      var b = thumbs[i];
      thumbs.forEach(function (t, k) { t.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      img.src = b.dataset.zoom; img.alt = b.dataset.alt;
      num.textContent = (i < 9 ? '0' : '') + (i + 1);
      title.textContent = b.dataset.title.replace('&amp;', '&');
      text.textContent = b.dataset.cap;
      if (!reduceMotion) { img.classList.remove('swap'); void img.offsetWidth; img.classList.add('swap'); }
    }
    thumbs.forEach(function (t, i) { t.addEventListener('click', function () { if (phone.matches && openLightbox) openLightbox(thumbs, i, deck); else select(i); }); });
    deck.querySelector('.deck-main').addEventListener('click', function () { if (openLightbox) openLightbox(thumbs, cur, deck); });
    deck.addEventListener('lb-pos', function (e) { select(e.detail); });
  });

  // Carousels follow the full-screen viewer, so closing it lands on the screen you were looking at
  document.querySelectorAll('[data-gallery], [data-deck]').forEach(function (g) {
    var scroller = g.matches('[data-deck]') ? g.querySelector('.deck-thumbs') : g;
    g.addEventListener('lb-pos', function (e) {
      if (!phone.matches) return;
      var item = scroller.querySelectorAll('[data-zoom]')[e.detail];
      if (!item) return;
      var target = item.closest('.screen') || item;
      var pad = parseFloat(getComputedStyle(scroller).paddingLeft) || 0;
      scroller.scrollTo({ left: scroller.scrollLeft + target.getBoundingClientRect().left - scroller.getBoundingClientRect().left - pad, behavior: 'auto' });
    });
  });

  // Phone tab bar: tapping the tab you're on scrolls back to the top; hide it while the keyboard is open
  var tabbar = document.querySelector('.tabbar');
  if (tabbar) {
    tabbar.addEventListener('click', function (e) {
      var a = e.target.closest('a[aria-current="page"]');
      if (!a) return;
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    document.addEventListener('focusin', function (e) { if (e.target.matches('input, textarea')) document.body.classList.add('kb-open'); });
    document.addEventListener('focusout', function (e) { if (e.target.matches('input, textarea')) document.body.classList.remove('kb-open'); });
  }

  // Share (project pages): the phone's own share sheet
  var shareBtn = document.querySelector('.share-btn');
  if (shareBtn && navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    shareBtn.hidden = false;
    shareBtn.addEventListener('click', function () {
      navigator.share({ title: shareBtn.dataset.shareTitle, text: shareBtn.dataset.shareText, url: location.href.split('#')[0] }).catch(function () {});
    });
  }

  // Copy email (Contact page)
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    var label = b.textContent;
    b.addEventListener('click', function () {
      var el = document.getElementById(b.dataset.copy);
      var text = el.textContent.trim();
      function selectIt() {
        var r = document.createRange(); r.selectNodeContents(el);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        b.textContent = 'Selected';
      }
      function done() { b.textContent = 'Copied'; setTimeout(function () { b.textContent = label; }, 1600); }
      try { navigator.clipboard.writeText(text).then(done, selectIt); } catch (e) { selectIt(); }
    });
  });
})();
