/* ЛИЯНИ – Погребална агенция · main.js (vanilla, deferred) */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var hasIO = 'IntersectionObserver' in window;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  var toArray = function (list) { return Array.prototype.slice.call(list); };

  /* ---------- Intro loader: logo and bar while the first page loads ---------- */
  // The inline script in <head> adds .is-loading only when entering the site.
  var introQueue = root.classList.contains('is-loading') ? [] : null;
  function afterIntro(fn) { if (introQueue) introQueue.push(fn); else fn(); }
  (function () {
    if (!introQueue) return;
    var bar = document.querySelector('.preloader-bar span');
    var barDone = !bar, loaded = false, finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      root.classList.add('is-loaded');            // fade out right as the bar reaches the end
      var queue = introQueue;
      introQueue = null;
      queue.forEach(function (fn) { fn(); });
      setTimeout(function () { root.classList.remove('is-loading', 'is-loaded'); }, 450);
    }
    function check() { if (barDone && loaded) finish(); }
    if (bar) {
      bar.addEventListener('animationend', function () { barDone = true; check(); });
      setTimeout(function () { barDone = true; check(); }, 1200);   // in case animationend is missed
    }
    if (document.readyState === 'complete') loaded = true;
    else window.addEventListener('load', function () { loaded = true; check(); });
    check();
    setTimeout(finish, 4000);
  })();

  /* ---------- "Услуги" dropdown: hover, click and keyboard ---------- */
  toArray(document.querySelectorAll('[data-dropdown]')).forEach(function (item) {
    var btn = item.querySelector('[data-dropdown-toggle]');
    var menu = item.querySelector('[data-dropdown-menu]');
    if (!btn || !menu) return;
    var links = toArray(menu.querySelectorAll('a'));
    var closeTimer = null;
    var openedByHover = false;

    function isOpen() { return item.classList.contains('is-open'); }
    function open(focus) {
      clearTimeout(closeTimer);
      item.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      if (focus === 'first' && links[0]) links[0].focus();
      if (focus === 'last' && links.length) links[links.length - 1].focus();
    }
    function close(returnFocus) {
      clearTimeout(closeTimer);
      openedByHover = false;
      item.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      if (returnFocus) btn.focus();
    }

    btn.addEventListener('click', function () {
      // A click right after hover-open pins the menu open instead of closing it.
      if (openedByHover) { openedByHover = false; return; }
      if (isOpen()) close(); else open();
    });

    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); open('first'); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); open('last'); }
    });

    menu.addEventListener('keydown', function (e) {
      var i = links.indexOf(document.activeElement);
      var next = null;
      if (e.key === 'ArrowDown') next = links[(i + 1) % links.length];
      else if (e.key === 'ArrowUp') next = links[(i - 1 + links.length) % links.length];
      else if (e.key === 'Home') next = links[0];
      else if (e.key === 'End') next = links[links.length - 1];
      if (next) { e.preventDefault(); next.focus(); }
    });

    item.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { e.preventDefault(); close(true); }
    });

    item.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !item.contains(e.relatedTarget)) close();
    });

    item.addEventListener('mouseenter', function () {
      if (!canHover.matches) return;
      clearTimeout(closeTimer);
      if (!isOpen()) { openedByHover = true; open(); }
    });
    item.addEventListener('mouseleave', function () {
      if (!canHover.matches) return;
      closeTimer = setTimeout(function () { close(); }, 220);
    });

    document.addEventListener('click', function (e) {
      if (isOpen() && !item.contains(e.target)) close();
    });
  });

  /* ---------- Mobile full-screen menu ---------- */
  var menuEl = document.getElementById('mobile-menu');
  var menuOpenBtn = document.querySelector('[data-menu-open]');
  if (menuEl && menuOpenBtn) {
    var menuCloseBtn = menuEl.querySelector('[data-menu-close]');
    var lastFocus = null;

    var focusables = function () {
      return toArray(menuEl.querySelectorAll('a[href], button:not([disabled])'));
    };
    var openMenu = function () {
      lastFocus = document.activeElement;
      menuEl.classList.add('is-open');
      menuEl.setAttribute('aria-hidden', 'false');
      menuOpenBtn.setAttribute('aria-expanded', 'true');
      root.classList.add('menu-open');
      setTimeout(function () { (menuCloseBtn || focusables()[0]).focus(); }, 60);
    };
    var closeMenu = function (restoreFocus) {
      if (!menuEl.classList.contains('is-open')) return;
      menuEl.classList.remove('is-open');
      menuEl.setAttribute('aria-hidden', 'true');
      menuOpenBtn.setAttribute('aria-expanded', 'false');
      root.classList.remove('menu-open');
      if (restoreFocus !== false) (lastFocus || menuOpenBtn).focus();
    };

    menuOpenBtn.addEventListener('click', openMenu);
    if (menuCloseBtn) menuCloseBtn.addEventListener('click', function () { closeMenu(); });

    menuEl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
      if (e.key !== 'Tab') return;
      var items = focusables();
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    toArray(menuEl.querySelectorAll('a[href]')).forEach(function (a) {
      a.addEventListener('click', function () { closeMenu(false); });
    });

    window.matchMedia('(min-width: 981px)').addEventListener('change', function (mq) {
      if (mq.matches) closeMenu(false);
    });
  }

  /* ---------- Links to a section (e.g. traurni-stoki.html#urni) ----------
     Land on the section again once the page and the intro loader are done,
     unless the visitor has already started scrolling. */
  if (location.hash.length > 1) {
    var hashTarget = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (hashTarget) {
      var userScrolled = false;
      ['wheel', 'touchmove', 'keydown'].forEach(function (ev) {
        window.addEventListener(ev, function () { userScrolled = true; }, { once: true, passive: true });
      });
      var land = function () { if (!userScrolled) hashTarget.scrollIntoView({ block: 'start' }); };
      if (document.readyState === 'complete') afterIntro(land);
      else window.addEventListener('load', function () { afterIntro(land); });
    }
  }

  /* ---------- Reviews: "Прочети повече" only where the text is cut off ---------- */
  toArray(document.querySelectorAll('.review')).forEach(function (card) {
    var text = card.querySelector('.review-text p');
    var btn = card.querySelector('.review-more');
    if (!text || !btn) return;
    function check() {
      if (!card.classList.contains('is-open')) btn.hidden = text.scrollHeight <= text.clientHeight + 2;
    }
    check();
    window.addEventListener('resize', check);
    window.addEventListener('load', check);
    btn.addEventListener('click', function () {
      var open = card.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Скрий' : 'Прочети повече';
    });
  });

  /* ---------- Floating call button ----------
     Always on screen (desktop). Phones and tablets get the call bar instead (CSS only). */
  var fab = document.querySelector('[data-float-call]');
  if (fab) fab.classList.add('is-visible');

  /* ---------- Fade-up on scroll ---------- */
  var reveals = toArray(document.querySelectorAll('.reveal'));
  if (hasIO && !reduceMotion.matches) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          ro.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    afterIntro(function () { reveals.forEach(function (el) { ro.observe(el); }); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Tabs (documents) ---------- */
  toArray(document.querySelectorAll('[data-tabs]')).forEach(function (wrap) {
    var tabs = toArray(wrap.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  /* ---------- FAQ accordion ---------- */
  toArray(document.querySelectorAll('[data-accordion] .faq-btn')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var willOpen = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      item.classList.toggle('is-open', willOpen);
    });
  });

  /* ---------- Photo viewer: click a photo to see it larger ---------- */
  (function () {
    var links = toArray(document.querySelectorAll('[data-lightbox]'));
    // Without <dialog> support the links simply open the large image.
    if (!links.length || typeof HTMLDialogElement !== 'function') return;
    var svg = function (name) { return '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>'; };
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Снимка');
    dlg.innerHTML =
      '<p class="lightbox-count" aria-live="polite"></p>' +
      '<figure class="lightbox-figure"><img class="lightbox-img" alt=""><figcaption class="lightbox-caption"></figcaption></figure>' +
      '<button class="lightbox-btn lightbox-prev" type="button" aria-label="Предишна снимка">' + svg('arrow') + '</button>' +
      '<button class="lightbox-btn lightbox-next" type="button" aria-label="Следваща снимка">' + svg('arrow') + '</button>' +
      '<button class="lightbox-btn lightbox-close" type="button" aria-label="Затворете">' + svg('close') + '</button>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector('.lightbox-img');
    var cap = dlg.querySelector('.lightbox-caption');
    var count = dlg.querySelector('.lightbox-count');
    var prev = dlg.querySelector('.lightbox-prev');
    var next = dlg.querySelector('.lightbox-next');
    var group = [], index = 0, opener = null, touchX = null;

    function show(i) {
      index = (i + group.length) % group.length;
      var a = group[index];
      var thumb = a.querySelector('img');
      img.src = a.getAttribute('href');
      img.alt = thumb ? thumb.alt : '';
      cap.textContent = a.getAttribute('data-caption') || '';
      count.textContent = group.length > 1 ? (index + 1) + ' / ' + group.length : '';
      prev.hidden = next.hidden = group.length < 2;
    }
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var name = a.getAttribute('data-lightbox');
        group = links.filter(function (l) { return l.getAttribute('data-lightbox') === name; });
        opener = a;
        show(group.indexOf(a));
        dlg.showModal();
        root.classList.add('lightbox-open');
        dlg.querySelector('.lightbox-close').focus();
      });
    });
    prev.addEventListener('click', function () { show(index - 1); });
    next.addEventListener('click', function () { show(index + 1); });
    dlg.querySelector('.lightbox-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.classList.contains('lightbox-figure')) dlg.close();
    });
    dlg.addEventListener('keydown', function (e) {
      if (group.length < 2) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    });
    dlg.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (touchX === null || group.length < 2) return;
      var dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 50) show(dx > 0 ? index - 1 : index + 1);
    });
    dlg.addEventListener('close', function () {
      root.classList.remove('lightbox-open');
      img.removeAttribute('src');
      if (opener) opener.focus();
    });
  })();
})();
