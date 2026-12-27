---
layout: post
title: "TypeScript는 왜 쓸까? 실행하기 전에 실수 찾기"
date: 2026-11-30 20:00:00 +0900
categories: [개념]
area: javascript
tags: [TypeScript, interface, type]
snippet: |
  interface Menu {
    name: string;
    price: number;
  }
look: new
---

`user.naem`이라고 잘못 적었다. JavaScript는 아무 말 없이 `undefined`를 보여 준다. 사용자가 그 화면을 열었을 때에야 이상하다는 것을 안다. **쓰는 순간** 알려 줄 수는 없을까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>JavaScript는 타입이 틀려도 <b>실행해 봐야</b> 안다. 사용자가 먼저 발견할 수도 있다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>이름 뒤에 <code>: 타입</code>을 적는다. 객체는 <code>interface</code>나 <code>type</code>으로 모양을 정한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>TypeScript는 JavaScript에 <b>타입을 더한</b> 것이다. 검사가 끝나면 타입은 지워지고 JavaScript만 남는다.</dd></div>
</dl>

## 언제 알게 되느냐가 다르다

<figure class="fig">
<div class="duo">
<div class="pane"><small>JavaScript</small><div class="flow"><span class="node">코드를 쓴다</span><i class="ar">→</i><span class="node">배포한다</span><i class="ar">→</i><span class="node off">사용자가 누른다 <small>여기서 에러</small></span></div></div>
<div class="pane good"><small>TypeScript</small><div class="flow"><span class="node key">코드를 쓴다 <small>여기서 빨간 줄</small></span><i class="ar">→</i><span class="node">배포한다</span><i class="ar">→</i><span class="node">사용자가 누른다</span></div></div>
</div>
</figure>

<p class="code-file"><b>hello.ts</b> <span>타입을 적은 코드</span></p>

```typescript
const age: number = 20;
let nickname: string = "zoohi";
nickname = 10;                       // 빨간 줄: number는 string에 못 넣는다

function discount(price: number): number {      // 받는 타입, 돌려주는 타입
    return price * 0.9;
}
discount("9000");                  // 빨간 줄
```

Java는 `int age`, TypeScript는 `age: number`다. **순서가 반대**라서 처음에는 헷갈린다.

모두 적을 필요는 없다. `const age = 20`이라고만 해도 `number`인 줄 안다. **함수가 받는 값**처럼 알 수 없는 곳에 적는다.

## 어떻게 시작할까?

<p class="code-file"><b>터미널</b></p>

```bash
npm init -y                                   # package.json을 만든다
npm install -D typescript @types/node         # 개발할 때만 쓰는 도구라 -D
npx tsc --init                                # 설정 파일을 만든다
npx tsc                                       # 검사하고 JavaScript로 바꾼다
```

<p class="code-file"><b>tsconfig.json</b> <span>얼마나 엄격하게 검사할지 정하는 설정 파일</span></p>

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

<figure class="fig">
<div class="flow"><span class="node">hello.ts <small>타입이 있다</small></span><i class="ar">tsc →</i><span class="node key">hello.js <small>타입이 없다</small></span><i class="ar">→</i><span class="node">브라우저 · Node</span></div>
<figcaption>브라우저는 TypeScript를 모른다. 검사를 마치면 타입을 지운다.</figcaption>
</figure>

<div class="note stuck"><b>타입을 적었는데 이상한 값이 들어온다</b><p>타입은 <b>실행할 때는 없다</b>. 서버가 <code>price</code>를 글자로 보내면 <code>number</code>라고 적었어도 글자가 들어온다. TypeScript가 지켜 주는 것은 <b>내가 쓴 코드</b>뿐이다. 밖에서 온 값은 따로 확인해야 한다.</p></div>

## 객체의 모양은 어떻게 적을까?

<p class="code-file"><b>menu.ts</b> <span>메뉴가 갖춰야 할 모양</span></p>

```typescript
interface Menu {
    name: string;
    price: number;
    sauce?: string;                          // ?는 없어도 된다
    status: 'ON_SALE' | 'STOPPED';           // 둘 중 하나만
}

const menu: Menu = { name: '떡볶이', price: 9000, status: 'ON_SALE' };
menu.nmae;                                   // 빨간 줄: 그런 이름은 없다
```

점을 찍으면 `name`, `price`가 목록으로 뜬다. 외우지 않아도 되는 것이 의외로 가장 편하다.

`|`는 "또는"이다. 정해진 값만 받는 Java의 [enum]({{ site.baseurl }}{% post_url 2026-11-03-jpa-entity-mapping-transactional %})처럼 쓸 수 있다.

### interface와 type은 뭐가 다를까?

<div class="choose"><b>둘 중 무엇을 쓸까</b><ul>
<li><span>객체의 모양을 정한다</span><b><code>interface</code>. <code>type</code>도 된다</b></li>
<li><span>"이것 또는 저것"을 정한다</span><b><code>type Status = 'ON' | 'OFF'</code>. <code>interface</code>로는 안 된다</b></li>
<li><span>팀이 이미 쓰는 방식이 있다</span><b>그대로 따른다</b></li>
</ul></div>

## any와 unknown은 뭐가 다를까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>any</small><div class="flow"><span class="node">무엇이든</span><i class="ar">→</i><span class="node">검사하지 않는다</span></div><span class="big bad">JavaScript로 돌아간 것과 같다</span></div>
<div class="pane good"><small>unknown</small><div class="flow"><span class="node">무엇이든</span><i class="ar">→</i><span class="node key">확인한 뒤에만 쓴다</span></div><span class="big ok"><code>typeof</code>로 확인해야 빨간 줄이 사라진다</span></div>
</div>
</figure>

<p class="code-file"><b>any-unknown.ts</b> <span>모르는 값 다루기</span></p>

```typescript
const a: any = 10;
a.toUpperCase();                 // 빨간 줄이 없다. 실행하면 에러

const b: unknown = 10;
if (typeof b === 'string') {
    b.toUpperCase();             // 글자일 때만 들어온다
}
```

급하다고 `any`를 쓰면 빨간 줄은 사라지지만 문제는 그대로 남는다.

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>실행하고 알던 실수를 <b>쓰는 순간</b> 알게 해 준다.</p>
<ol>
<li><span>이름을 잘못 적어도 조용하다</span><b><code>interface</code>로 모양을 정한다</b></li>
<li><span>없을 수도 있는 값이다</span><b><code>?</code>를 붙인다</b></li>
<li><span>정해진 몇 가지만 받는다</span><b><code>'A' | 'B'</code>로 적는다</b></li>
<li><span>타입을 모르겠다</span><b><code>any</code> 대신 <code>unknown</code>으로 받고 확인한다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>function add(a: number, b: number)</code>에 <code>add(1, "2")</code>를 쓰면?</span></summary><p>쓰는 순간 빨간 줄이 뜬다. JavaScript였다면 "12"라는 글자가 나온다.</p></details>
<details><summary><span>브라우저에서 TypeScript 타입 에러가 날 수 있을까?</span></summary><p>없다. 브라우저에 가는 것은 타입이 지워진 JavaScript다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>제네릭</b>: 담는 것의 타입을 나중에 정한다. <code>Array&lt;string&gt;</code>의 꺾쇠가 이것이다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://www.typescriptlang.org/docs/handbook/2/everyday-types.html">TypeScript 핸드북</a></li>
<li><a href="https://www.typescriptlang.org/tsconfig/">tsconfig 안내</a></li>
</ul>
</section>
