---
layout: post
title: "반복문 대신 map과 filter, 복사할 때는 ..."
date: 2026-11-18 20:00:00 +0900
categories: [개념]
area: javascript
tags: [JavaScript, map, filter]
snippet: |
  menus
    .filter(m => m.price < 10000)
    .map(m => m.name);
look: new
---

서버에서 메뉴 다섯 개를 받았다. "1만 원 미만인 분식의 이름만" 보여 달라고 한다. `for`문과 `if`문을 쓰면 여덟 줄쯤 된다. 세 줄로 줄일 수 있다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>반복문은 <b>어떻게 돌릴지</b>를 적느라 <b>무엇을 원하는지</b>가 안 보인다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>menus.filter(조건).map(바꿀 모양)</code>처럼 이어 붙인다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>filter</code>는 <b>개수</b>를 줄이고, <code>map</code>은 <b>모양</b>을 바꾸고, <code>forEach</code>는 <b>하고 끝</b>이다. 복사는 <code>=</code>이 아니라 <code>...</code>으로 한다.</dd></div>
</dl>

<p class="code-file"><b>06_higher-order-method.js</b> <span>이 글에서 쓸 메뉴</span></p>

```javascript
const menus = [
    { name: '치즈 떡볶이', category: '분식', price: 9000 },
    { name: '크림 파스타', category: '양식', price: 18000 },
    { name: '탕수육', category: '중식', price: 25000 },
    { name: '제육볶음', category: '한식', price: 10000 },
    { name: '김치찜', category: '한식', price: 8000 }
];
```

## filter, map, forEach는 뭐가 다를까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>filter: 골라낸다</small><div class="flow down"><span class="node">떡볶이</span><span class="node off">파스타</span><span class="node off">탕수육</span><span class="node">김치찜</span><i class="ar">↓</i><span class="node key">떡볶이</span><span class="node key">김치찜</span></div><ul class="chk"><li class="y"><b>개수가 줄고</b> 모양은 그대로</li></ul></div>
<div class="pane"><small>map: 바꾼다</small><div class="flow down"><span class="node">{이름, 분류, 가격}</span><span class="node">{이름, 분류, 가격}</span><i class="ar">↓</i><span class="node key">이름</span><span class="node key">이름</span></div><ul class="chk"><li class="y">개수는 그대로고 <b>모양이 바뀐다</b></li></ul></div>
</div>
</figure>

<p class="code-file"><b>06_higher-order-method.js</b> <span>골라서 이름만 꺼내기</span></p>

```javascript
const result = menus
    .filter(menu => menu.category === '분식')    // 분식만
    .filter(menu => menu.price < 10000)          // 그중 1만 원 미만만
    .map(menu => menu.name);                     // 이름만
console.log(result);                             // ['치즈 떡볶이']
```

`filter`와 `map`은 **새 배열**을 만들어 준다. 그래서 점을 찍고 이어 붙일 수 있다. 원래 `menus`는 그대로다.

이렇게 함수를 받아서 일하는 함수를 **고차함수**라고 부른다. 반복하는 일은 배열이 하고, 우리는 **하나를 어떻게 할지**만 넘겨 준다. 자바의 [`stream().map()`]({{ site.baseurl }}{% post_url 2026-11-04-spring-jpa-mini-project-menu %})과 같은 생각이다.

<div class="choose"><b>무엇을 쓸까</b><ul>
<li><span>조건에 맞는 것만 남긴다</span><b><code>filter</code></b></li>
<li><span>하나하나를 다른 모양으로 바꾼다</span><b><code>map</code></b></li>
<li><span>출력처럼 하고 끝나는 일</span><b><code>forEach</code>. 돌려주는 값이 없다</b></li>
<li><span>조건에 맞는 <b>첫 번째 하나</b></span><b><code>find</code></b></li>
</ul></div>

<div class="note stuck"><b>== 와 ===는 다르다</b><p><code>1 == '1'</code>은 <code>true</code>다. 타입이 다르면 JavaScript가 <b>몰래 바꿔서</b> 비교한다. <code>1 === '1'</code>은 <code>false</code>다. 타입까지 같아야 한다. 생각하지 못한 <code>true</code>를 막으려고 <code>===</code>를 쓴다.</p></div>

## 복사했는데 왜 원본까지 바뀔까?

<p class="code-file"><b>07_spread-syntax.js</b> <span>장바구니 복사</span></p>

```javascript
const cart = ['치킨', '피자'];
const cartRef = cart;            // 같은 것을 가리킨다
const cartCopy = [...cart];      // 새 배열에 옮겨 담는다

cartRef.push('파스타');
console.log(cart);               // ['치킨', '피자', '파스타']  원본도 바뀌었다
cartCopy.push('샐러드');
console.log(cart);               // ['치킨', '피자', '파스타']  그대로다
```

변수에는 배열이 통째로 들어 있지 않다. **어디 있는지 적은 주소**가 들어 있다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>const cartRef = cart</small><div class="flow down"><span class="node">cart</span><span class="node">cartRef</span><i class="ar">↓</i><span class="node key">장바구니 하나</span></div><span class="big bad">하나를 고치면 둘 다 바뀐다</span></div>
<div class="pane good"><small>const cartCopy = [...cart]</small><div class="flow down"><span class="node">cart</span><span class="node">cartCopy</span><i class="ar">↓</i><span class="node">장바구니 1</span><span class="node key">장바구니 2</span></div><span class="big ok">따로 있다</span></div>
</div>
</figure>

`...`은 안에 든 것을 펼쳐 놓는 기호다. 객체도 `{ ...order }`로 복사한다. 뒤에 값을 더 적으면 그 부분만 바뀐 새 객체가 된다.

<p class="code-file"><b>07_spread-syntax.js</b> <span>한 부분만 바꾼 새 객체</span></p>

```javascript
const order = { menuName: '뿌링클', qty: 2 };
const more = { ...order, qty: 3 };     // order는 그대로 2
```

React에서 값을 바꿀 때 [이 방법을 계속 쓴다]({{ site.baseurl }}{% post_url 2026-11-25-react-component-props-state %}).

<div class="note"><b>안쪽까지 복사되지는 않는다</b><p>처음에는 <code>=</code>이 깊은 복사, <code>...</code>이 얕은 복사인 줄 알았다. <code>=</code>은 복사가 아니라 <b>같은 것에 이름을 하나 더</b> 붙인 것이다. <code>...</code>은 <b>겉의 한 겹만</b> 새로 만드는 얕은 복사다. 객체 안에 또 객체가 있으면 그 안쪽은 여전히 함께 쓴다.</p><p>안쪽까지 모두 새로 만드는 깊은 복사는 <code>structuredClone(order)</code>를 쓴다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>고르고(<code>filter</code>), 바꾸고(<code>map</code>), 고치기 전에 <b>펼쳐서 복사한다</b>(<code>...</code>).</p>
<ol>
<li><span>반복문이 길어 뜻이 안 보인다</span><b><code>filter</code>와 <code>map</code>으로 나눈다</b></li>
<li><span><code>map</code>을 했더니 <code>undefined</code>만 나온다</span><b><code>{ }</code>를 쓰고 <code>return</code>을 빠뜨렸는지 본다</b></li>
<li><span>복사본을 고쳤는데 원본도 바뀐다</span><b><code>=</code> 대신 <code>[...]</code>나 <code>{...}</code>를 쓴다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>메뉴 다섯 개에 <code>map</code>을 쓰면 몇 개가 나올까?</span></summary><p>다섯 개다. <code>map</code>은 개수를 바꾸지 않는다.</p></details>
<details><summary><span><code>{ name: 'a' } === { name: 'a' }</code>는?</span></summary><p><code>false</code>다. 내용은 같아도 서로 다른 객체다.</p></details>
<details><summary><span>가격을 모두 10% 내린 새 배열을 만들려면?</span></summary><p><code>menus.map(menu =&gt; ({ ...menu, price: menu.price * 0.9 }))</code>처럼 쓴다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>reduce</b>: 여러 값을 하나로 모은다. 장바구니 총액을 구할 때 쓴다.</li>
<li><b>구조 분해</b>: <code>const { name, price } = menu</code>처럼 객체에서 필요한 것만 꺼내 변수로 만든다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Global_Objects/Array/filter">MDN Array.filter</a></li>
<li><a href="https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Operators/Spread_syntax">MDN 전개 구문</a></li>
</ul>
</section>
