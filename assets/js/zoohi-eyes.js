/* 헤더 로고: 두 눈동자(.pupil)만 포인터 쪽으로 최대 6(SVG 단위) 움직인다.
   웃는 입, 글자, 눈 테두리는 그대로. 움직임 줄이기 설정이면 가운데에 둔다. */
(function () {
  var pupils = document.querySelectorAll('.site-brand .pupil');
  if (!pupils.length) return;
  var MAX = 6;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var frame = 0;
  var last = null;

  function draw() {
    frame = 0;
    for (var i = 0; i < pupils.length; i++) {
      var p = pupils[i];
      var x = 0, y = 0;
      if (last && !reduce.matches) {
        var m = p.parentNode.getScreenCTM();   // 눈 중심(그룹 원점)의 화면 좌표 변환
        if (m) {
          var pt = new DOMPoint(last.x, last.y).matrixTransform(m.inverse());
          var d = Math.hypot(pt.x, pt.y);
          var k = MAX / Math.max(40, d);         // 가까우면 덜, 멀면 MAX까지
          x = pt.x * k; y = pt.y * k;
        }
      }
      p.setAttribute('cx', x.toFixed(2));
      p.setAttribute('cy', y.toFixed(2));
    }
  }
  function queue() { if (!frame) frame = requestAnimationFrame(draw); }
  function look(e) { last = { x: e.clientX, y: e.clientY }; queue(); }
  function center() { clearTimeout(back); last = null; queue(); }

  /* 손가락은 화면을 떠나면 바로 pointerleave가 오므로, 잠시 바라본 뒤 가운데로 돌아온다 */
  var back = 0;
  function touchLook(t) { clearTimeout(back); last = { x: t.clientX, y: t.clientY }; queue(); }
  function touchEnd() { clearTimeout(back); back = setTimeout(center, 1200); }

  window.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') look(e); }, { passive: true });
  window.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch') look(e); }, { passive: true });
  window.addEventListener('touchstart', function (e) { touchLook(e.touches[0]); }, { passive: true });
  window.addEventListener('touchmove', function (e) { touchLook(e.touches[0]); }, { passive: true });
  window.addEventListener('touchend', touchEnd, { passive: true });
  window.addEventListener('touchcancel', touchEnd, { passive: true });
  document.documentElement.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') center(); });
  window.addEventListener('blur', center);
  if (reduce.addEventListener) reduce.addEventListener('change', center);
})();
