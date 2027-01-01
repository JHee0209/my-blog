/* 휴대폰 하단바: 아래로 내리면 작아지고, 위로 올리면 원래 크기로 돌아온다. 맨 위와 맨 끝에서는 늘 원래 크기다 */
(function () {
  var bar = document.querySelector('.tab-bar');
  if (!bar) return;
  var STEP = 10;                 // 이만큼(px) 움직여야 바뀐다. 손가락이 살짝 흔들린 것은 넘긴다
  var turn = 0, last = 0;        // turn: 마지막으로 방향이 바뀐 자리
  function end() { return document.documentElement.scrollHeight - innerHeight; }
  function pos() { return Math.min(Math.max(scrollY, 0), Math.max(end(), 0)); }   // 끝에서 튕기는 움직임은 뺀다
  function update() {
    var y = pos();
    if ((y - last) * (last - turn) < 0) turn = last;
    last = y;
    if (y < 60 || y > end() - 40) bar.classList.remove('is-small');
    else if (y - turn > STEP) bar.classList.add('is-small');
    else if (turn - y > STEP) bar.classList.remove('is-small');
  }
  turn = last = pos();
  addEventListener('scroll', update, { passive: true });
  addEventListener('pageshow', function () { turn = last = pos(); bar.classList.remove('is-small'); });   // 뒤로 가기로 돌아왔을 때
})();
