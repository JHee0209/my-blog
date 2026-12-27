---
layout: post
title: "i++와 ++i, 단독으로 쓸 때는 왜 차이가 없을까"
date: 2026-09-28 17:00:02 +0900
categories: [개념]
area: java
tags: [Java, 연산자, 증감연산자]
snippet: |
  int i = 3;
  System.out.println(i++); // 3
  System.out.println(i);   // 4
  System.out.println(++i); // 5
look: new
---

`i++`와 `++i`는 둘 다 1을 더한다. 그런데 출력해 보면 3과 4로 다르게 나온다.

<dl class="gist">
<div><dt>왜 알아야 하나</dt><dd>한 줄에 다른 코드와 섞으면 <b>어떤 값이 쓰이는지</b>가 달라진다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>1만 더하려면 <code>i++;</code>를 따로 한 줄에 쓴다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>++i</code>는 <b>더하고 나서</b> 값을 주고, <code>i++</code>는 <b>값을 주고 나서</b> 더한다.</dd></div>
</dl>

## 더하는 순서가 다르다

`i`가 3일 때 `int a = i++`과 `int a = ++i`를 비교해 보자.

<figure class="fig">
<div class="duo">
<div class="pane"><small>i++ 나중에 더한다</small><div class="flow down"><span class="node">3을 a에 준다</span><i class="ar">↓</i><span class="node">i를 4로</span></div><ul class="chk"><li class="y"><code>a</code>는 <b>3</b>, <code>i</code>는 4</li></ul></div>
<div class="pane good"><small>++i 먼저 더한다</small><div class="flow down"><span class="node">i를 4로</span><i class="ar">↓</i><span class="node key">4를 a에 준다</span></div><ul class="chk"><li class="y"><code>a</code>는 <b>4</b>, <code>i</code>는 4</li></ul></div>
</div>
<figcaption><code>i</code>는 똑같이 4가 된다. 다른 것은 <code>a</code>가 받은 값이다.</figcaption>
</figure>

기호가 **앞**에 있으면 먼저 더하고, **뒤**에 있으면 나중에 더한다고 외우면 쉽다.

<p class="code-file"><b>출력해 보면</b></p>

```java
int i = 3;
System.out.println(i++);   // 3  (주고 나서 4가 된다)
System.out.println(i);     // 4
System.out.println(++i);   // 5  (5로 만들고 준다)
```

## 혼자 쓰면 왜 똑같을까?

<p class="code-file"><b>받는 곳이 없다</b></p>

```java
i++;
++i;
```

준 값을 **받는 곳이 없기** 때문이다. 남는 것은 "1 늘었다"뿐이다. 그래서 `for (int i = 0; i < 5; i++)`에서 `++i`로 바꿔도 결과가 같다.

## 한 줄에 섞이면?

`int result = i++ + ++i;`를 `i = 1`에서 시작해 보자. 자바는 **왼쪽부터** 계산한다.

| 순서 | 하는 일 | 내놓은 값 | 그 뒤의 `i` |
|---|---|---|---|
| 1 | `i++` | 1 | 2 |
| 2 | `++i` | 3 | 3 |
| 3 | `1 + 3` | **4** | 3 |

문제로는 재미있지만 읽기 어렵다. 실제 코드에서는 나눠 쓰는 편이 낫다.

<div class="choose"><b>어떻게 쓸까</b><ul>
<li><span>1만 늘리면 된다</span><b><code>i++;</code>를 한 줄로</b></li>
<li><span>늘리기 전 값이 필요하다</span><b><code>a = i;</code> 다음 줄에 <code>i++;</code></b></li>
<li><span>늘린 뒤의 값이 필요하다</span><b><code>i++;</code> 다음 줄에 <code>a = i;</code></b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>앞에 있으면 <b>먼저 더하고</b>, 뒤에 있으면 <b>나중에 더한다</b>.</p>
<ol>
<li><span>출력이 하나 작게 나온다</span><b><code>i++</code>가 더하기 전 값을 준 것이다</b></li>
<li><span>둘 중 무엇을 쓸지 모르겠다</span><b>한 줄에 따로 쓰면 같다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>i</code>가 5일 때 <code>System.out.println(i++ + 1);</code>은?</span></summary><p>6이다. <code>i++</code>는 5를 주고, 거기에 1을 더한다. <code>i</code>는 6이 된다.</p></details>
<details><summary><span><code>i = 3; int b = --i;</code>에서 <code>b</code>는?</span></summary><p>2다. 빼기도 똑같이 앞에 있으면 먼저 뺀다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>복합 대입 연산자(<code>+=</code>, <code>-=</code> 등)</b>: <a href="{{ site.baseurl }}{% post_url 2026-09-28-java-byte-overflow %}">byte 오버플로우 글</a>에서 나온 것처럼, 이 연산자들도 내부적으로 형변환이 얽혀 있어서 함께 봐야 한다.</li>
<li><b>부작용(side effect)이 있는 식</b>: 증가 연산자처럼 실행하면서 변수 값 자체를 바꿔버리는 식이 한 문장에 여러 번 나오면 어떤 문제가 생기는지 알아볼 필요가 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.oracle.com/javase/tutorial/java/nutsandbolts/op1.html">Assignment, Arithmetic, and Unary Operators (The Java Tutorials)</a></li>
<li><a href="https://docs.oracle.com/javase/tutorial/java/nutsandbolts/operators.html">Operator Precedence (The Java Tutorials)</a></li>
<li><a href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7">Java Language Specification, §15.7 Evaluation Order</a></li>
</ul>
</section>
