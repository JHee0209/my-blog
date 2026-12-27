---
layout: post
title: "기본 자료형과 래퍼 클래스, 뭐가 다를까"
date: 2026-10-17 14:30:00 +0900
categories: [개념]
area: java
tags: [Java, primitive, wrapper]
snippet: |
  int score1 = 80;
  Integer score2 = null;   // 시험 안 봄
  int score3 = score2;     // 에러 발생
look: new
---

철수는 80점, 영희는 아파서 시험을 못 봤다. 영희 점수에 `0`을 적으면 "0점을 받았다"가 된다. "점수가 없음"은 어떻게 적을까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd><code>int</code>는 숫자만 담는 칸이라 <b>비워 둘 수 없다</b>. <code>List&lt;int&gt;</code>도 만들 수 없다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>비어 있을 수 있거나 <code>List</code>에 담을 때만 <code>Integer</code>를 쓴다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>int</code>는 숫자 <b>그 자체</b>, <code>Integer</code>는 숫자를 담은 <b>상자</b>다. 상자는 비워 둘 수 있고, 비교는 <code>equals</code>로 한다.</dd></div>
</dl>

## 숫자와 숫자를 담은 상자

<figure class="fig">
<div class="duo">
<div class="pane"><small>int</small><div class="flow"><span class="node">80 <small>숫자 그대로</small></span></div><ul class="chk"><li class="y">비워 둘 수 없다. 항상 숫자가 있다</li><li class="y"><code>==</code>로 비교한다</li></ul></div>
<div class="pane good"><small>Integer</small><div class="flow"><span class="node key">80 <small>상자에 담겨 있다</small></span><span class="node off">null <small>빈 상자</small></span></div><ul class="chk"><li class="y">비워 둘 수 있다</li><li class="y"><code>List&lt;Integer&gt;</code>에 담을 수 있다</li></ul></div>
</div>
</figure>

<p class="code-file"><b>점수표</b></p>

```java
int cheolsu = 80;
Integer younghee = null;    // 시험을 안 봤다
```

`int`는 `Integer`, `char`는 `Character`다. 나머지는 앞글자만 대문자로 바꾸면 된다(`float` → `Float`). 이런 상자를 **래퍼 클래스**라고 부른다.

`Integer`에는 쓸 만한 기능도 들어 있다. `Integer.parseInt("80")`은 글자를 숫자로 바꾼다.

## 담고 꺼내는 일은 자바가 해 준다

`int`와 `Integer`는 섞어 써도 된다. 상자에 담는 것(**오토박싱**)과 꺼내는 것(**언박싱**)을 자동으로 해 준다. 그런데 **빈 상자**가 문제다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>값이 있으면</small><div class="flow"><span class="node">Integer 80</span><i class="ar">꺼낸다 →</i><span class="node key">int 80</span></div></div>
<div class="pane"><small>비어 있으면</small><div class="flow"><span class="node off">Integer null</span><i class="ar x">꺼낸다 →</i><span class="node off">에러</span></div><span class="big bad"><code>NullPointerException</code>이 난다</span></div>
</div>
</figure>

<p class="code-file"><b>빈 상자를 꺼내면</b></p>

```java
Integer younghee = null;
int score = younghee;                           // 에러
int safe = (younghee != null) ? younghee : 0;   // 비었는지 보고 꺼낸다
```

<div class="note stuck"><b>1000끼리 비교했는데 false가 나왔다</b><p><code>Integer x = 1000, y = 1000;</code>에서 <code>x == y</code>는 <code>false</code>다. 상자에 <code>==</code>를 쓰면 안에 든 숫자가 아니라 <b>같은 상자인지</b>를 묻는다.</p><p>더 헷갈리는 것은 127이면 <code>true</code>라는 점이다. 자바가 -128부터 127까지는 상자를 미리 만들어 두고 함께 쓰기 때문이다. 작은 수로 해 보면 맞는 것 같아 보인다. 그래서 상자는 항상 <b><code>equals</code></b> 로 비교한다.</p></div>

<div class="choose"><b>언제 무엇을 쓸까</b><ul>
<li><span>값이 항상 있다(급여, 나이)</span><b><code>int</code></b></li>
<li><span>비어 있을 수 있다(보너스, 안 본 시험)</span><b><code>Integer</code>, <code>Float</code></b></li>
<li><span>DB의 <code>NULL</code>을 그대로 받아야 한다</span><b><code>Integer</code>, <code>Float</code></b></li>
<li><span><code>List</code>나 <code>Map</code>에 담는다</span><b><code>Integer</code></b></li>
</ul></div>

직원 정보를 담는 `EmployeeDTO`도 그래서 급여는 `int`, 보너스는 `Float`로 만들었다. 보너스가 없는 직원을 `0.0`으로 잘못 읽었던 이야기는 [따로 정리했다]({{ site.baseurl }}{% post_url 2026-10-17-java-jdbc-getfloat-null %}).

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>기본은 <code>int</code>, <b>비어 있을 수 있으면</b> <code>Integer</code>.</p>
<ol>
<li><span>"없음"과 <code>0</code>을 구분해야 한다</span><b><code>Integer</code>에 <code>null</code>을 넣는다</b></li>
<li><span><code>List&lt;int&gt;</code>가 에러다</span><b><code>List&lt;Integer&gt;</code>로 쓴다</b></li>
<li><span>꺼내다가 <code>NullPointerException</code>이 난다</span><b>비었는지 확인하고 꺼낸다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>Integer a = 100, b = 100;</code>에서 <code>a == b</code>는 <code>true</code>다. 이렇게 비교해도 될까?</span></summary><p>안 된다. 127을 넘으면 <code>false</code>가 된다. <code>equals</code>를 쓴다.</p></details>
<details><summary><span>회원의 "마지막 구매 금액"은 어떤 자료형이 맞을까?</span></summary><p>한 번도 안 산 회원은 값이 없다. <code>Integer</code>가 맞다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>제네릭(Generics)</b>: <code>List&lt;Integer&gt;</code>의 <code>&lt;&gt;</code>가 무엇인지, 왜 기본 자료형을 못 받는지 알아야 래퍼 클래스가 필요한 이유가 완전히 이해된다.</li>
<li><b>NullPointerException</b>: 언박싱 말고도 <code>null</code>에서 에러가 나는 곳이 많다. 어디서 나는지 알면 에러 메시지를 읽고 원인을 찾기 쉬워진다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html">Primitive Data Types (The Java Tutorials)</a></li>
<li><a href="https://docs.oracle.com/javase/tutorial/java/data/autoboxing.html">Autoboxing and Unboxing (The Java Tutorials)</a></li>
<li><a href="https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html">Restrictions on Generics (The Java Tutorials)</a></li>
<li><a href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7">Java Language Specification, §5.1.7 Boxing Conversion</a></li>
</ul>
</section>
