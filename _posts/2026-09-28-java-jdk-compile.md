---
layout: post
title: "자바 코드는 왜 바로 실행되지 않을까"
date: 2026-09-28 17:00:00 +0900
categories: [개념]
area: java
tags: [Java, JDK, JVM]
snippet: |
  javac Application.java
  java Application
look: new
---

`Application.java`를 저장하고 바로 실행하면 될 것 같은데, 그 사이에 `javac`라는 단계가 하나 있다. 왜 한 번 더 거칠까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>자바 코드는 <b>사람이 읽는 글자</b>다. 컴퓨터는 그대로 실행하지 못해서 먼저 옮겨 적어야 한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>javac</code>로 옮기고 <code>java</code>로 실행한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>JVM</b>은 실행하는 것, <b>JRE</b>는 실행에 필요한 묶음, <b>JDK</b>는 만드는 도구까지 든 묶음이다.</dd></div>
</dl>

## 코드가 실행되기까지

<figure class="fig">
<div class="flow"><span class="node">Application.java <small>사람이 쓴 코드</small></span><i class="ar">javac →</i><span class="node key">Application.class <small>바이트코드</small></span><i class="ar">java →</i><span class="node">JVM</span><i class="ar">→</i><span class="node">실행</span></div>
</figure>

<p class="code-file"><b>터미널</b></p>

```bash
javac Application.java    # .class 파일이 생긴다
java Application          # 그 파일을 JVM이 실행한다. .class는 안 붙인다
```

IntelliJ에서는 초록 버튼을 누르면 두 줄을 대신 해 준다. 그래서 안 보였을 뿐이다.

## 왜 컴퓨터 말로 바로 안 옮길까?

윈도우와 맥은 알아듣는 말이 다르다. 바로 옮기면 컴퓨터마다 따로 만들어야 한다.

<figure class="fig">
<div class="flow down"><span class="node key">Application.class <small>한 번만 만든다</small></span><i class="ar">↓</i><span class="node">윈도우용 JVM</span><span class="node">맥용 JVM</span><span class="node">리눅스용 JVM</span></div>
<figcaption>자바는 중간 말(바이트코드)로 한 번만 옮긴다. 마지막 통역은 각 컴퓨터에 있는 JVM이 한다.</figcaption>
</figure>

그래서 내 윈도우에서 만든 파일을 리눅스 서버에 그대로 올릴 수 있다.

## JDK, JRE, JVM은 뭐가 다를까?

이름이 비슷해서 헷갈렸다. **큰 상자 안에 작은 상자**가 들어 있는 모양이다.

<figure class="fig">
<div class="cards n3">
<div class="card"><h4>JVM</h4><p>바이트코드를 <b>실행</b>한다</p></div>
<div class="card"><h4>JRE</h4><p>JVM + 실행에 필요한 기본 기능</p></div>
<div class="card pick"><h4>JDK</h4><p>JRE + <b>만드는 도구</b>(<code>javac</code> 등)</p></div>
</div>
</figure>

<div class="choose"><b>무엇이 필요할까</b><ul>
<li><span>코드를 쓰고 컴파일한다</span><b>JDK</b></li>
<li><span>이미 만든 프로그램을 실행만 한다</span><b>JRE면 된다. 요즘은 따로 안 나눠 주는 경우가 많아 그냥 JDK를 설치한다</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>코드를 <b>한 번 옮겨 두면</b>, JVM이 있는 곳 어디서나 실행된다.</p>
<ol>
<li><span>컴퓨터가 코드를 못 읽는다</span><b><code>javac</code>로 바이트코드를 만든다</b></li>
<li><span>컴퓨터마다 말이 다르다</span><b>각자의 JVM이 통역한다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>코드를 고치고 <code>java Application</code>만 다시 실행하면 바뀐 내용이 나올까?</span></summary><p>안 나온다. <code>.class</code>가 옛날 것이다. <code>javac</code>부터 다시 해야 한다.</p></details>
<details><summary><span><code>.class</code> 파일은 맥에서도 실행될까?</span></summary><p>맥에 JVM이 있으면 된다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>바이트코드</b>: <code>.class</code> 파일 안에 실제로 무엇이 들어있고, JVM이 이걸 어떻게 기계어로 바꿔서 실행하는지 더 자세히 알아볼 필요가 있다.</li>
<li><b>패키지(package)</b>: 앞서 작성한 코드에 있던 <code>package com.wanted.b_variable.module01;</code>이 클래스를 어떻게 묶어주는지 아직 정확히 모른다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html">javac Command (JDK 21 Tool Specifications)</a></li>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html">java Command (JDK 21 Tool Specifications)</a></li>
</ul>
</section>
