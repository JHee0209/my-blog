/* 「맨 위로」 버튼: 화면 하나만큼 내려가면 나타난다 (TIL과 포트폴리오가 같은 파일을 쓴다)
   휴대폰에서는 글과 프로젝트 상세에서만 보인다. 탭 화면은 하단바를 한 번 더 누르면 맨 위로 간다 */
(function () {
  var btn = document.getElementById('toTop');
  if (!btn) return;
  var phone = matchMedia('(max-width: 860px)'), wait = false;
  function reading() {           // 탭을 옮기면 글이 숨겨진 채 남아 있으므로 보이는 것만 센다
    return [].some.call(document.querySelectorAll('.post-page, .tp, .pf-page:not(.hm-page)'), function (n) { return n.offsetHeight; });
  }
  function update() {
    wait = false;
    btn.classList.toggle('is-on', scrollY > innerHeight && (!phone.matches || reading()));
  }
  function queue() { if (!wait) { wait = true; requestAnimationFrame(update); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  btn.addEventListener('click', function () {
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  update();
})();
