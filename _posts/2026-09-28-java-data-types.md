---
layout: post
title: "자료형은 왜 여러 개로 나뉘어 있을까"
date: 2026-09-28 17:00:01 +0900
categories: [개념]
area: java
tags: [Java, 변수, 자료형]
snippet: |
  byte b = 10;    // 1 byte
  short s = 10;   // 2 byte
  int i = 10;     // 4 byte
  long l = 10;    // 8 byte
  float f = 3.14f;
  double d = 3.14;
look: new
---

숫자 10 하나를 담는데 `byte`, `short`, `int`, `long` 중에서 골라야 한다. `int` 하나로 다 하면 안 될까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>컴퓨터는 모든 값을 0과 1로 저장한다. <b>무엇으로 읽을지</b>, <b>몇 칸을 쓸지</b>를 정해 줘야 한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>int age = 20;</code>처럼 이름 앞에 종류를 적는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>크기가 클수록 <b>큰 수를 담지만</b> 자리를 더 쓴다. 평소에는 정수는 <code>int</code>, 소수는 <code>double</code>이면 된다.</dd></div>
</dl>

## 상자마다 담을 수 있는 크기가 다르다

<figure class="fig">
<div class="vals">
<div class="val"><small>byte </small><b> 1칸 </b><small> -128 ~ 127</small></div>
<div class="val"><small>short </small><b> 2칸 </b><small> 약 ±3만</small></div>
<div class="val"><small>int </small><b> 4칸 </b><small> 약 ±21억</small></div>
<div class="val"><small>long </small><b> 8칸 </b><small> 거의 끝이 없다</small></div>
</div>
<figcaption>한 칸은 1byte다.</figcaption>
</figure>

<p class="code-file"><b>자료형 고르기</b></p>

```java
int price = 13000;
long population = 8200000000L;   // 21억이 넘으면 long, 끝에 L
double rate = 3.14;
float f = 3.14f;                 // float은 끝에 f
char grade = 'A';                // 글자 하나, 작은따옴표
boolean open = true;             // 참 또는 거짓
```

<div class="note stuck"><b>L을 안 붙이면 에러가 난다</b><p>숫자만 적으면 자바는 <code>int</code>로 읽는다. 82억은 <code>int</code>에 안 들어가니 <b>담기도 전에</b> 에러가 난다. <code>L</code>은 "이 숫자는 <code>long</code>이야"라는 표시다. <code>float</code>의 <code>f</code>도 같다. 소수를 그냥 적으면 <code>double</code>로 읽는다.</p></div>

<div class="choose"><b>언제 무엇을 쓸까</b><ul>
<li><span>보통의 정수</span><b><code>int</code></b></li>
<li><span>21억을 넘을 수 있는 수(인구, 조회 수, 시간을 밀리초로)</span><b><code>long</code></b></li>
<li><span>소수</span><b><code>double</code></b></li>
<li><span>작은 수를 아주 많이 모아 둘 때(파일, 이미지 내용)</span><b><code>byte</code></b></li>
<li><span>돈처럼 딱 맞아야 하는 소수</span><b><code>double</code> 말고 <code>BigDecimal</code></b></li>
</ul></div>

`int`로 통일해도 대부분은 된다. 하지만 배열에 백만 개를 담으면 `byte`는 1MB, `int`는 4MB다. 이럴 때 작은 상자가 필요하다.

## 왜 하필 -128부터 127일까?

1byte는 0과 1이 들어가는 자리 8개다. 나올 수 있는 모양은 2를 여덟 번 곱한 **256가지**다. 이것을 음수와 나눠 쓴다.

<figure class="fig">
<div class="flow"><span class="node off">128 ~ -1 <small>128가지</small></span><span class="node key">0 ~ 127 <small>128가지</small></span></div>
<figcaption>0도 한 자리를 쓴다. 그래서 양수 쪽은 128이 아니라 127에서 끝난다.</figcaption>
</figure>

127에 1을 더하면 어떻게 될까? [다음 글]({{ site.baseurl }}{% post_url 2026-09-28-java-byte-overflow %})에서 이어진다.

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>자료형은 <b>무엇을 담을지</b>와 <b>얼마나 큰 상자인지</b>를 정한다.</p>
<ol>
<li><span>값이 숫자인지 글자인지 모른다</span><b>종류를 적는다</b></li>
<li><span>수가 21억을 넘는다</span><b><code>long</code>에 <code>L</code>을 붙인다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>byte b = 200;</code>은 될까?</span></summary><p>안 된다. <code>byte</code>는 127까지라 컴파일 에러가 난다.</p></details>
<details><summary><span><code>float f = 3.14;</code>는 왜 에러일까?</span></summary><p><code>3.14</code>는 <code>double</code>이라 더 작은 <code>float</code>에 그냥 넣을 수 없다. <code>3.14f</code>로 적는다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>형변환(casting)</b>: 자료형끼리 크기가 다르면 값을 주고받을 때 데이터가 잘리거나 손실될 수 있다. byte에 int 값을 넣으면 무슨 일이 생기는지 알아야 한다.</li>
<li><b>오버플로우(overflow)</b>: 자료형이 담을 수 있는 범위를 넘는 값을 넣었을 때 어떻게 되는지 아직 안 해봤다. 크기 제한이 실제로 왜 중요한지 이해하는 데 필요하다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html">Primitive Data Types (The Java Tutorials)</a></li>
</ul>
</section>
