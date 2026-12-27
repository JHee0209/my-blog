---
layout: post
title: "flex에서 정렬하고 줄바꿈하는 방법"
date: 2026-09-08 22:23:22 +0900
categories: [개념]
area: css
tags: [CSS, flex, wrap]
snippet: |
  .container {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
  }
look: new
---

가운데로 보내고 싶은데 `justify-content`를 써야 할지 `align-items`를 써야 할지 매번 찍어서 맞혔다. 기준은 하나였다. **지금 줄이 어느 방향인가.**

<dl class="gist">
<div><dt>왜 쓰나</dt><dd><code>block</code>과 <code>inline</code>만으로는 옆으로 나란히 두거나 가운데로 보내기가 어렵다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>부모에 <code>display: flex</code>를 주고, 부모에서 정렬을 정한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>justify-content</code>는 <b>줄이 가는 방향</b>, <code>align-items</code>는 그 <b>반대 방향</b>을 맡는다.</dd></div>
</dl>

## 두 개의 방향

<figure class="fig">
<div class="duo">
<div class="pane"><small>flex-direction: row</small><div style="display:flex;justify-content:center;align-items:center;gap:.35rem;height:130px;background:#eef0f6;border-radius:10px"><b style="padding:.4rem .7rem;background:#bfe3f2;border-radius:6px">1</b><b style="padding:.4rem .7rem;background:#bfe3f2;border-radius:6px">2</b><b style="padding:.4rem .7rem;background:#bfe3f2;border-radius:6px">3</b></div><ul class="chk"><li class="y"><code>justify-content</code> ↔ 가로</li><li class="y"><code>align-items</code> ↕ 세로</li></ul></div>
<div class="pane"><small>flex-direction: column</small><div style="display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.25rem;height:130px;background:#eef0f6;border-radius:10px"><b style="padding:.15rem .7rem;background:#f6cfd9;border-radius:6px">1</b><b style="padding:.15rem .7rem;background:#f6cfd9;border-radius:6px">2</b><b style="padding:.15rem .7rem;background:#f6cfd9;border-radius:6px">3</b></div><ul class="chk"><li class="y"><code>justify-content</code> ↕ 세로</li><li class="y"><code>align-items</code> ↔ 가로</li></ul></div>
</div>
<figcaption>방향을 바꾸면 두 속성의 역할도 바뀐다. "justify는 가로"라고 외우면 여기서 틀린다.</figcaption>
</figure>

줄이 가는 방향을 **주축**, 그 반대를 **교차축**이라고 부른다.

<p class="code-file"><b>style.css</b> <span>한가운데에 두기</span></p>

```css
.container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}
```

<div class="note stuck"><b>align-items를 줬는데 그대로다</b><p>부모의 높이가 내용만큼이면 <b>움직일 자리가 없다</b>. 세로로 가운데에 두려면 부모에 높이가 있어야 한다. 정렬 속성을 자식이 아니라 <b>부모</b>에 적었는지도 본다.</p></div>

## justify-content에는 뭐가 있을까?

<figure class="fig">
<div style="display:grid;gap:.7rem;text-align:left"><div><code>flex-start</code><div style="display:flex;justify-content:flex-start;gap:.3rem;background:#fff;padding:.3rem;border-radius:8px"><b style="padding:.2rem .7rem;background:#bfe3f2">1</b><b style="padding:.2rem .7rem;background:#bfe3f2">2</b><b style="padding:.2rem .7rem;background:#bfe3f2">3</b></div></div><div><code>center</code><div style="display:flex;justify-content:center;gap:.3rem;background:#fff;padding:.3rem;border-radius:8px"><b style="padding:.2rem .7rem;background:#bfe3f2">1</b><b style="padding:.2rem .7rem;background:#bfe3f2">2</b><b style="padding:.2rem .7rem;background:#bfe3f2">3</b></div></div><div><code>space-between</code><div style="display:flex;justify-content:space-between;background:#fff;padding:.3rem;border-radius:8px"><b style="padding:.2rem .7rem;background:#bfe3f2">1</b><b style="padding:.2rem .7rem;background:#bfe3f2">2</b><b style="padding:.2rem .7rem;background:#bfe3f2">3</b></div></div></div>
<figcaption>로고는 왼쪽 끝, 메뉴는 오른쪽 끝에 둘 때는 <code>space-between</code>이 편하다.</figcaption>
</figure>

## 자리가 모자라면? flex-wrap

폭 300px에 100px짜리 다섯 개를 넣었다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>nowrap (기본)</small><div style="display:flex;gap:2px"><b style="flex:1;background:#f6cfd9">1</b><b style="flex:1;background:#f6cfd9">2</b><b style="flex:1;background:#f6cfd9">3</b><b style="flex:1;background:#f6cfd9">4</b><b style="flex:1;background:#f6cfd9">5</b></div><ul class="chk"><li class="y">한 줄에 다 넣고 <b>찌그러뜨린다</b></li></ul></div>
<div class="pane good"><small>wrap</small><div style="display:flex;flex-wrap:wrap;gap:2px"><b style="flex:0 0 32%;background:#bfe3f2">1</b><b style="flex:0 0 32%;background:#bfe3f2">2</b><b style="flex:0 0 32%;background:#bfe3f2">3</b><b style="flex:0 0 32%;background:#bfe3f2">4</b><b style="flex:0 0 32%;background:#bfe3f2">5</b></div><ul class="chk"><li class="y">다음 줄로 <b>넘긴다</b></li></ul></div>
</div>
</figure>

`wrap-reverse`는 넘어간 줄이 위로 쌓인다.

<div class="choose"><b>무엇을 쓸까</b><ul>
<li><span>줄이 가는 방향으로 옮긴다</span><b><code>justify-content</code></b></li>
<li><span>줄의 반대 방향으로 옮긴다</span><b><code>align-items</code></b></li>
<li><span>사이 간격만 벌린다</span><b><code>gap</code></b></li>
<li><span>화면이 좁아지면 다음 줄로 보낸다</span><b><code>flex-wrap: wrap</code></b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>정렬하기 전에 <b><code>flex-direction</code>부터</b> 본다.</p>
<ol>
<li><span>어느 속성인지 헷갈린다</span><b>줄 방향이면 <code>justify</code>, 반대면 <code>align</code></b></li>
<li><span>세로 가운데가 안 된다</span><b>부모에 높이가 있는지 본다</b></li>
<li><span>상자가 찌그러진다</span><b><code>flex-wrap: wrap</code>으로 넘긴다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>flex-direction: column</code>에서 가로로 가운데에 두려면?</span></summary><p><code>align-items: center</code>다. 줄이 세로로 가니 가로는 반대 방향이다.</p></details>
<details><summary><span>메뉴 다섯 개 사이를 10px씩 띄우려면?</span></summary><p>부모에 <code>gap: 10px</code>을 준다.</p></details>
</div>

줄 하나가 아니라 가로와 세로를 함께 맞춰야 하면 [`grid`]({{ site.baseurl }}{% post_url 2026-09-08-css-grid-vs-flex %})를 쓴다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>flex-grow, flex-shrink, flex-basis</b>: 이번에 <code>flex-shrink: 0</code>을 예시에 써봤는데, 이 세 속성이 정확히 뭘 하는지는 아직 제대로 모른다. 아이템이 남는 공간을 어떻게 나눠 갖는지 이해하려면 필요하다.</li>
<li><b>gap</b>: 아이템 사이 간격을 margin 없이 주는 속성. 지금은 정렬과 줄바꿈만 다뤘는데, 간격 조절까지 알아야 실제 레이아웃을 짤 수 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Basic_concepts_of_flexbox">Basic concepts of flexbox - CSS | MDN</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/CSS/flex-wrap">flex-wrap - CSS | MDN</a></li>
</ul>
</section>
