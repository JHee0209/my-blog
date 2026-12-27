---
layout: post
title: "useEffect로 데이터 가져오기, 언제 실행될까?"
date: 2026-11-26 20:00:00 +0900
categories: [개념]
area: react
tags: [React, useEffect, API]
snippet: |
  useEffect(() => {
    load();
  }, []);
look: new
---

화면을 열면 포켓몬 목록을 서버에서 받아 와야 한다. 컴포넌트 안에 바로 `fetch`를 썼더니 요청이 끝없이 나간다. 한 번만 부르려면 어떻게 할까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>컴포넌트 함수는 <b>그릴 때마다 처음부터</b> 실행된다. 그 안에 요청을 바로 쓰면 그릴 때마다 나간다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>useEffect(() =&gt; { 할 일 }, [지켜볼 값])</code>으로 <b>화면이 그려진 뒤에</b> 할 일을 맡긴다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>두 번째 칸이 <b>없으면</b> 매번, <b><code>[]</code></b> 이면 처음 한 번, <b><code>[값]</code></b> 이면 그 값이 바뀔 때마다.</dd></div>
</dl>

## 요청이 왜 끝없이 나갔을까?

<figure class="fig">
<div class="flow"><span class="node">그린다</span><i class="ar">→</i><span class="node">요청한다</span><i class="ar">→</i><span class="node">받아서 setState</span><i class="ar">→</i><span class="node key">다시 그린다</span><i class="ar">→</i><span class="node off">또 요청한다</span></div>
<figcaption>받은 데이터를 state에 넣으면 다시 그리고, 다시 그리면 또 요청한다.</figcaption>
</figure>

`useEffect`에 넣으면 그리는 일과 떨어뜨려 놓을 수 있다.

<figure class="fig">
<div class="pane good"><small>useEffect로 요청하기</small><div class="flow down"><span class="node key">빈 화면부터 그린다</span><i class="ar">↓</i><span class="node">요청한다</span><i class="ar">↓</i><span class="node">데이터가 오면 채운다</span></div><span class="big ok">답이 늦어도 화면이 멈추지 않는다</span></div>
</figure>

음식이 나올 때까지 손님을 문밖에 세워 두지 않고, 먼저 자리에 앉히는 것과 같다.

## 두 번째 칸이 언제 실행할지 정한다

<p class="code-file"><b>EffectTest.jsx</b> <span>세 가지 비교</span></p>

```jsx
useEffect(() => {
    console.log("그릴 때마다");
});

useEffect(() => {
    console.log("처음 나타날 때 한 번");
}, []);

useEffect(() => {
    console.log("count가 바뀔 때");
}, [count]);
```

버튼은 `count`를, 입력칸은 `text`를 바꾼다. 무엇이 찍히는지 비교해 봤다.

| 한 일 | 없음 | `[]` | `[count]` |
|---|---|---|---|
| 처음 화면이 열렸다 | 찍힘 | 찍힘 | 찍힘 |
| `count`를 올렸다 | 찍힘 | | 찍힘 |
| 입력칸에 글자를 썼다 | **찍힘** | | |

맨 왼쪽은 메뉴와 상관없는 글자를 쳐도 메뉴를 다시 부른다. 그래서 두 번째 칸을 빠뜨리지 않는다. 이 칸을 **의존성 배열**이라고 부른다.

<div class="choose"><b>두 번째 칸에 무엇을 넣을까</b><ul>
<li><span>화면을 열 때 목록을 가져온다</span><b><code>[]</code></b></li>
<li><span>검색어가 바뀔 때마다 다시 찾는다</span><b><code>[keyword]</code></b></li>
<li><span>고른 번호의 상세 정보를 가져온다</span><b><code>[id]</code></b></li>
</ul></div>

<div class="note"><b>글자를 칠 때마다 요청하면</b><p>"피카츄"를 치는 동안 요청이 여러 번 나간다. 서버가 그만큼 힘들다. 바로바로 보여 줄 필요가 있을 때만 쓰고, 쓰더라도 <b>입력이 잠깐 멈췄을 때</b> 보내도록 늦춘다(디바운스).</p></div>

## 데이터를 가져와 보자

<p class="code-file"><b>PokemonList.jsx</b> <span>화면이 열리면 목록 받아 오기</span></p>

```jsx
function PokemonList() {
    const [pokemons, setPokemons] = useState([]);      // 처음에는 빈 목록
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=20');
                if (!res.ok) throw new Error(res.status);
                const data = await res.json();
                setPokemons(data.results);             // 넣으면 다시 그린다
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);                                            // 처음 한 번만

    if (loading) return <p>불러오는 중…</p>;
    return <ul>{pokemons.map(p => <li key={p.name}>{p.name}</li>)}</ul>;
}
```

`await`는 "답이 올 때까지 이 **함수 안에서** 기다린다"는 뜻이다. 화면은 멈추지 않는다. `useEffect`에 넘기는 함수 자체에는 `async`를 붙일 수 없어서 안에 함수를 하나 만들어 불렀다.

<div class="note stuck"><b>fetch는 404여도 성공으로 본다</b><p>주소가 틀려 404가 와도 <code>catch</code>로 가지 않는다. <code>fetch</code>는 <b>답이 오기만 하면</b> 성공이다. 그래서 <code>res.ok</code>를 꼭 본다.</p></div>

## 숨겼는데 왜 계속 돌고 있을까?

시계를 보여 주는 컴포넌트를 버튼으로 껐다. 화면에서는 사라졌는데 콘솔에는 `tick`이 계속 찍혔다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>정리하지 않으면</small><div class="flow down"><span class="node">시계가 사라진다</span><i class="ar">↓</i><span class="node off">타이머는 계속 돈다</span></div><span class="big bad">켰다 껐다 할 때마다 하나씩 쌓인다</span></div>
<div class="pane good"><small>정리하면</small><div class="flow down"><span class="node">시계가 사라진다</span><i class="ar">↓</i><span class="node key">clearInterval</span><i class="ar">↓</i><span class="node">멈춘다</span></div></div>
</div>
</figure>

<p class="code-file"><b>Timer.jsx</b> <span>시작한 것은 끝까지 치운다</span></p>

```jsx
useEffect(() => {
    const id = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(id);      // 사라질 때 실행된다
}, []);
```

`useEffect`에서 **함수를 `return`하면** 컴포넌트가 사라질 때 실행된다. 타이머처럼 **시작하면 계속되는 것**은 여기서 끝낸다.

<div class="note"><b>[]인데 두 번 찍힌다면</b><p>개발할 때 <code>main.jsx</code>의 <code>&lt;StrictMode&gt;</code>가 일부러 한 번 치웠다가 다시 실행한다. 정리하는 코드를 빠뜨렸는지 드러나게 하려는 것이다. 배포한 화면에서는 한 번만 실행된다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>그리는 일은 컴포넌트에, <b>그린 뒤에 할 일은 <code>useEffect</code>에</b>.</p>
<ol>
<li><span>요청이 끝없이 나간다</span><b><code>useEffect</code>에 넣고 <code>[]</code>를 적는다</b></li>
<li><span>값이 바뀌었는데 다시 안 가져온다</span><b>그 값을 <code>[값]</code>에 넣는다</b></li>
<li><span>사라진 뒤에도 계속 돈다</span><b><code>return</code>으로 정리한다</b></li>
<li><span>답이 오기 전에 화면이 비어 있다</span><b><code>loading</code>일 때 보여 줄 것을 둔다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>"처음 한 번"과 "<code>id</code>가 바뀔 때"를 모두 원하면?</span></summary><p><code>[id]</code>면 된다. 처음에도 실행되고 바뀔 때도 실행된다.</p></details>
<details><summary><span><code>setInterval</code>을 정리하지 않고 시계를 세 번 켰다 껐다. 몇 개가 돌고 있을까?</span></summary><p>세 개다. 하나도 멈추지 않았다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>요청 취소</b>: 답이 오기 전에 화면이 사라지면 <code>AbortController</code>로 요청을 멈춘다.</li>
<li><b>CORS</b>: 주소나 포트가 다른 서버를 부를 때 브라우저가 막는 규칙.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://ko.react.dev/reference/react/useEffect">React: useEffect</a></li>
<li><a href="https://pokeapi.co/">PokéAPI 문서</a></li>
</ul>
</section>
