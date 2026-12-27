---
layout: post
title: "Vite로 React 시작하기, 화면을 조각으로 나누기"
date: 2026-11-24 20:00:00 +0900
categories: [개념]
area: react
tags: [React, Vite, Component]
snippet: |
  npm create vite@latest
  npm install
  npm run dev
look: new
---

HTML 파일 하나에 React를 불러와 쓰니 화면이 늘수록 파일도 길어졌다. 파일을 나누고, 저장하면 바로 바뀌는 화면을 보려면 **개발용 서버**가 필요하다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>브라우저는 JSX를 모른다. 누군가 <b>바꿔 주고</b>, 나눠 둔 파일을 <b>이어 줘야</b> 한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>npm create vite@latest 이름</code>으로 만들고 <code>npm run dev</code>로 켠다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>npm</b>은 라이브러리를 가져오는 도구, <b>Vite</b>는 코드를 바꾸고 서버를 켜 주는 도구다. Spring으로 치면 둘이 합쳐 Gradle 자리다.</dd></div>
</dl>

## Node.js, npm, Vite는 각각 뭘까?

셋 다 화면에 보이는 것이 아니다. **개발하는 내 컴퓨터**에서 일하는 도구다.

<div class="tools">
<div class="tool"><p class="tool-name"><b>Node.js</b><span>실행 프로그램</span></p><dl>
<div><dt>무엇</dt><dd>JavaScript를 <b>브라우저 밖에서</b> 실행해 주는 프로그램. Java로 치면 JVM 자리다.</dd></div>
<div><dt>왜</dt><dd>JavaScript는 원래 브라우저 안에서만 움직였다. npm과 Vite도 JavaScript로 만든 것이라 Node.js가 있어야 돌아간다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>React 개발을 시작할 때 <b>가장 먼저</b> 설치한다.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>npm</b><span>명령어 도구</span></p><dl>
<div><dt>무엇</dt><dd>라이브러리를 내려받아 주는 도구. Node.js를 설치하면 함께 온다.</dd></div>
<div><dt>왜</dt><dd>필요한 라이브러리를 하나씩 찾아 받고 버전을 맞추기는 어렵다. <code>package.json</code>에 적어 두면 한 번에 받는다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>라이브러리를 더할 때, 다른 사람의 프로젝트를 받아 처음 켤 때.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>Vite</b><span>개발 도구 5173</span></p><dl>
<div><dt>무엇</dt><dd>JSX를 브라우저가 아는 코드로 바꾸고, <b>개발하는 동안 쓸 서버</b>를 켜 준다.</dd></div>
<div><dt>왜</dt><dd>브라우저는 JSX를 모른다. 고칠 때마다 직접 바꾸고 새로고침하는 일도 없애 준다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>화면을 만들면서 바로 확인할 때는 <code>npm run dev</code>, 배포할 파일을 만들 때는 <code>npm run build</code>.</dd></div>
</dl></div>
</div>

사용자에게는 Vite가 가지 않는다. `build`로 만든 HTML, CSS, JavaScript 파일만 간다.

## 명령 한 줄에 무슨 뜻이 있을까?

<figure class="fig">
<div class="flow"><span class="node">npm <small>도구</small></span><span class="node">create <small>만들어 줘</small></span><span class="node key">vite@latest <small>최신 Vite로</small></span><span class="node">component-app <small>프로젝트 이름</small></span></div>
</figure>

<p class="code-file"><b>터미널</b></p>

```bash
npm create vite@latest component-app    # React, JavaScript를 고른다
cd component-app
npm install                             # 필요한 라이브러리를 내려받는다
npm run dev                             # 서버를 켠다. 끌 때는 Ctrl + C
```

`localhost:5173`에 들어가면 화면이 나온다. 코드를 저장하면 새로고침하지 않아도 바뀐다.

<div class="note stuck"><b>Port 5173 is in use</b><p>이미 켜 둔 서버가 있어서 Vite가 <b>5174</b>로 옮겨 켰다는 뜻이다. 에러가 아니다. 터미널에 나온 주소로 들어가면 된다. 5173으로 계속 보고 있으면 <b>예전 프로젝트</b>가 보인다.</p></div>

### 받은 폴더에는 무엇이 있을까?

| 파일 | 하는 일 | Spring으로 치면 |
|---|---|---|
| `package.json` | 필요한 라이브러리와 명령어 목록 | `build.gradle` |
| `node_modules` | 내려받은 라이브러리가 쌓이는 곳 | Gradle이 받아 둔 파일 |
| `index.html` | 빈 `div#root` 하나가 있는 화면 | |
| `src/main.jsx` | `App`을 `root`에 넣는 시작점 | `main` 메서드 |
| `src/App.jsx` | 가장 바깥 컴포넌트 | |

<div class="note"><b>clone했더니 실행이 안 된다면</b><p><code>node_modules</code>는 너무 커서 Git에 올리지 않는다(<code>.gitignore</code>). 받은 사람은 먼저 <code>npm install</code>을 해야 한다. <code>package.json</code>을 보고 똑같이 내려받는다.</p></div>

## 화면을 조각으로 나눈다

네이버 첫 화면을 파일 하나에 쓴다고 생각해 보자. 메뉴 하나를 고치려고 수천 줄을 뒤져야 한다. React에서는 화면을 **컴포넌트**라는 조각으로 나눈다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>App.jsx</small><div class="flow down"><span class="node">Header</span><span class="node">NavBar</span><i class="ar">↓</i><span class="node key">Content</span><i class="ar">↓</i><span class="node">Footer</span></div><ul class="chk"><li class="y">조각을 모아 한 화면을 만든다</li></ul></div>
<div class="pane"><small>조각 하나하나</small><div class="flow"><span class="node key">Header.jsx</span><span class="node key">NavBar.jsx</span><span class="node key">Content.jsx</span></div><ul class="chk"><li class="y">고칠 곳만 연다. 다른 화면에서도 쓴다</li></ul></div>
</div>
</figure>

<p class="code-file"><b>App.jsx</b> <span>조각을 모으는 가장 바깥 컴포넌트</span></p>

```jsx
import Header from './Header';
import NavBar from './NavBar';
import Content from './Content';

function App() {
    return (
        <>
            <Header />
            <NavBar />
            <Content />
        </>
    );
}
export default App;
```

컴포넌트는 특별한 것이 아니다. **화면을 돌려주는 함수**다. 만든 함수를 `<Header />`처럼 태그로 쓴다.

### 꼭 지켜야 할 약속

<figure class="fig">
<div class="cards n3">
<div class="card"><h4>이름은 대문자로</h4><p><code>&lt;header /&gt;</code>는 HTML 태그로 읽고, <code>&lt;Header /&gt;</code>는 내가 만든 컴포넌트로 읽는다.</p></div>
<div class="card"><h4>하나로 감싼다</h4><p><code>return</code>은 하나만 돌려줄 수 있다. 태그가 둘이면 감싸야 한다.</p></div>
<div class="card"><h4>값은 { } 안에</h4><p><code>&lt;h1&gt;{name}&lt;/h1&gt;</code>. 중괄호 안에는 JavaScript를 쓴다.</p></div>
</div>
</figure>

<div class="note"><b>빈 태그 <>는 뭘까?</b><p>감싸려고 <code>div</code>를 자꾸 넣으면 뜻 없는 <code>div</code>가 쌓이고 <a href="{{ site.baseurl }}{% post_url 2026-09-08-css-flexbox-justify-align %}">flex나 grid</a> 배치도 틀어진다. <code>&lt;&gt;</code>(Fragment)는 묶기만 하고 <b>화면에는 아무것도 남기지 않는다</b>.</p></div>

<div class="choose"><b>언제 컴포넌트로 나눌까</b><ul>
<li><span>같은 모양을 두 번 이상 쓴다</span><b>나눈다</b></li>
<li><span>한 파일이 길어 찾기 어렵다</span><b>맡은 일대로 나눈다</b></li>
<li><span>한 번만 쓰는 짧은 문구</span><b>그냥 둔다</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>Vite가 <b>바꾸고 켜 주고</b>, 우리는 화면을 <b>조각으로 나눠</b> 모은다.</p>
<ol>
<li><span>브라우저가 JSX를 모른다</span><b>Vite가 바꿔 준다</b></li>
<li><span>받은 프로젝트가 안 켜진다</span><b><code>npm install</code>부터 한다</b></li>
<li><span>화면 파일이 너무 길다</span><b>컴포넌트로 나눈다</b></li>
<li><span>감싸는 <code>div</code>가 쌓인다</span><b><code>&lt;&gt;</code>로 묶는다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>function menu() { return &lt;p&gt;메뉴&lt;/p&gt;; }</code>를 <code>&lt;menu /&gt;</code>로 쓰면?</span></summary><p>HTML 태그로 읽어서 내 컴포넌트가 안 나온다. 이름을 <code>Menu</code>로 바꾼다.</p></details>
<details><summary><span><code>node_modules</code>를 지워도 될까?</span></summary><p>된다. <code>npm install</code>을 하면 다시 생긴다.</p></details>
</div>

조각에 서로 다른 값을 넣고, 눌렀을 때 바뀌게 하는 방법은 [props와 state]({{ site.baseurl }}{% post_url 2026-11-25-react-component-props-state %})에서 이어진다.

<section class="after">
<h2>참고 자료</h2>
<ul>
<li><a href="https://ko.vite.dev/guide/">Vite 시작하기</a></li>
<li><a href="https://ko.react.dev/learn/your-first-component">React: 첫 번째 컴포넌트</a></li>
</ul>
</section>
