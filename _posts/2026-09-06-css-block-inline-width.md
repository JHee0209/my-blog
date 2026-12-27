---
layout: post
title: "block과 inline의 차이"
date: 2026-09-06 22:07:16 +0900
categories: [개념]
area: css
tags: [CSS, block, inline]
snippet: |
  <span style="width: 200px">
    테스트
  </span>
  → 아무 변화 없음, 에러도 없음
look: new
---

`div`는 자꾸 아래로 쌓이고, `span`에 `width`를 줬더니 아무 일도 안 일어났다. 에러도 없었다.

<dl class="gist">
<div><dt>왜 알아야 하나</dt><dd>모르면 <b>크기가 안 먹는 이유</b>를 찾느라 헤맨다. CSS는 에러를 안 알려 준다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>display: block</code>, <code>inline</code>, <code>inline-block</code> 중에서 고른다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>block</code>은 <b>한 줄을 통째로</b>, <code>inline</code>은 <b>글자만큼만</b> 차지한다. <code>inline</code>에는 너비와 높이가 안 먹는다.</dd></div>
</dl>

## 한 줄을 다 쓰느냐, 글자만큼 쓰느냐

<figure class="fig">
<div class="duo">
<div class="pane"><small>div (block)</small><div style="text-align:left"><div style="background:#bfe3f2;padding:.3rem .6rem;margin-bottom:.3rem">첫 번째</div><div style="background:#f6cfd9;padding:.3rem .6rem">두 번째</div></div><ul class="chk"><li class="y">한 줄을 다 차지해서 아래로 쌓인다</li></ul></div>
<div class="pane"><small>span (inline)</small><div style="text-align:left"><span style="background:#bfe3f2;padding:0 .4rem">첫 번째</span> <span style="background:#f6cfd9;padding:0 .4rem">두 번째</span></div><ul class="chk"><li class="y">글자만큼만 써서 옆에 붙는다</li></ul></div>
</div>
</figure>

`div`, `p`, `h1`은 처음부터 `block`이고 `span`, `a`, `strong`은 `inline`이다. `block`은 문단, `inline`은 문장 속 형광펜이라고 생각하면 쉽다.

## width가 왜 안 먹을까?

세 상자에 똑같이 `width: 160px; height: 48px`를 줬다.

<figure class="fig">
<div style="display:grid;gap:.9rem;text-align:left"><div><small>inline</small><br><span style="width:160px;height:48px;background:#f6cfd9">테스트</span></div><div><small>inline-block</small><br><span style="display:inline-block;width:160px;height:48px;background:#bfe3f2">테스트</span></div><div><small>block</small><br><span style="display:block;width:160px;height:48px;background:#cfe8c9">테스트</span></div></div>
<figcaption>맨 위 <code>inline</code>만 크기가 안 바뀌었다. 고장이 아니라 원래 그렇게 정해져 있다.</figcaption>
</figure>

`inline`은 글줄 속에 흐르는 **글자처럼** 다뤄진다. 글자 하나에 "너비 200px"을 정하지 않는 것과 비슷하다.

| | `block` | `inline` | `inline-block` |
|---|---|---|---|
| 옆에 나란히 | 안 된다 | 된다 | **된다** |
| `width`, `height` | 된다 | **안 된다** | **된다** |
| 위아래 `margin` | 된다 | 안 된다 | 된다 |
| 좌우 `margin`, `padding` | 된다 | 된다 | 된다 |

<p class="code-file"><b>style.css</b> <span>나란히 두면서 크기도 주기</span></p>

```css
.badge {
  display: inline-block;
  width: 200px;
}
```

<div class="choose"><b>언제 무엇을 쓸까</b><ul>
<li><span>문단, 카드처럼 덩어리를 쌓을 때</span><b><code>block</code></b></li>
<li><span>문장 속 몇 글자만 꾸밀 때</span><b><code>inline</code></b></li>
<li><span>글줄 안에 두면서 크기도 정할 때(배지, 작은 버튼)</span><b><code>inline-block</code></b></li>
<li><span>여러 개를 고르게 줄 세울 때</span><b><a href="{{ site.baseurl }}{% post_url 2026-09-08-css-flexbox-justify-align %}"><code>flex</code></a></b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>크기가 안 먹으면 <b><code>display</code>부터</b> 본다.</p>
<ol>
<li><span><code>div</code>가 자꾸 아래로 간다</span><b><code>block</code>이라 한 줄을 다 쓴다</b></li>
<li><span><code>span</code>에 <code>width</code>가 안 먹는다</span><b><code>inline-block</code>으로 바꾼다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>a</code> 태그로 만든 버튼에 <code>height: 50px</code>을 줬는데 그대로다. 왜일까?</span></summary><p><code>a</code>는 <code>inline</code>이라 높이가 안 먹는다. <code>inline-block</code>으로 바꾼다.</p></details>
<details><summary><span><code>div</code>에 <code>width: 100px</code>을 주면 옆에 다른 <code>div</code>가 올까?</span></summary><p>안 온다. 너비를 줄여도 줄은 통째로 차지한다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>inline-block</b>: span처럼 한 줄에 붙어 있으면서도 width, height를 적용하고 싶을 때 쓰는 방법. width가 왜 안 먹혔는지 알았으니 다음은 이 문제를 해결하는 법을 배워야 한다.</li>
<li><b>박스 모델(margin, border, padding, content)</b>: inline 요소에서 위아래 margin이 왜 무시되는지 정확히 이해하려면 박스 모델부터 알아야 한다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/CSS/width">width - CSS: Cascading Style Sheets | MDN</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model">박스 모델 - Web 개발 학습하기 | MDN</a></li>
</ul>
</section>
