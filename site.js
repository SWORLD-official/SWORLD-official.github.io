/* SWORLD (스월드) — 공통 스크립트
   사이드바 드로어 · 클릭형 아코디언 · 히어로 화보 캐러셀 · 공지·Q&A(필터/모달/검색) */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     사이드바 드로어 (모바일 < 960px)
     ------------------------------------------------------------------ */
  var sidebar = document.getElementById('site-sidebar');
  var scrim = document.getElementById('sidebar-scrim');
  var menuToggle = document.getElementById('menu-toggle');
  var sidebarClose = document.getElementById('sidebar-close');
  var mqMobile = window.matchMedia('(max-width: 959px)');

  function openDrawer() {
    if (!sidebar) return;
    sidebar.classList.add('is-open');
    if (scrim) scrim.classList.add('is-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('drawer-locked');
    if (sidebarClose) sidebarClose.focus({ preventScroll: true });
  }

  function closeDrawer(restoreFocus) {
    if (!sidebar) return;
    sidebar.classList.remove('is-open');
    if (scrim) scrim.classList.remove('is-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('drawer-locked');
    if (restoreFocus && menuToggle) menuToggle.focus({ preventScroll: true });
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      if (sidebar.classList.contains('is-open')) closeDrawer(true);
      else openDrawer();
    });
  }
  if (sidebarClose) {
    sidebarClose.addEventListener('click', function () { closeDrawer(true); });
  }
  if (scrim) {
    scrim.addEventListener('click', function () { closeDrawer(true); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sidebar && sidebar.classList.contains('is-open')) closeDrawer(true);
  });
  if (sidebar) {
    sidebar.addEventListener('click', function (e) {
      var link = e.target && e.target.closest ? e.target.closest('a') : null;
      if (link && mqMobile.matches) closeDrawer(false);
    });
  }
  var onMqChange = function () { if (!mqMobile.matches) closeDrawer(false); };
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', onMqChange);
  else if (mqMobile.addListener) mqMobile.addListener(onMqChange);

  /* ------------------------------------------------------------------
     사이드바 클릭형 아코디언 (하위 메뉴)
     ------------------------------------------------------------------ */
  var sideToggles = document.querySelectorAll('.side-toggle');
  Array.prototype.forEach.call(sideToggles, function (btn) {
    btn.addEventListener('click', function () {
      var group = btn.closest('.side-group');
      if (!group) return;
      var open = group.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ------------------------------------------------------------------
     히어로 화보 캐러셀 (index.html)
     ------------------------------------------------------------------ */
  var carousel = document.getElementById('hero-carousel');
  if (carousel) {
    var track = carousel.querySelector('.carousel-track');
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.carousel-slide'));
    var prevBtn = carousel.querySelector('.carousel-prev');
    var nextBtn = carousel.querySelector('.carousel-next');
    var dotsWrap = carousel.querySelector('.carousel-dots');
    var index = 0;
    var timer = null;
    var DELAY = 5500;
    var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var dots = [];

    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', (i + 1) + '번째 화보 보기');
      if (i === 0) dot.setAttribute('aria-current', 'true');
      dot.addEventListener('click', function () { go(i, true); });
      if (dotsWrap) dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function render() {
      if (track) track.style.transform = 'translateX(-' + (index * 100) + '%)';
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === index);
        if (i === index) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
      slides.forEach(function (s, i) {
        s.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      });
    }

    function go(i, user) {
      if (!slides.length) return;
      index = (i + slides.length) % slides.length;
      render();
      if (user) restart();
    }

    function next(user) { go(index + 1, user); }
    function prev(user) { go(index - 1, user); }

    function stop() {
      if (timer) { window.clearInterval(timer); timer = null; }
    }
    function start() {
      if (reduceMotion || slides.length < 2) return;
      /* 포인터가 캐러셀 위에 머무는 동안에는 자동 넘김을 재개하지 않는다 */
      if (carousel.matches && carousel.matches(':hover')) return;
      stop();
      timer = window.setInterval(function () { next(false); }, DELAY);
    }
    function restart() { stop(); start(); }

    if (prevBtn) prevBtn.addEventListener('click', function () { prev(true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { next(true); });
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });

    /* 터치 스와이프 */
    var startX = null;
    var startY = null;
    carousel.addEventListener('touchstart', function (e) {
      var t = e.changedTouches[0];
      startX = t.clientX;
      startY = t.clientY;
      stop();
    }, { passive: true });
    carousel.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var t = e.changedTouches[0];
      var dx = t.clientX - startX;
      var dy = t.clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) next(true); else prev(true);
      } else {
        start();
      }
      startX = null;
      startY = null;
    }, { passive: true });

    render();
    start();
  }

  /* ------------------------------------------------------------------
     공지·Q&A — 상단 필터 (전체 / 공지사항 / Q&A)
     ------------------------------------------------------------------ */
  var newsBtns = document.querySelectorAll('[data-news-filter]');
  var noticesSection = document.getElementById('notices');
  var faqSection = document.getElementById('faq');

  function applyNewsFilter(f) {
    Array.prototype.forEach.call(newsBtns, function (b) {
      var on = b.getAttribute('data-news-filter') === f;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (noticesSection) noticesSection.classList.toggle('is-filtered-out', f === 'faq');
    if (faqSection) faqSection.classList.toggle('is-filtered-out', f === 'notices');
  }
  Array.prototype.forEach.call(newsBtns, function (b) {
    b.addEventListener('click', function () {
      applyNewsFilter(b.getAttribute('data-news-filter'));
    });
  });

  /* ------------------------------------------------------------------
     공지사항 상세 모달
     ------------------------------------------------------------------ */
  var noticeModal = document.getElementById('notice-modal');
  var noticeTitle = document.getElementById('notice-modal-title');
  var noticeBody = document.getElementById('notice-modal-body');
  var noticeTag = document.getElementById('notice-modal-tag');
  var noticeDate = document.getElementById('notice-modal-date');
  var lastNoticeTrigger = null;

  function openNotice(id, trigger) {
    if (!noticeModal) return false;
    var src = document.getElementById(id);
    if (!src || src.className.indexOf('notice-source') === -1) return false;
    lastNoticeTrigger = trigger || null;
    noticeTitle.textContent = src.getAttribute('data-title') || '';
    noticeDate.textContent = src.getAttribute('data-date') || '';
    noticeTag.textContent = src.getAttribute('data-tag') || '공지';
    noticeTag.className = 'notice-tag ' + (src.getAttribute('data-tag-class') || '');
    noticeBody.innerHTML = src.innerHTML;
    noticeModal.classList.add('is-open');
    document.documentElement.classList.add('modal-locked');
    var closeBtn = noticeModal.querySelector('.notice-modal-close');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
    return true;
  }

  function closeNotice() {
    if (!noticeModal) return;
    noticeModal.classList.remove('is-open');
    document.documentElement.classList.remove('modal-locked');
    if (location.hash && location.hash.indexOf('#notice-') === 0) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
    if (lastNoticeTrigger && typeof lastNoticeTrigger.focus === 'function') {
      lastNoticeTrigger.focus({ preventScroll: true });
    }
    lastNoticeTrigger = null;
  }

  if (noticeModal) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-notice]'), function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        openNotice(el.getAttribute('data-notice'), el);
      });
    });
    Array.prototype.forEach.call(noticeModal.querySelectorAll('[data-close-modal]'), function (el) {
      el.addEventListener('click', closeNotice);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && noticeModal.classList.contains('is-open')) closeNotice();
    });

    /* 다른 페이지에서 news.html#notice-... 로 들어온 경우 바로 열기 */
    if (location.hash && location.hash.indexOf('#notice-') === 0) {
      openNotice(location.hash.slice(1), null);
    }
    window.addEventListener('hashchange', function () {
      if (location.hash && location.hash.indexOf('#notice-') === 0) {
        openNotice(location.hash.slice(1), null);
      }
    });
  }

  /* ------------------------------------------------------------------
     Q&A 아코디언 + 실시간 키워드 검색
     ------------------------------------------------------------------ */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('#faq-list .faq-item'));
  var faqInput = document.getElementById('faq-search-input');
  var faqEmpty = document.getElementById('faq-empty');
  var faqCount = document.getElementById('faq-search-count');

  function setFaqOpen(item, open) {
    item.classList.toggle('is-open', open);
    var btn = item.querySelector('.faq-toggle');
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  faqItems.forEach(function (item) {
    var btn = item.querySelector('.faq-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      setFaqOpen(item, !item.classList.contains('is-open'));
    });
  });

  if (faqInput && faqItems.length) {
    var applyFaqSearch = function () {
      var q = faqInput.value.trim().toLowerCase();
      var tokens = q.split(/\s+/).filter(Boolean);
      var shown = 0;
      faqItems.forEach(function (item) {
        if (!tokens.length) {
          item.hidden = false;
          shown++;
          return;
        }
        var qEl = item.querySelector('.faq-q-text');
        var aEl = item.querySelector('.faq-a-body');
        var text = ((qEl ? qEl.textContent : '') + ' ' + (aEl ? aEl.textContent : '')).toLowerCase();
        var ok = tokens.every(function (t) { return text.indexOf(t) !== -1; });
        item.hidden = !ok;
        if (ok) shown++;
      });
      faqItems.forEach(function (item) {
        if (tokens.length) {
          if (!item.hidden) setFaqOpen(item, true);
        } else {
          setFaqOpen(item, false);
        }
      });
      if (faqEmpty) faqEmpty.hidden = !(tokens.length && shown === 0);
      if (faqCount) faqCount.textContent = tokens.length ? (shown + '개 질문') : '';
    };
    faqInput.addEventListener('input', applyFaqSearch);
    faqInput.addEventListener('search', applyFaqSearch);
  }
})();
