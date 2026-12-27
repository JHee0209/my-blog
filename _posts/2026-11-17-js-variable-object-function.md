---
layout: post
title: "JavaScript는 Java와 뭐가 다를까? 변수, 객체, 함수"
date: 2026-11-17 20:00:00 +0900
categories: [개념]
area: javascript
tags: [JavaScript, const, 화살표함수]
snippet: |
  const add = (a, b) => a + b;
  const store = {
    name: '원티드 식당'
  };
look: new
---

Java에서는 `int`에 글자를 넣으면 빨간 줄이 뜬다. JavaScript에서는 아무 말이 없다. 숫자가 들어 있던 변수에 글자를 넣어도 그냥 된다. 편한 걸까, 위험한 걸까?

<dl class="gist">
<div><dt>왜 다른가</dt><dd>Java는 <b>변수에</b> 타입이 있고, JavaScript는 <b>값에</b> 타입이 있다. 그래서 잘못 써도 실행해 봐야 안다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>기본은 <code>const</code>, 바뀌는 값만 <code>let</code>. 객체는 <code>{ }</code>, 함수는 <code>function</code>이나 화살표 <code>=&gt;</code>로 만든다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>function 이름()</code>은 <b>만들기 전에도</b> 부를 수 있고, 변수에 담은 함수는 <b>만든 뒤에만</b> 부를 수 있다.</dd></div>
</dl>

## 변수에 타입이 없다

<figure class="fig">
<div class="duo">
<div class="pane"><small>Java</small><div class="flow"><span class="node">int age <small>정수만 담는 칸</small></span><i class="ar x">→</i><span class="node off">"스물"</span></div><span class="big ok">컴파일할 때 막아 준다</span></div>
<div class="pane"><small>JavaScript</small><div class="flow"><span class="node">let age <small>아무거나 담는 칸</small></span><i class="ar">→</i><span class="node">20</span><i class="ar">→</i><span class="node">"스물"</span></div><span class="big bad">실행할 때까지 아무도 말해 주지 않는다</span></div>
</div>
</figure>

<p class="code-file"><b>01_variable.js</b> <span>같은 변수에 여러 값 넣기</span></p>

```javascript
let test1;
console.log(typeof test1);     // undefined   아직 아무것도 없다
test1 = 1;
console.log(typeof test1);     // number
test1 = "java";
console.log(typeof test1);     // string
test1 = function() {};
console.log(typeof test1);     // function    함수도 값이다
test1 = [];
console.log(typeof test1);     // object      배열도 객체다
```

자료형을 신경 쓰지 않아도 되지만, `test1.length`라고 쓴 뒤에 누군가 `test1 = 10`을 넣으면 그 줄은 실행 중에 틀린 값이 된다. 이 불안을 덜려고 나온 것이 [TypeScript]({{ site.baseurl }}{% post_url 2026-11-30-typescript-type-check %})다.

<div class="choose"><b>const, let, var 중에서</b><ul>
<li><span>한 번 정하고 안 바꾼다(거의 모든 경우)</span><b><code>const</code></b></li>
<li><span>반복문의 숫자처럼 바뀐다</span><b><code>let</code></b></li>
<li><span>오래된 코드를 읽을 때</span><b><code>var</code>. 새로 쓰지는 않는다</b></li>
</ul></div>

<div class="note"><b>const인데 왜 안의 값은 바뀔까?</b><p><code>const order = { menuName: '치킨' }</code>에서 <code>order.menuName = '피자'</code>는 된다. <code>const</code>는 <b>다른 것을 가리키지 못하게</b> 막을 뿐, 상자 안까지 잠그지는 않는다. Java의 <code>final</code>과 같다.</p></div>

## 클래스 없이 객체를 만든다

<p class="code-file"><b>02_object.js</b> <span>이름표와 값을 묶은 것</span></p>

```javascript
const store = {
    name: '원티드 식당',
    category: '분식',
    getInfo: function() {
        return `${this.name}은 ${this.category} 전문점입니다!`;    // 백틱 안에서는 ${ }로 값을 끼운다
    }
};

store.phone = '02-000-0000';    // 없던 이름표에 넣으면 새로 생긴다
store.name = '새 이름';           // 있는 이름표에 넣으면 바뀐다
```

Java라면 `Store` 클래스를 먼저 만들고 `new`를 해야 한다. JavaScript는 **객체를 바로** 적는다. 대신 이름표를 잘못 적어도 에러가 없다. `store.nmae`는 `undefined`가 나올 뿐이다.

## 함수도 변수에 담을 수 있다

<p class="code-file"><b>03_function.js</b> <span>만드는 방법 두 가지</span></p>

```javascript
function welcome(name) {                  // 함수 선언문
    return `${name} 님, 반갑습니다!`;
}

const welcome2 = function (name) {        // 함수 표현식: 만든 함수를 변수에 담는다
    return `${name} 님, 반갑습니다!`;
};
```

### 만들기 전에 불러도 될까?

<figure class="fig">
<div class="duo">
<div class="pane good"><small>함수 선언문</small><div class="flow down"><span class="node">cook('떡볶이') <small>먼저 부른다</small></span><i class="ar">↓</i><span class="node">function cook( ) <small>나중에 만든다</small></span></div><span class="big ok">된다</span></div>
<div class="pane"><small>변수에 담은 함수</small><div class="flow down"><span class="node">test1('떡볶이') <small>먼저 부른다</small></span><i class="ar">↓</i><span class="node off">const test1 = function <small>나중에 담는다</small></span></div><span class="big bad">에러가 난다</span></div>
</div>
</figure>

실행하기 전에 JavaScript가 코드를 한 번 훑으면서 함수 선언문을 미리 준비해 둔다. 이것을 **호이스팅**이라고 부른다. `const`에 담은 함수는 이름만 알고 있고, **그 줄에 가야** 값이 들어간다.

### 화살표 함수는 어디까지 줄어들까?

<p class="code-file"><b>04_arrow-function.js</b> <span>한 단계씩 줄이기</span></p>

```javascript
function (price) { return price * 0.9; }
(price) => { return price * 0.9; }      // function을 화살표로
(price) => price * 0.9                  // 한 줄이면 { }와 return을 뺀다
price => price * 0.9                    // 받는 값이 하나면 ( )도 뺀다
```

여러 줄이면 `{ }`와 `return`을 다시 써야 한다. Java의 람다 `price -> price * 0.9`와 모양이 비슷하다. 함수를 **다른 함수에 넘겨 줄 때** 가장 많이 쓴다.

<div class="note stuck"><b>{ }를 쓰고 return을 빠뜨렸다</b><p><code>price =&gt; { price * 0.9 }</code>는 에러 없이 <code>undefined</code>를 준다. <code>{ }</code>를 열었으면 <code>return</code>도 써야 한다.</p></div>

<div class="choose"><b>함수를 어떻게 만들까</b><ul>
<li><span>이름을 붙여 여러 곳에서 부른다</span><b><code>function 이름()</code></b></li>
<li><span>다른 함수에 잠깐 넘겨 준다</span><b>화살표 함수</b></li>
<li><span>객체 안에서 <code>this</code>를 쓴다</span><b><code>function</code>. 화살표에는 자기 <code>this</code>가 없다</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>JavaScript는 <b>자유로운 만큼 스스로 지켜야</b> 한다.</p>
<ol>
<li><span>값이 언제 바뀔지 모른다</span><b><code>const</code>로 시작한다</b></li>
<li><span>클래스를 만들기에는 작은 묶음이다</span><b><code>{ }</code>로 바로 만든다</b></li>
<li><span>넘겨 줄 함수가 길다</span><b>화살표로 줄인다</b></li>
<li><span>함수가 없다고 에러가 난다</span><b>변수에 담은 함수를 먼저 부르지 않았는지 본다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>typeof []</code>는 무엇일까?</span></summary><p><code>object</code>다. 배열인지 알고 싶으면 <code>Array.isArray(값)</code>을 쓴다.</p></details>
<details><summary><span><code>const menu = '치킨'; menu = '피자';</code>는?</span></summary><p>에러가 난다. <code>const</code>는 다른 값을 다시 넣을 수 없다.</p></details>
<details><summary><span><code>() =&gt; { 10 }</code>을 부르면 무엇이 나올까?</span></summary><p><code>undefined</code>다. <code>{ }</code>를 썼는데 <code>return</code>이 없다.</p></details>
</div>

함수를 넘겨 주면 무엇이 편해지는지는 [배열을 다루는 글]({{ site.baseurl }}{% post_url 2026-11-18-js-array-map-filter-spread %})에서 이어진다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>스코프</b>: 변수를 어디까지 쓸 수 있는지. <code>let</code>과 <code>const</code>는 중괄호 안에서만 산다.</li>
<li><b>클로저</b>: 함수가 만들어질 때 옆에 있던 변수를 기억하는 성질.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://developer.mozilla.org/ko/docs/Web/JavaScript/Guide/Functions">MDN 함수 안내서</a></li>
<li><a href="https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Statements/const">MDN const</a></li>
</ul>
</section>
