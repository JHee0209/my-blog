---
layout: post
title: "변수를 바꿨는데 화면은 왜 그대로일까? props와 state"
date: 2026-11-25 20:00:00 +0900
categories: [개념]
area: react
tags: [React, useState, props]
snippet: |
  const [count, setCount] = useState(0);
  setCount(count + 1);
look: new
---

`let count = 0`을 만들고 버튼을 누르면 `count++`을 하게 했다. 콘솔에는 1, 2, 3이 찍히는데 화면은 계속 0이다. React는 왜 모른 척할까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>React는 보통 변수가 바뀌어도 <b>모른다</b>. 바뀌었다고 알려 줘야 화면을 다시 그린다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>const [count, setCount] = useState(0)</code>로 만들고, 바꿀 때는 <code>setCount(새 값)</code>을 부른다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>props</b>는 부모가 <b>준 값</b>이라 못 바꾸고, <b>state</b>는 내가 <b>가진 값</b>이라 바꿀 수 있다.</dd></div>
</dl>

## 화면은 누가 정할까?

Spring으로 만든 메뉴 화면에서는 서버가 HTML까지 만들었다. React를 쓰면 일을 나눈다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>전에는</small><div class="flow"><span class="node">Spring <small>데이터 + HTML</small></span><i class="ar">→</i><span class="node">브라우저</span></div><ul class="chk"><li class="y">서버가 화면까지 정한다</li></ul></div>
<div class="pane good"><small>이제는</small><div class="flow"><span class="node">Spring <small>데이터만 JSON으로</small></span><i class="ar">→</i><span class="node key">React <small>화면을 만든다</small></span><i class="ar">→</i><span class="node">브라우저</span></div><ul class="chk"><li class="y">서버는 데이터, 프론트는 화면</li></ul></div>
</div>
</figure>

그래서 서버의 컨트롤러는 [`@RestController`]({{ site.baseurl }}{% post_url 2026-11-04-spring-jpa-mini-project-menu %})가 된다. 받은 데이터를 **들고 있다가 화면으로 바꾸는 일**이 React의 몫이다. 이때 쓰는 것이 props와 state다.

## props: 부모가 주는 값

카드 모양은 같은데 안의 글자만 다르다면, 모양은 하나만 만들고 글자는 밖에서 준다.

<p class="code-file"><b>MenuList.jsx</b> <span>같은 카드에 다른 값</span></p>

```jsx
function MenuCard({ name, price }) {          // 받는다
    return <li>{name} : {price}원</li>;
}

function MenuList() {
    return (
        <ul>
            <MenuCard name="떡볶이" price={9000} />
            <MenuCard name="김치찜" price={8000} />
        </ul>
    );
}
```

함수의 **매개변수**라고 생각하면 된다. 받은 쪽에서 `price = 0`으로 바꾸지 않는다. 값은 **위에서 아래로만** 내려온다.

## state: 바뀌면 화면도 바뀌는 값

<figure class="fig">
<div class="duo">
<div class="pane"><small>let count</small><div class="flow"><span class="node">count++</span><i class="ar x">→</i><span class="node off">화면은 그대로</span></div><span class="big bad">React가 모른다</span></div>
<div class="pane good"><small>useState</small><div class="flow"><span class="node">setCount(1)</span><i class="ar">→</i><span class="node">React가 안다</span><i class="ar">→</i><span class="node key">함수를 다시 실행</span><i class="ar">→</i><span class="node">화면이 1</span></div><span class="big ok">바꿔 달라고 부탁하는 방식이다</span></div>
</div>
</figure>

<p class="code-file"><b>Counter.jsx</b> <span>누르면 올라가는 숫자</span></p>

```jsx
import { useState } from 'react';

function Counter() {
    const [count, setCount] = useState(0);    // [지금 값, 바꾸는 함수] = 처음 값
    return <button onClick={() => setCount(count + 1)}>{count}번</button>;
}
```

React가 화면을 다시 그린다는 것은 **컴포넌트 함수를 처음부터 다시 실행한다**는 뜻이다. 그래서 `let count = 0`은 다시 0이 된다. `useState`의 값은 React가 따로 보관해 두었다가 돌려준다.

<div class="note stuck"><b>onClick={setCount(count + 1)}이라고 쓰면</b><p>누르지도 않았는데 실행된다. 괄호를 붙이면 "<b>지금 불러라</b>"가 되기 때문이다. 화면을 그릴 때마다 값을 바꾸고, 바뀌었으니 또 그려서 "Too many re-renders" 에러가 난다. <code>() =&gt; setCount(count + 1)</code>처럼 <b>함수를 넘겨야</b> 누를 때 실행된다.</p></div>

### 배열과 객체는 새로 만들어 넣는다

<p class="code-file"><b>MenuBoard.jsx</b> <span>목록에 하나 더하기</span></p>

```jsx
const [menus, setMenus] = useState(['떡볶이']);

menus.push('순대');               // 안 된다. 화면이 그대로다
setMenus([...menus, '순대']);     // 된다. 새 배열을 준다
```

React는 **같은 배열인지**만 본다. 안에 무엇을 넣어도 같은 배열이면 "안 바뀌었네" 하고 넘어간다. 그래서 [`...`으로 펼쳐]({{ site.baseurl }}{% post_url 2026-11-18-js-array-map-filter-spread %}) 새 배열을 만든다. 객체도 `{ ...user, name: '새 이름' }`으로 바꾼다.

## 목록은 map으로 그린다

<p class="code-file"><b>MenuBoard.jsx</b> <span>데이터 개수만큼 카드 만들기</span></p>

```jsx
<ul>
    {menus.map(menu => (
        <MenuCard key={menu.id} name={menu.name} price={menu.price} />
    ))}
</ul>
```

`key`는 **이름표**다. 목록 중간에 하나가 빠졌을 때 누가 빠졌는지 알아보는 데 쓴다. 순서 번호(`index`)를 쓰면 하나를 지웠을 때 뒤의 번호가 모두 밀려 엉뚱한 줄과 짝지어진다. 그래서 DB의 번호처럼 **안 바뀌는 값**을 쓴다.

<div class="choose"><b>이 값은 어디에 둘까</b><ul>
<li><span>부모가 정해서 준다</span><b>props</b></li>
<li><span>누르거나 입력하면 바뀌고 화면에 보인다</span><b>state</b></li>
<li><span>다른 값으로 계산할 수 있다(총합, 개수)</span><b>그냥 변수. 다시 그릴 때마다 계산된다</b></li>
<li><span>두 컴포넌트가 함께 쓴다</span><b><b>공통 부모</b>의 state로 올리고 props로 내려 준다</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>값이 바뀌면 화면이 바뀐다. 단, <b>바뀌었다고 알려 줬을 때만</b>.</p>
<ol>
<li><span>변수를 바꿨는데 화면이 그대로다</span><b><code>useState</code>로 만들고 <code>set…</code>으로 바꾼다</b></li>
<li><span>배열에 넣었는데 안 보인다</span><b><code>[...배열, 새 값]</code>으로 새로 만든다</b></li>
<li><span>같은 카드를 여러 번 쓴다</span><b>달라지는 값만 props로 준다</b></li>
<li><span><code>key</code> 경고가 뜬다</span><b>안 바뀌는 번호를 넣는다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>자식이 받은 <code>price</code>를 바꾸고 싶다면?</span></summary><p>직접 못 바꾼다. 부모가 바꾸는 함수를 props로 함께 내려 주고, 자식은 그 함수를 부른다.</p></details>
<details><summary><span><code>setCount(count + 1)</code> 바로 다음 줄에서 <code>count</code>를 출력하면?</span></summary><p>아직 옛날 값이다. 새 값은 다음에 다시 그릴 때 들어온다.</p></details>
</div>

서버에서 데이터를 가져와 state에 넣는 때를 정하는 것이 [`useEffect`]({{ site.baseurl }}{% post_url 2026-11-26-react-useeffect-api-call %})다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>상태 끌어올리기</b>: 두 컴포넌트가 함께 쓰는 값을 공통 부모로 옮긴다.</li>
<li><b>Context</b>: 여러 층을 건너 값을 내려 줄 때 쓴다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://ko.react.dev/learn/state-a-components-memory">React: State</a></li>
<li><a href="https://ko.react.dev/learn/updating-arrays-in-state">React: 배열 State 바꾸기</a></li>
</ul>
</section>
