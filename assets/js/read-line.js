/* 글 읽은 만큼: 상단바 아래 선이 왼쪽에서 오른쪽으로 찬다. 글 페이지에서만 쓴다 (본문 처음 = 0, 본문 끝 = 1) */
(function () {
  var body = document.querySelector('.post-content'), bar = document.querySelector('.top-navbar, .site-header');
  if (!body || !bar) return;
  var line = document.createElement('div');
  line.className = 'read-line';
  line.setAttribute('aria-hidden', 'true');
  bar.appendChild(line);
  function draw() {
    var r = body.getBoundingClientRect(), top = bar.getBoundingClientRect().bottom, room = r.height - (innerHeight - top);
    line.style.transform = 'scaleX(' + (room < 40 ? 0 : Math.min(1, Math.max(0, (top - r.top) / room))) + ')';
  }
  addEventListener('scroll', draw, { passive: true });
  addEventListener('resize', draw);
  addEventListener('load', draw);
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(body);
  draw();
})();
