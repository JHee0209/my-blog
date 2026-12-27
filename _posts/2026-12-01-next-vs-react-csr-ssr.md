---
layout: post
title: "React와 Next, 언제 무엇을 쓸까?"
date: 2026-12-01 20:00:00 +0900
categories: [개념]
area: react
tags: [Next, SSR, SEO]
snippet: |
  app/
  ├── page.tsx
  └── menus/
      └── page.tsx
look: new
---

React로 만든 페이지에서 "페이지 소스 보기"를 하면 `<div id="root"></div>`뿐이다. 글이 하나도 없다. 검색 로봇이 이걸 보면 무슨 사이트인지 알 수 있을까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>React만 쓰면 <b>빈 HTML</b>이 먼저 간다. 검색에 잘 안 잡히고, 첫 화면이 늦게 보일 수 있다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>npx create-next-app@latest</code>로 만들고, <code>app</code> 폴더 안에 폴더를 만들면 그것이 주소가 된다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>React는 필요할 때 부르는 <b>라이브러리</b>, Next는 정해진 틀에 내 코드를 넣는 <b>프레임워크</b>다.</dd></div>
</dl>

## 화면을 어디에서 만들까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>CSR: 브라우저가 만든다 (React)</small><div class="flow down"><span class="node off">빈 HTML 도착</span><i class="ar">↓</i><span class="node">JavaScript를 받는다</span><i class="ar">↓</i><span class="node">화면을 만든다</span></div><ul class="chk"><li class="y">서버는 할 일이 적다</li><li class="y">한번 열리면 화면 이동이 부드럽다</li></ul></div>
<div class="pane good"><small>SSR: 서버가 만든다 (Next)</small><div class="flow down"><span class="node key">글이 채워진 HTML 도착</span><i class="ar">↓</i><span class="node">JavaScript를 받는다</span><i class="ar">↓</i><span class="node">버튼이 움직인다</span></div><ul class="chk"><li class="y">글이 바로 보인다</li><li class="y">서버가 요청마다 일한다</li></ul></div>
</div>
</figure>

조립 가구와 완제품의 차이다. CSR은 부품을 받아 **우리 집에서 조립**하고, SSR은 **다 만든 것**을 받는다.

Thymeleaf도 서버에서 HTML을 채워 보냈다. SSR은 새로운 것이 아니다. 다른 점은 Next는 첫 화면만 그렇게 하고, 그다음 이동은 React처럼 부드럽게 한다는 것이다.

## 검색에는 왜 유리할까?

검색 로봇은 HTML을 읽어 어떤 사이트인지 정리해 둔다. 글이 채워져 있으면 바로 읽는다. 비어 있으면 JavaScript까지 실행해 봐야 안다. 구글은 실행해 보기도 하지만 늦어질 수 있고, 카카오톡 링크 미리보기처럼 실행하지 않는 곳도 많다. 검색에 잘 나오게 하는 일을 **SEO**라고 부른다.

## 라이브러리와 프레임워크는 뭐가 다를까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>라이브러리: React</small><div class="flow"><span class="node key">내 코드</span><i class="ar">필요할 때 부른다 →</i><span class="node">React</span></div><ul class="chk"><li class="y">주소 나누기, 서버는 내가 골라 붙인다</li></ul></div>
<div class="pane"><small>프레임워크: Next</small><div class="flow"><span class="node key">Next</span><i class="ar">정해진 때 부른다 →</i><span class="node">내 코드</span></div><ul class="chk"><li class="y">정해진 자리에 파일을 두면 알아서 부른다</li></ul></div>
</div>
</figure>

[Spring]({{ site.baseurl }}{% post_url 2026-10-26-spring-ioc-container-di %})도 프레임워크다. `@Controller`를 붙여 두면 Spring이 알아서 불렀다. Next에서는 **정해진 이름의 파일**을 두면 Next가 부른다.

<p class="code-file"><b>app 폴더</b> <span>폴더가 곧 주소가 된다</span></p>

```text
app/
├── layout.tsx            모든 페이지를 감싸는 틀
├── page.tsx              /
├── menus/
│   ├── page.tsx          /menus
│   └── [id]/
│       └── page.tsx      /menus/3
```

React만 쓰면 주소를 나누는 라이브러리를 따로 넣어야 한다.

<p class="code-file"><b>app/menus/page.tsx</b> <span>서버에서 데이터를 받아 채운다</span></p>

```tsx
export default async function MenusPage() {
    const res = await fetch('http://localhost:8080/menus');
    const menus: { id: number; name: string }[] = await res.json();
    return <ul>{menus.map(menu => <li key={menu.id}>{menu.name}</li>)}</ul>;
}
```

[`useEffect`]({{ site.baseurl }}{% post_url 2026-11-26-react-useeffect-api-call %})도 `useState`도 없다. **서버에서 미리** 데이터를 받아 채운 뒤 보내기 때문이다.

<div class="note stuck"><b>useState를 썼더니 에러가 난다</b><p>Next의 컴포넌트는 기본이 <b>서버에서</b> 실행된다. 서버에는 누를 버튼이 없으니 <code>useState</code>, <code>onClick</code>을 못 쓴다. 누르고 바뀌는 조각에는 파일 맨 위에 <code>"use client"</code>를 적는다. 페이지 전체가 아니라 <b>그 조각만</b> 떼어 붙이는 것이 좋다.</p></div>

<div class="choose"><b>React와 Next, 무엇을 고를까</b><ul>
<li><span>회사 안에서만 쓰는 관리자 화면</span><b>React. 검색될 일이 없다</b></li>
<li><span>로그인해야 보이는 도구</span><b>React로 충분하다</b></li>
<li><span>검색으로 사람이 들어와야 하는 서비스</span><b>Next</b></li>
<li><span>글, 상품처럼 링크를 공유하는 페이지</span><b>Next</b></li>
</ul></div>

<div class="note"><b>Next는 항상 서버에서 만들까?</b><p>아니다. 소개 페이지처럼 안 바뀌는 화면은 <b>빌드할 때 한 번</b> 만들어 두고 계속 쓴다(SSG). 그래서 Next는 빌드가 오래 걸리는 대신 열 때는 빠르다. 페이지마다 방법을 고를 수 있다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p><b>어디에서 화면을 만드느냐</b>가 다르다.</p>
<ol>
<li><span>검색에 안 나온다</span><b>서버에서 HTML을 채워 보낸다</b></li>
<li><span>첫 화면이 비어 보인다</span><b>SSR이나 SSG로 만든다</b></li>
<li><span>주소마다 설정이 필요하다</span><b>Next는 폴더가 주소가 된다</b></li>
<li><span>버튼이 필요한 조각이다</span><b><code>"use client"</code>를 적는다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>Next를 쓰면 React를 몰라도 될까?</span></summary><p>아니다. Next는 React 위에서 돈다. 컴포넌트와 props를 똑같이 쓴다.</p></details>
<details><summary><span>회사 직원만 쓰는 재고 관리 화면은 무엇이 어울릴까?</span></summary><p>React다. 검색에 나올 필요가 없고 서버를 더 둘 이유도 적다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>하이드레이션</b>: 서버가 보낸 HTML에 JavaScript를 붙여 버튼이 움직이게 하는 일.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://nextjs.org/docs/app">Next.js 문서</a></li>
<li><a href="https://ko.react.dev/reference/rsc/use-client">React: use client</a></li>
</ul>
</section>
