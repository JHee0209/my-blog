---
layout: post
title: "grid는 왜 필요할까? flex와 비교하기"
date: 2026-09-08 23:53:42 +0900
categories: [개념]
area: css
tags: [CSS, grid, layout]
snippet: |
  .container {
    display: grid;
    grid-template-columns: 100px 100px 100px;
    gap: 10px;
  }
look: new
---

`flex`로 카드를 넘겼더니 마지막 줄의 칸이 위와 안 맞았다. 가로와 세로를 **한꺼번에** 맞추려면 다른 방법이 필요하다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd><code>flex</code>는 <b>한 줄씩</b> 정렬한다. 가로세로를 함께 맞추려면 상자 안에 상자를 계속 넣어야 한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>부모에 <code>display: grid</code>를 주고 <code>grid-template-columns</code>로 칸을 나눈다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>flex</code>는 <b>줄</b>, <code>grid</code>는 <b>표</b>다. <code>flex</code>는 내용이 크기를 정하고, <code>grid</code>는 칸을 먼저 정한다.</dd></div>
</dl>

## 줄과 표

똑같이 다섯 개를 넣어 봤다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>flex</small><div style="display:flex;flex-wrap:wrap;gap:5px"><b style="flex:1 1 30%;background:#f6cfd9;padding:.3rem 0">1</b><b style="flex:1 1 30%;background:#f6cfd9;padding:.3rem 0">2</b><b style="flex:1 1 30%;background:#f6cfd9;padding:.3rem 0">3</b><b style="flex:1 1 30%;background:#f6cfd9;padding:.3rem 0">4</b><b style="flex:1 1 30%;background:#f6cfd9;padding:.3rem 0">5</b></div><ul class="chk"><li class="y">줄마다 따로 맞춘다. 4와 5가 <b>늘어났다</b></li></ul></div>
<div class="pane good"><small>grid</small><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px"><b style="background:#bfe3f2;padding:.3rem 0">1</b><b style="background:#bfe3f2;padding:.3rem 0">2</b><b style="background:#bfe3f2;padding:.3rem 0">3</b><b style="background:#bfe3f2;padding:.3rem 0">4</b><b style="background:#bfe3f2;padding:.3rem 0">5</b></div><ul class="chk"><li class="y">칸이 정해져 있다. 위아래가 <b>맞는다</b></li></ul></div>
</div>
</figure>

## 칸은 어떻게 나눌까?

<p class="code-file"><b>style.css</b> <span>세 칸으로 나누기</span></p>

```css
.container {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;    /* repeat(3, 1fr)과 같다 */
  gap: 10px;
}
```

`fr`은 **남은 자리를 나누는 몫**이다. `100px`처럼 정해 두면 화면이 넓어져도 그대로지만, `1fr`은 함께 늘어난다.

<figure class="fig">
<div style="display:grid;gap:.8rem;text-align:left"><div><code>1fr 1fr 1fr</code><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;text-align:center"><b style="background:#bfe3f2">1</b><b style="background:#bfe3f2">1</b><b style="background:#bfe3f2">1</b></div></div><div><code>1fr 2fr</code><div style="display:grid;grid-template-columns:1fr 2fr;gap:5px;text-align:center"><b style="background:#bfe3f2">1</b><b style="background:#cfe8c9">2</b></div></div><div><code>70px 1fr</code><div style="display:grid;grid-template-columns:70px 1fr;gap:5px;text-align:center"><b style="background:#f6cfd9">70px</b><b style="background:#cfe8c9">나머지 전부</b></div></div></div>
<figcaption>맨 아래처럼 옆 메뉴는 고정하고 본문만 늘어나게 할 때 자주 쓴다.</figcaption>
</figure>

몇 칸을 차지할지도 정할 수 있다. `grid-column: 1 / 3`은 1번 선부터 3번 선까지, 곧 **두 칸**이다. 칸이 아니라 **선 번호**라서 헷갈리기 쉽다.

<div class="choose"><b>flex와 grid, 언제 무엇을 쓸까</b><ul>
<li><span>메뉴, 버튼 묶음처럼 한 줄로 늘어놓을 때</span><b><code>flex</code></b></li>
<li><span>글자 길이에 따라 너비가 달라도 될 때</span><b><code>flex</code> + <code>wrap</code></b></li>
<li><span>카드 목록처럼 칸을 똑같이 맞출 때</span><b><code>grid</code></b></li>
<li><span>머리말, 옆 메뉴, 본문이 있는 페이지 틀</span><b><code>grid</code></b></li>
</ul></div>

둘 중 하나만 고르는 것이 아니다. 페이지의 큰 틀은 `grid`로, 그 안의 메뉴는 `flex`로 함께 쓴다.

<div class="note"><b>화면이 좁아지면 칸 수를 줄이고 싶다</b><p><code>grid-template-columns: repeat(auto-fit, minmax(200px, 1fr))</code>이라고 쓰면 된다. 한 칸이 200px보다 좁아지려고 하면 알아서 다음 줄로 넘긴다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>한 줄이면 <b><code>flex</code></b>, 가로세로를 함께 맞추면 <b><code>grid</code></b>.</p>
<ol>
<li><span>마지막 줄의 칸이 안 맞는다</span><b><code>grid</code>로 칸을 먼저 정한다</b></li>
<li><span>화면이 넓어져도 칸이 그대로다</span><b><code>px</code> 대신 <code>fr</code>을 쓴다</b></li>
<li><span>상자 안에 상자를 계속 넣고 있다</span><b><code>grid</code> 하나로 줄일 수 있는지 본다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>grid-template-columns: 200px 1fr</code>은 어떤 모양일까?</span></summary><p>왼쪽은 200px로 고정되고 오른쪽이 나머지를 모두 쓴다.</p></details>
<details><summary><span>헤더에 로고와 메뉴를 양쪽 끝에 두려면?</span></summary><p><code>flex</code>면 된다. 한 줄이니 <code>justify-content: space-between</code>을 쓴다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>grid-template-rows</b>: 이번엔 열(column)만 정의해봤다. 행(row)의 높이도 직접 정하는 방법을 아직 안 써봤다.</li>
<li><b>grid-template-areas</b>: 칸 이름을 정해서 "헤더", "사이드바"처럼 영역으로 배치하는 방법이 있다고 들었다. 페이지 전체 레이아웃을 짤 때 유용할 것 같다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Basic_concepts_of_grid_layout">Basic concepts of grid layout - CSS | MDN</a></li>
</ul>
</section>
