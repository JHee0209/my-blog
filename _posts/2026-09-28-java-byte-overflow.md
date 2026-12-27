---
layout: post
title: "byte에 127 더하기 1을 하면 왜 -128이 될까"
date: 2026-09-28 17:00:03 +0900
categories: [개념]
area: java
tags: [Java, overflow, byte]
snippet: |
  byte bnum = 127;
  bnum++;
  System.out.println(bnum);
look: new
---

`byte`에 127을 넣고 1을 더했더니 128이 아니라 **-128**이 나왔다. 에러도 없었다.

<p class="code-file"><b>이상한 결과</b></p>

```java
byte bnum = 127;
bnum++;
System.out.println(bnum);    // -128
```

<dl class="gist">
<div><dt>왜 알아야 하나</dt><dd>에러가 안 나서 <b>틀린 값이 조용히</b> 쓰인다. 엉뚱한 곳에서 원인을 찾게 된다.</dd></div>
<div><dt>어떻게 막나</dt><dd>넘칠 수 있으면 더 큰 자료형을 쓴다. <code>int</code>라면 <code>Math.addExact</code>로 넘칠 때 에러를 낼 수 있다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>b++</code>은 자바가 <b>몰래 줄여서</b> 넣고, <code>b = b + 1</code>은 <b>컴파일 에러</b>로 막아 준다.</dd></div>
</dl>

## 시계처럼 한 바퀴 돈다

12시 다음이 13시가 아니라 1시인 것과 비슷하다. 끝을 넘으면 **반대쪽 끝**으로 간다.

<figure class="fig">
<div class="flow"><span class="node">126</span><i class="ar">→</i><span class="node">127 <small>가장 큰 값</small></span><i class="ar">+1 →</i><span class="node key">-128 <small>가장 작은 값</small></span><i class="ar">→</i><span class="node"> -127</span></div>
<figcaption>이것을 오버플로우라고 부른다. 거꾸로 -128에서 1을 빼면 127이 된다.</figcaption>
</figure>

## 왜 하필 -128일까?

`byte`는 0과 1이 들어가는 자리 8개다. **맨 앞자리는 부호**로 쓴다. 0이면 양수, 1이면 음수다.

| | 자리 8개 | `byte`로 읽으면 |
|---|---|---|
| 127 | `0111 1111` | 127 |
| 1을 더하면 | `1000 0000` | **-128** |

더하기는 틀리지 않았다. 127에 1을 더하면 정말 `1000 0000`이 된다. 그런데 맨 앞이 1이 되어 버려서 **음수로 읽힌** 것이다. `1000 0000`은 가장 작은 음수를 뜻하는 모양이다.

## b++은 되는데 b = b + 1은 왜 안 될까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>bnum++</small><div class="flow down"><span class="node">127 + 1 = 128 <small>int로 계산</small></span><i class="ar">자바가 몰래 줄인다 ↓</i><span class="node key">-128</span></div><span class="big bad">에러 없이 틀린 값이 들어간다</span></div>
<div class="pane good"><small>bnum = bnum + 1</small><div class="flow down"><span class="node">127 + 1 = 128 <small>int로 계산</small></span><i class="ar x">↓</i><span class="node off">byte에 못 넣는다</span></div><span class="big ok">컴파일 에러로 알려 준다</span></div>
</div>
</figure>

자바는 `byte`끼리 더해도 `int`로 계산한다. 큰 상자(`int`)의 값을 작은 상자(`byte`)에 넣으려면 줄여야 하는데, 값이 망가질 수 있으니 원래는 막는다. `++`과 `+=`는 이 줄이기를 자동으로 해 버린다.

<p class="code-file"><b>직접 줄이겠다고 적으면 된다</b></p>

```java
bnum = (byte) (bnum + 1);    // 컴파일은 되지만 결과는 똑같이 -128
```

<div class="note"><b>int도 넘친다</b><p>크기만 다를 뿐 똑같다. <code>int</code>는 2,147,483,647에 1을 더하면 -2,147,483,648이 된다. 조회 수처럼 끝없이 커지는 값이라면 <code>long</code>을 쓴다.</p><p><code>char</code>에는 부호 자리가 없다. 음수가 없으니 가장 큰 65,535에서 1을 더하면 0으로 간다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>담을 수 있는 크기를 넘으면 <b>에러 없이 반대쪽 끝</b>으로 간다.</p>
<ol>
<li><span>값이 갑자기 음수가 됐다</span><b>자료형의 크기를 넘었는지 본다</b></li>
<li><span>얼마나 커질지 모른다</span><b><code>long</code>을 쓴다</b></li>
<li><span>넘치면 바로 알고 싶다</span><b><code>Math.addExact(a, b)</code>를 쓴다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>byte b = -128; b--;</code>의 결과는?</span></summary><p>127이다. 아래로 넘쳐서 반대쪽 끝으로 간다.</p></details>
<details><summary><span><code>b += 1</code>은 컴파일 에러가 날까?</span></summary><p>안 난다. <code>++</code>처럼 자동으로 줄여서 넣는다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>2의 보수(two's complement)</b>: 오늘 나온 비트 계산을 제대로 이해하려면, 음수를 왜 이런 방식으로 표현하는지부터 알아야 한다.</li>
<li><b>형변환(casting) 규칙</b>: 명시적 캐스팅과 암묵적 캐스팅이 언제 허용되고 언제 컴파일 에러가 나는지 더 볼 필요가 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html">Primitive Data Types (The Java Tutorials)</a></li>
<li><a href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.26.2">Java Language Specification, §15.26.2 Compound Assignment Operators</a></li>
</ul>
</section>
