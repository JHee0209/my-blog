/* 스크롤 막대: 기본 스크롤바를 숨기고 얇은 막대를 직접 그린다.
   화면 위에 떠 있어서 자리를 차지하지 않고, 스크롤할 때만 보이다가 사라진다. 끌어서 옮길 수도 있다 (마우스를 쓰는 기기만) */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var root = document.documentElement;
  root.classList.add('has-thumb');

  function attach(area, host, page) {
    var rail = document.createElement('div'), thumb = document.createElement('i'), timer, grab = null;
    rail.className = 'scroll-rail' + (page ? ' is-page' : '');
    rail.setAttribute('aria-hidden', 'true');
    rail.appendChild(thumb);
    host.appendChild(rail);

    function draw() {
      var all = area.scrollHeight, view = area.clientHeight, room = all - view;
      rail.hidden = room < 4;
      if (rail.hidden) return;
      var h = Math.max(view / all, 48 / view);
      thumb.style.height = h * 100 + '%';
      thumb.style.top = Math.min(1, Math.max(0, area.scrollTop / room)) * (1 - h) * 100 + '%';
    }
    function show() {
      rail.classList.add('is-on');
      clearTimeout(timer);
      timer = setTimeout(function () { if (!grab) rail.classList.remove('is-on'); }, 900);
    }
    (page ? window : area).addEventListener('scroll', function () { draw(); show(); }, { passive: true });
    window.addEventListener('resize', draw);
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(draw);
      ro.observe(page ? document.body : area);
      if (!page) [].forEach.call(area.children, function (c) { ro.observe(c); });
    }
    thumb.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      thumb.setPointerCapture(e.pointerId);
      grab = { y: e.clientY, top: area.scrollTop };
      rail.classList.add('is-grab');
    });
    thumb.addEventListener('pointermove', function (e) {
      if (!grab) return;
      var free = rail.getBoundingClientRect().height - thumb.getBoundingClientRect().height;
      area.scrollTo({ top: grab.top + (e.clientY - grab.y) / free * (area.scrollHeight - area.clientHeight), behavior: 'instant' });
    });
    ['pointerup', 'pointercancel'].forEach(function (n) {
      thumb.addEventListener(n, function () { grab = null; rail.classList.remove('is-grab'); show(); });
    });
    draw();
  }

  attach(document.scrollingElement || root, document.body, true);
  var list = document.getElementById('pjList');
  if (list) attach(list, list.parentNode, false);
})();
