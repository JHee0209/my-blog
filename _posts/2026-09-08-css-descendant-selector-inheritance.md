---
layout: post
title: "자손·형제 선택자와 상속, 어디까지 적용될까"
date: 2026-09-08 23:26:59 +0900
categories: [개념]
area: css
tags: [CSS, selector, inheritance]
snippet: |
  div p { color: red; }
  /* p, span 둘 다 빨간색 */

  div p { border: 1px solid red; }
  /* p만 테두리, span은 그대로 */
look: new
---

`div p`에만 빨간색을 줬는데 그 안의 `span`까지 빨개졌다. 그런데 테두리를 주니 `span`에는 안 생겼다. 선택자가 어디까지 닿는 걸까?

<dl class="gist">
<div><dt>왜 알아야 하나</dt><dd><b>내가 고른 것</b>과 <b>따라서 바뀐 것</b>을 구분해야 원하지 않는 곳이 바뀌는 이유를 찾는다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>띄어쓰기, <code>&gt;</code>, <code>+</code>, <code>~</code>로 태그 사이의 관계를 적는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>div p</code>는 <b>안에 있는 모두</b>, <code>div &gt; p</code>는 <b>바로 아래만</b>. 글자 모양은 물려주고 상자 모양은 안 물려준다.</dd></div>
</dl>

## 고른 적 없는 span이 왜 빨개졌을까?

<p class="code-file"><b>index.html</b></p>

```html
<div>
  <p>텍스트 <span>span 텍스트</span></p>
</div>
```

<figure class="fig">
<div class="duo">
<div class="pane"><small>div p { color: red }</small><p style="color:#d43c3c;margin:.4rem 0">텍스트 <span style="font-weight:700">span 텍스트</span></p><ul class="chk"><li class="y"><code>span</code>도 빨갛다</li></ul></div>
<div class="pane"><small>div p { border: 1px solid red }</small><p style="border:1.5px solid #d43c3c;margin:.4rem 0;padding:.2rem .5rem">텍스트 <span style="font-weight:700">span 텍스트</span></p><ul class="chk"><li class="y"><code>span</code>에는 테두리가 없다</li></ul></div>
</div>
</figure>

처음에는 선택자가 `span`까지 닿은 줄 알았다. 그랬다면 테두리도 생겼어야 한다. 선택자가 고른 것은 **둘 다 `p`뿐**이다.

색은 **부모에게서 물려받은** 것이다. 이것을 **상속**이라고 부른다. 테두리는 물려주지 않는 속성이다.

<figure class="fig">
<div class="cards n2">
<div class="card pick"><h4>물려준다: 글자 모양</h4><p><code>color</code>, <code>font-size</code>, <code>font-family</code>, <code>line-height</code>, <code>text-align</code>, <code>list-style</code></p></div>
<div class="card"><h4>안 물려준다: 상자 모양</h4><p><code>border</code>, <code>margin</code>, <code>padding</code>, <code>background</code>, <code>width</code>, <code>height</code>, <code>display</code></p></div>
</div>
</figure>

테두리까지 물려주면 안에 있는 모든 태그에 상자가 생긴다. 반대로 글씨체를 안 물려주면 태그마다 다시 적어야 한다. 그래서 `body`에 `font-family`를 한 번만 적으면 된다. 물려받게 하고 싶으면 `border: inherit`처럼 적는다.

<div class="note"><b>배경은 물려준 것처럼 보인다</b><p>부모에 배경색을 주면 자식 뒤도 그 색이다. 물려받은 것이 아니라 자식의 배경이 <b>투명해서 비치는</b> 것이다.</p></div>

## 관계로 고르는 네 가지 방법

<figure class="fig">
<div class="duo">
<div class="pane"><small>div p (띄어쓰기)</small><div class="flow"><span class="node key">p</span><span class="node">section 안의 *p</span></div><ul class="chk"><li class="y">몇 겹 안에 있어도 모두</li></ul></div>
<div class="pane"><small>div > p</small><div class="flow"><span class="node key">p</span><span class="node off">section 안의 p</span></div><ul class="chk"><li class="y"><b>바로 한 단계 아래</b>만</li></ul></div>
</div>
</figure>

<figure class="fig">
<div class="duo">
<div class="pane"><small>p + code</small><div class="flow"><span class="node">p</span><i class="ar">→</i><span class="node key">code</span><i class="ar">→</i><span class="node off">code</span></div><ul class="chk"><li class="y">p <b>바로 다음</b> 하나</li></ul></div>
<div class="pane"><small>p ~ code</small><div class="flow"><span class="node">p</span><i class="ar">→</i><span class="node key">code</span><i class="ar">→</i><span class="node">span</span><i class="ar">→</i><span class="node key">code</span></div><ul class="chk"><li class="y">p <b>뒤에 오는</b> 모두</li></ul></div>
</div>
</figure>

`+`와 `~`는 부모가 같은 태그끼리만 된다. **앞에 있는 것은 못 고른다.**

<div class="choose"><b>언제 무엇을 쓸까</b><ul>
<li><span>글 안의 모든 링크 색</span><b><code>.post a</code></b></li>
<li><span>메뉴의 첫 단계만, 하위 메뉴는 빼고</span><b><code>.menu &gt; li</code></b></li>
<li><span>제목 바로 아래 문단만 간격을 줄일 때</span><b><code>h2 + p</code></b></li>
<li><span>체크박스를 누르면 뒤의 것들을 바꿀 때</span><b><code>input:checked ~ .panel</code></b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>선택자는 <b>고르고</b>, 상속은 <b>물려준다</b>. 둘은 다른 일이다.</p>
<ol>
<li><span>고르지 않은 태그의 색이 바뀐다</span><b>부모에게 물려받았는지 본다</b></li>
<li><span>너무 깊은 곳까지 바뀐다</span><b><code>&gt;</code>로 바로 아래만 고른다</b></li>
<li><span>옆에 있는 것을 고르고 싶다</span><b><code>+</code>는 하나, <code>~</code>는 모두</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>div</code>에 <code>padding</code>을 줬다. 안의 <code>p</code>에도 <code>padding</code>이 생길까?</span></summary><p>안 생긴다. 상자 모양은 물려주지 않는다.</p></details>
<details><summary><span><code>ul &gt; li</code>와 <code>ul li</code>는 언제 달라질까?</span></summary><p>목록 안에 또 목록이 있을 때다. <code>ul li</code>는 바깥 <code>ul</code> 기준으로 안쪽 <code>li</code>까지 모두 고른다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>자식 선택자(child selector) 직접 실험해보기</b>: <code>div &gt; p</code>로 바꿨을 때 손자뻘 <code>p</code>(<code>div</code> 안의 다른 요소 안에 있는 <code>p</code>)가 안 걸리는지 아직 코드로 확인 안 해봤다.</li>
<li><b>명시도(specificity)</b>: 여러 선택자가 겹칠 때 뭐가 우선되는지 정하는 규칙. 상속과는 다른 개념인데 헷갈릴 수 있어서 미리 알아두면 좋을 것 같다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/CSS/Descendant_combinator">Descendant combinator - CSS | MDN</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Inheritance">Inheritance - CSS | MDN</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/CSS/Adjacent_sibling_combinator">Adjacent sibling combinator - CSS | MDN</a></li>
</ul>
</section>
