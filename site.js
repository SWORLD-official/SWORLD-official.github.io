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
     공지·Q&A — 상단 필터 (전체 / 공지사항 / Q&A / 소통 게시판)
     ------------------------------------------------------------------ */
  var newsBtns = document.querySelectorAll('[data-news-filter]');
  var noticesSection = document.getElementById('notices');
  var faqSection = document.getElementById('faq');
  var boardSectionEl = document.getElementById('board');

  function applyNewsFilter(f) {
    Array.prototype.forEach.call(newsBtns, function (b) {
      var on = b.getAttribute('data-news-filter') === f;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (noticesSection) noticesSection.classList.toggle('is-filtered-out', f === 'faq' || f === 'board');
    if (faqSection) faqSection.classList.toggle('is-filtered-out', f === 'notices' || f === 'board');
    if (boardSectionEl) boardSectionEl.classList.toggle('is-filtered-out', f === 'notices' || f === 'faq');
  }
  Array.prototype.forEach.call(newsBtns, function (b) {
    b.addEventListener('click', function () {
      applyNewsFilter(b.getAttribute('data-news-filter'));
    });
  });
  if (location.hash === '#board' && boardSectionEl) applyNewsFilter('board');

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

  /* ------------------------------------------------------------------
     소통 게시판 — Google 시트 + Apps Script 웹앱 (news.html)
     회원가입 없이 닉네임·비밀번호(삭제용)·제목·내용으로 글/댓글 작성
     비밀번호는 서버(Apps Script)에서만 확인하고 목록 응답에 포함되지 않는다.
     ------------------------------------------------------------------ */
  if (boardSectionEl) {
    var BOARD_API_URL = 'https://script.google.com/macros/s/AKfycbypvM8juLgQo-09NPne-iakMJuUrIksB7HNDbgRaaVxw-L6jRJRiYyr-BgVQfLLqC5w7g/exec';
    var boardList = document.getElementById('board-list');
    var boardForm = document.getElementById('board-form');
    var boardWriteToggle = document.getElementById('board-write-toggle');
    var boardCancel = document.getElementById('board-cancel');
    var boardFormError = document.getElementById('board-form-error');
    var boardSubmit = document.getElementById('board-submit');
    var boardPosts = [];
    var boardOpen = {};

    function boardEsc(v) {
      return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function boardDate(iso) {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      function p(n) { return n < 10 ? '0' + n : '' + n; }
      return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    }

    function boardApiGet() {
      return fetch(BOARD_API_URL + '?action=list&t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.json(); });
    }

    function boardApiPost(payload) {
      return fetch(BOARD_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.json(); });
    }

    function boardCommentHtml(c) {
      return '' +
        '<li class="board-comment" data-comment-id="' + boardEsc(c.id) + '">' +
          '<div class="board-comment-head">' +
            '<span class="board-nick">' + boardEsc(c.nickname) + '</span>' +
            '<time class="board-date" datetime="' + boardEsc(c.createdAt) + '">' + boardDate(c.createdAt) + '</time>' +
            '<button type="button" class="board-text-btn board-text-btn-sm" data-board-action="del-comment-toggle">삭제</button>' +
          '</div>' +
          '<p class="board-comment-text">' + boardEsc(c.content) + '</p>' +
          '<div class="board-confirm board-confirm-sm" data-board-panel="del-comment" hidden>' +
            '<div class="board-confirm-row">' +
              '<input type="password" class="board-input" data-board-input="del-comment-pw" maxlength="40" autocomplete="off" placeholder="비밀번호" aria-label="댓글 삭제 비밀번호" />' +
              '<button type="button" class="btn btn-sm btn-danger" data-board-action="del-comment">삭제하기</button>' +
              '<button type="button" class="btn btn-sm btn-ghost" data-board-action="cancel">취소</button>' +
            '</div>' +
            '<p class="board-msg" data-board-msg role="alert"></p>' +
          '</div>' +
        '</li>';
    }

    function boardPostHtml(p) {
      var isOpen = !!boardOpen[p.id];
      var comments = p.comments || [];
      var count = comments.length;
      return '' +
        '<article class="board-post" data-post-id="' + boardEsc(p.id) + '">' +
          '<div class="board-post-head">' +
            '<div class="board-post-who">' +
              '<span class="board-nick">' + boardEsc(p.nickname) + '</span>' +
              '<time class="board-date" datetime="' + boardEsc(p.createdAt) + '">' + boardDate(p.createdAt) + '</time>' +
            '</div>' +
            '<button type="button" class="board-text-btn" data-board-action="del-post-toggle">삭제</button>' +
          '</div>' +
          '<h3 class="board-post-title">' + boardEsc(p.title) + '</h3>' +
          '<p class="board-post-content">' + boardEsc(p.content) + '</p>' +
          '<div class="board-confirm" data-board-panel="del-post" hidden>' +
            '<label class="board-confirm-label">작성할 때 정한 비밀번호</label>' +
            '<div class="board-confirm-row">' +
              '<input type="password" class="board-input" data-board-input="del-post-pw" maxlength="40" autocomplete="off" placeholder="비밀번호" />' +
              '<button type="button" class="btn btn-sm btn-danger" data-board-action="del-post">삭제하기</button>' +
              '<button type="button" class="btn btn-sm btn-ghost" data-board-action="cancel">취소</button>' +
            '</div>' +
            '<p class="board-msg" data-board-msg role="alert"></p>' +
          '</div>' +
          '<div class="board-post-foot">' +
            '<button type="button" class="board-comment-toggle" data-board-action="toggle-comments" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
              (count ? '댓글 <b>' + count + '</b>' : '댓글 달기') +
              '<svg class="board-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="board-comments"' + (isOpen ? '' : ' hidden') + '>' +
            (count ? '<ul class="board-comment-list">' + comments.map(boardCommentHtml).join('') + '</ul>' : '<p class="board-comment-empty">아직 댓글이 없어요. 첫 댓글을 남겨 보세요.</p>') +
            '<form class="board-comment-form" novalidate>' +
              '<div class="board-comment-fields">' +
                '<input type="text" class="board-input board-comment-nick" data-board-input="c-nick" maxlength="20" placeholder="닉네임" aria-label="댓글 닉네임" autocomplete="off" />' +
                '<input type="password" class="board-input board-comment-pw" data-board-input="c-pw" maxlength="40" placeholder="비밀번호 (삭제용)" aria-label="댓글 비밀번호" autocomplete="off" />' +
              '</div>' +
              '<textarea class="board-textarea" data-board-input="c-text" rows="2" maxlength="500" placeholder="댓글을 입력해 주세요" aria-label="댓글 내용"></textarea>' +
              '<div class="board-comment-actions">' +
                '<p class="board-msg" data-board-msg role="alert"></p>' +
                '<button type="submit" class="btn btn-sm btn-primary">댓글 등록</button>' +
              '</div>' +
            '</form>' +
          '</div>' +
        '</article>';
    }

    function boardShowEmpty(html) {
      boardList.innerHTML = html;
    }

    function boardRender() {
      if (!boardPosts.length) {
        boardShowEmpty('<div class="board-empty"><strong>아직 첫 번째 글이 없어요.</strong><p>궁금한 점이나 첫 인사를 남겨 주세요.</p></div>');
        return;
      }
      boardList.innerHTML = boardPosts.map(boardPostHtml).join('');
    }

    function boardLoad() {
      if (!BOARD_API_URL) {
        boardShowEmpty('<div class="board-empty"><strong>소통 게시판을 준비하고 있어요.</strong><p>곧 열립니다. 조금만 기다려 주세요.</p></div>');
        return;
      }
      boardShowEmpty('<p class="board-empty">게시글을 불러오는 중이에요…</p>');
      boardApiGet().then(function (res) {
        if (!res || !res.ok) throw new Error((res && res.error) || 'load failed');
        boardPosts = res.posts || [];
        boardRender();
      }).catch(function () {
        boardShowEmpty('<div class="board-empty"><strong>게시판을 불러오지 못했어요.</strong><p>잠시 후 다시 시도해 주세요.</p><button type="button" class="btn btn-sm btn-ghost" data-board-action="reload">다시 불러오기</button></div>');
      });
    }

    function boardSetMsg(el, text) {
      if (!el) return;
      el.textContent = text || '';
      el.hidden = !text;
    }

    function boardFindPost(el) {
      var art = el.closest ? el.closest('.board-post') : null;
      return art ? art.getAttribute('data-post-id') : null;
    }

    function boardFindComment(el) {
      var li = el.closest ? el.closest('.board-comment') : null;
      return li ? li.getAttribute('data-comment-id') : null;
    }

    if (boardWriteToggle && boardForm) {
      boardWriteToggle.addEventListener('click', function () {
        var willOpen = boardForm.hidden;
        boardForm.hidden = !willOpen;
        boardWriteToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        boardWriteToggle.textContent = willOpen ? '글쓰기 닫기' : '글쓰기';
        if (willOpen) {
          var nick = document.getElementById('board-nickname');
          if (nick) nick.focus();
        }
      });
    }
    if (boardCancel && boardForm) {
      boardCancel.addEventListener('click', function () {
        boardForm.reset();
        boardSetMsg(boardFormError, '');
        boardForm.hidden = true;
        if (boardWriteToggle) {
          boardWriteToggle.setAttribute('aria-expanded', 'false');
          boardWriteToggle.textContent = '글쓰기';
        }
      });
    }
    if (boardForm) {
      boardForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!BOARD_API_URL) return;
        var nickname = (document.getElementById('board-nickname').value || '').trim();
        var password = document.getElementById('board-password').value || '';
        var title = (document.getElementById('board-title').value || '').trim();
        var content = (document.getElementById('board-content').value || '').trim();
        var err = '';
        if (!nickname) err = '닉네임을 입력해 주세요.';
        else if (password.length < 4) err = '비밀번호는 4자 이상으로 정해 주세요.';
        else if (!title) err = '제목을 입력해 주세요.';
        else if (!content) err = '내용을 입력해 주세요.';
        if (err) { boardSetMsg(boardFormError, err); return; }

        boardSetMsg(boardFormError, '');
        boardSubmit.disabled = true;
        boardSubmit.textContent = '등록 중…';
        boardApiPost({ action: 'createPost', nickname: nickname, password: password, title: title, content: content })
          .then(function (res) {
            if (!res || !res.ok) throw new Error((res && res.error) || '등록에 실패했습니다.');
            boardForm.reset();
            boardForm.hidden = true;
            boardWriteToggle.setAttribute('aria-expanded', 'false');
            boardWriteToggle.textContent = '글쓰기';
            return boardLoad();
          })
          .catch(function (err2) {
            boardSetMsg(boardFormError, err2.message || '등록에 실패했습니다. 잠시 후 다시 시도해 주세요.');
          })
          .then(function () {
            boardSubmit.disabled = false;
            boardSubmit.textContent = '등록하기';
          });
      });
    }

    boardList.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-board-action]') : null;
      if (!btn) return;
      var act = btn.getAttribute('data-board-action');
      var art = btn.closest('.board-post');

      if (act === 'reload') { boardLoad(); return; }
      if (act === 'toggle-comments') {
        var pid = boardFindPost(btn);
        var box = art ? art.querySelector('.board-comments') : null;
        if (!box) return;
        var open = box.hidden;
        box.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (pid) boardOpen[pid] = open;
        if (open) {
          var first = box.querySelector('.board-comment-text') || box.querySelector('.board-comment-nick');
          if (first) first.focus();
        }
        return;
      }
      if (act === 'del-post-toggle' || act === 'del-comment-toggle') {
        var scope = act === 'del-comment-toggle' ? btn.closest('.board-comment') : art;
        var panel = scope ? scope.querySelector('[data-board-panel]') : null;
        if (!panel) return;
        panel.hidden = !panel.hidden;
        if (!panel.hidden) {
          var input = panel.querySelector('input');
          if (input) input.focus();
        }
        return;
      }
      if (act === 'cancel') {
        var pnl = btn.closest('[data-board-panel]');
        if (pnl) {
          pnl.hidden = true;
          var inp = pnl.querySelector('input');
          if (inp) inp.value = '';
          boardSetMsg(pnl.querySelector('[data-board-msg]'), '');
        }
        return;
      }
      if (act === 'del-post') {
        var panel2 = btn.closest('[data-board-panel]');
        var msgEl = panel2 ? panel2.querySelector('[data-board-msg]') : null;
        var pwInput = panel2 ? panel2.querySelector('input') : null;
        var postId = boardFindPost(btn);
        var pw = pwInput ? pwInput.value : '';
        if (!pw) { boardSetMsg(msgEl, '비밀번호를 입력해 주세요.'); return; }
        btn.disabled = true;
        boardApiPost({ action: 'deletePost', id: postId, password: pw })
          .then(function (res) {
            if (!res || !res.ok) throw new Error((res && res.error) || '삭제하지 못했습니다.');
            delete boardOpen[postId];
            return boardLoad();
          })
          .catch(function (err3) { boardSetMsg(msgEl, err3.message || '삭제하지 못했습니다.'); })
          .then(function () { btn.disabled = false; });
        return;
      }
      if (act === 'del-comment') {
        var panel3 = btn.closest('[data-board-panel]');
        var msgEl3 = panel3 ? panel3.querySelector('[data-board-msg]') : null;
        var pwInput3 = panel3 ? panel3.querySelector('input') : null;
        var commentId = boardFindComment(btn);
        var pw3 = pwInput3 ? pwInput3.value : '';
        if (!pw3) { boardSetMsg(msgEl3, '비밀번호를 입력해 주세요.'); return; }
        btn.disabled = true;
        boardApiPost({ action: 'deleteComment', id: commentId, password: pw3 })
          .then(function (res) {
            if (!res || !res.ok) throw new Error((res && res.error) || '삭제하지 못했습니다.');
            return boardLoad();
          })
          .catch(function (err4) { boardSetMsg(msgEl3, err4.message || '삭제하지 못했습니다.'); })
          .then(function () { btn.disabled = false; });
        return;
      }
    });

    boardList.addEventListener('submit', function (e) {
      var form = e.target;
      if (!form || !form.classList || !form.classList.contains('board-comment-form')) return;
      e.preventDefault();
      if (!BOARD_API_URL) return;
      var art2 = form.closest('.board-post');
      var postId2 = art2 ? art2.getAttribute('data-post-id') : null;
      var nick = (form.querySelector('[data-board-input="c-nick"]').value || '').trim();
      var pw = form.querySelector('[data-board-input="c-pw"]').value || '';
      var text = (form.querySelector('[data-board-input="c-text"]').value || '').trim();
      var msg = form.querySelector('[data-board-msg]');
      var submit = form.querySelector('button[type="submit"]');
      var err = '';
      if (!nick) err = '닉네임을 입력해 주세요.';
      else if (pw.length < 4) err = '비밀번호는 4자 이상으로 정해 주세요.';
      else if (!text) err = '댓글 내용을 입력해 주세요.';
      if (err) { boardSetMsg(msg, err); return; }
      boardSetMsg(msg, '');
      submit.disabled = true;
      boardApiPost({ action: 'createComment', postId: postId2, nickname: nick, password: pw, content: text })
        .then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || '댓글을 등록하지 못했습니다.');
          if (postId2) boardOpen[postId2] = true;
          return boardLoad();
        })
        .catch(function (err5) { boardSetMsg(msg, err5.message || '댓글을 등록하지 못했습니다.'); })
        .then(function () { submit.disabled = false; });
    });

    boardLoad();
  }
})();
