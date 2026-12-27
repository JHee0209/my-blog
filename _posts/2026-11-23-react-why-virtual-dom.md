---
layout: post
title: "React는 왜 쓸까? 화면이 그려지는 순서부터"
date: 2026-11-23 20:00:00 +0900
categories: [개념]
area: react
tags: [React, DOM, JSX]
snippet: |
  ReactDOM
    .createRoot(root)
    .render(<h1>안녕하세요!</h1>);
look: new
---

좋아요를 누르면 숫자가 1 오른다. HTML과 JavaScript만으로도 된다. 그런데 화면 곳곳이 계속 바뀌는 페이지라면 이야기가 달라진다. React는 어떤 불편을 덜어 줄까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>직접 바꾸면 <b>어느 태그를 어떻게 고칠지</b> 모두 적어야 하고, 고칠 때마다 브라우저가 화면을 다시 계산한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>"값이 이러면 화면은 이렇다"를 적은 <b>컴포넌트</b>를 만들고 <code>root</code>에 넣는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>JavaScript는 <b>바꾸는 방법</b>을, React는 <b>바뀐 결과</b>를 적는다. 어디가 달라졌는지는 React가 찾는다.</dd></div>
</dl>

## 브라우저는 화면을 어떻게 그릴까?

<figure class="fig">
<div class="flow"><span class="node">HTML <small>DOM 트리</small></span><span class="node">CSS <small>CSSOM 트리</small></span><i class="ar">→</i><span class="node">렌더 트리 <small>둘을 합친다</small></span><i class="ar">→</i><span class="node key">Layout <small>자리와 크기 계산</small></span><i class="ar">→</i><span class="node key">Paint <small>색칠</small></span></div>
<figcaption>집으로 치면 뼈대(HTML)와 꾸밈(CSS)을 합쳐, 가구 자리를 정하고, 칠을 한다.</figcaption>
</figure>

태그를 하나 바꾸면 뒤쪽 단계를 **다시** 한다. 글자 하나면 금방이다. 하지만 목록 100줄을 한 줄씩 고치면서 중간중간 크기까지 물어보면, 자리 계산을 그만큼 반복해서 화면이 버벅인다.

## React는 무엇을 다르게 할까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>직접 바꾸기</small><div class="flow down"><span class="node">값이 바뀐다</span><i class="ar">↓</i><span class="node">태그를 찾는다</span><i class="ar">↓</i><span class="node">하나씩 고친다</span></div><span class="big bad">고칠 곳을 내가 모두 기억해야 한다</span></div>
<div class="pane good"><small>React</small><div class="flow down"><span class="node">값이 바뀐다</span><i class="ar">↓</i><span class="node">새 화면을 종이에 그린다</span><i class="ar">↓</i><span class="node key">달라진 곳만 옮긴다</span></div><span class="big ok">나는 완성된 모습만 적는다</span></div>
</div>
</figure>

"종이"가 **가상 DOM**이다. 진짜 화면이 아니라 화면의 모양을 적어 둔 JavaScript 객체다. 이전 종이와 새 종이를 비교해서 **달라진 부분만** 진짜 화면에 옮긴다.

<div class="note"><b>가상 DOM이라서 무조건 빠를까?</b><p>아니다. 비교하는 일도 시간이 든다. 태그 하나만 바꾼다면 직접 고치는 쪽이 더 빠르다. 좋은 점은 <b>고칠 곳을 일일이 찾지 않아도</b> 충분히 빠르게 바꿔 준다는 것이다.</p></div>

## 똑같은 화면을 두 방법으로

<p class="code-file"><b>직접 바꾸기</b> <span>순수 JavaScript</span></p>

```javascript
let count = 0;
const button = document.querySelector('#like');
button.addEventListener('click', () => {
    count++;
    button.textContent = `좋아요 ${count}`;       // 어디를 어떻게 바꿀지 적는다
});
```

<p class="code-file"><b>결과만 적기</b> <span>React</span></p>

```jsx
function Like() {
    const [count, setCount] = useState(0);
    return <button onClick={() => setCount(count + 1)}>좋아요 {count}</button>;
}
```

위에서는 숫자를 보여 주는 곳이 세 군데로 늘면 `textContent`도 세 줄이 된다. 아래에서는 `{count}`를 쓴 곳이 **알아서 모두** 바뀐다.

## React는 어떻게 시작할까?

처음에는 HTML 파일 하나에서 해 봤다. 태그를 만드는 함수가 `React.createElement`다.

<p class="code-file"><b>01_createElement.html</b> <span>React가 그릴 자리와 코드</span></p>

```html
<div id="root"></div>
<script>
    const title = React.createElement('h1', { className: 'test' }, '안녕하세요!');
    ReactDOM.createRoot(document.getElementById('root')).render(title);
</script>
```

HTML에는 빈 `div`만 있고, 그 안은 모두 React가 채운다. 그런데 태그가 겹치면 `createElement` 안에 `createElement`가 들어가 읽기 어렵다. 그래서 HTML처럼 쓰는 문법이 있다.

| `createElement` | JSX |
|---|---|
| `React.createElement('h1', { className: 'test' }, '안녕하세요!')` | `<h1 className="test">안녕하세요!</h1>` |

**JSX**는 HTML처럼 생겼지만 JavaScript다. 실행되기 전에 왼쪽 모양으로 바뀐다. 그래서 `class`가 아니라 `className`이다. `class`는 JavaScript에서 이미 다른 뜻으로 쓰는 말이다.

<div class="choose"><b>React를 쓸까, 말까</b><ul>
<li><span>글과 사진이 거의 안 바뀌는 소개 페이지</span><b>HTML, CSS면 된다</b></li>
<li><span>버튼 몇 개만 움직인다</span><b>JavaScript로 충분하다</b></li>
<li><span>한 값이 바뀌면 여러 곳이 함께 바뀐다</span><b>React</b></li>
<li><span>같은 모양의 카드와 버튼을 여러 화면에서 쓴다</span><b>React</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p><b>바꾸는 방법</b> 대신 <b>바뀐 모습</b>을 적으면, React가 달라진 곳만 고친다.</p>
<ol>
<li><span>고칠 태그를 모두 찾아야 한다</span><b>값만 바꾼다</b></li>
<li><span>조금 바뀌어도 화면을 다시 계산한다</span><b>달라진 부분만 모아서 옮긴다</b></li>
<li><span><code>createElement</code>가 겹쳐 읽기 어렵다</span><b>JSX로 쓴다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>가상 DOM은 진짜 화면일까?</span></summary><p>아니다. 화면의 모양을 적어 둔 JavaScript 객체다.</p></details>
<details><summary><span>JSX에서 <code>&lt;h1 class="title"&gt;</code>이라고 쓰면 왜 안 될까?</span></summary><p>JSX는 JavaScript라서 <code>class</code>가 이미 다른 뜻이다. <code>className</code>을 쓴다.</p></details>
</div>

HTML 파일 하나로는 화면이 늘어날수록 힘들어진다. 다음 글에서 [개발용 서버]({{ site.baseurl }}{% post_url 2026-11-24-react-vite-jsx-component %})를 만든다.

<section class="after">
<h2>참고 자료</h2>
<ul>
<li><a href="https://ko.react.dev/learn/render-and-commit">React: 렌더링하고 반영하기</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path">MDN 브라우저가 화면을 그리는 과정</a></li>
</ul>
</section>
