// 스크롤 · 목록 바꾸기 움직임 (모양은 assets/css/motion.css)
(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. 글을 읽은 만큼 위쪽 선이 찬다
  var body = document.querySelector('.post-content, .tp-body');
  if (body) {
    var bar = document.createElement('div'), wait = false;
    bar.className = 'mo-bar'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var fill = function () {
      wait = false;
      var r = body.getBoundingClientRect(), all = r.height - window.innerHeight;
      bar.style.transform = 'scaleX(' + (all > 0 ? Math.min(1, Math.max(0, -r.top / all)) : 1) + ')';
    };
    window.addEventListener('scroll', function () { if (!wait) { wait = true; requestAnimationFrame(fill); } }, { passive: true });
    window.addEventListener('resize', fill);
    fill();
  }
  if (calm) return;

  // 2. 아직 화면 아래에 있는 것만 숨겨 두었다가, 들어오면 보여 준다 (처음부터 보이는 것은 건드리지 않는다)
  if ('IntersectionObserver' in window) {
    var pick = [
      '.fronthead', '.entry6', '.hm-side > *', '.panel', '.gb-ready',                                     // TIL
      '.is-new > .fig', '.is-new > .gist', '.is-new > .choose', '.is-new > .steps > li', '.is-new > .note',
      '.is-new > .quiz', '.is-new > .recap', '.is-new > .after',
      '.pf-sec-head', '.pc-grid > *', '.rp2-grid > *', '.pj-item', '.tb-item'                             // 포트폴리오
    ].join(',');
    var io = new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--mo-d', Math.min(k++, 5) * 0.07 + 's');       // 함께 들어온 것은 차례로
        e.target.classList.add('mo-on');
        io.unobserve(e.target);
        setTimeout(function () { e.target.classList.remove('mo', 'mo-on'); }, 2600);  // 끝나면 흔적을 지운다
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    document.querySelectorAll(pick).forEach(function (el) {
      if (el.hidden || el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      el.querySelectorAll('.node, .ar').forEach(function (n, i) { n.style.setProperty('--n', Math.min(0.15 + i * 0.09, 1.5) + 's'); });
      el.classList.add('mo');
      io.observe(el);
    });
  }

  // 3. 영역 · 단계 버튼을 누르면 목록이 툭 바뀌지 않고 이어지듯 바뀐다
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.filters button, .stops a, .step-next, .pj-tab, .tb-tab');
    if (!b || !Element.prototype.animate) return;
    requestAnimationFrame(function () {
      document.querySelectorAll('.board > .panel:not([hidden]), .step:not([hidden]), .pj-list > .pj-item:not([hidden]), .tb-list > .tb-item:not([hidden])').forEach(function (el, i) {
        el.classList.remove('mo');
        el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
          { duration: 420, delay: Math.min(i, 6) * 45, easing: 'cubic-bezier(.22,.7,.25,1)', fill: 'backwards' });
      });
    });
  });
})();
