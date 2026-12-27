---
layout: post
title: "프로세스와 스레드, 뭐가 다를까"
date: 2026-10-21 16:44:00 +0900
categories: [개념]
area: java
tags: [Java, Process, Thread]
snippet: |
  Thread t = new Thread(new Job());
  t.start();
  new Job().run();
look: new
---

식당에 직원이 한 명이면 첫 손님의 요리가 끝날 때까지 99명이 기다린다. 웹 서버도 마찬가지다. 여러 요청을 한꺼번에 처리하려면 일꾼이 여럿 있어야 한다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>한 번에 하나씩 하면 <b>앞의 일이 끝날 때까지</b> 모두 기다린다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>할 일을 <code>Runnable</code>에 적고 <code>new Thread(할일).start()</code>로 맡긴다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>프로세스</b>는 가게, <b>스레드</b>는 그 안의 직원이다. 직원끼리는 같은 물건을 <b>함께 쓴다</b>.</dd></div>
</dl>

## 가게와 직원

<figure class="fig">
<div class="duo">
<div class="pane"><small>프로세스 A: 김밥집</small><div class="flow down"><span class="node">직원 1</span><span class="node">직원 2</span><i class="ar">↓</i><span class="node key">같은 냉장고</span></div><ul class="chk"><li class="y">직원끼리 냉장고를 함께 쓴다</li></ul></div>
<div class="pane"><small>프로세스 B: 카페</small><div class="flow down"><span class="node">직원 1</span><i class="ar">↓</i><span class="node key">다른 냉장고</span></div><ul class="chk"><li class="y">옆 가게 냉장고는 못 연다</li></ul></div>
</div>
<figcaption>냉장고가 메모리다.</figcaption>
</figure>

| | 프로세스 | 스레드 |
|---|---|---|
| 무엇인가 | 실행 중인 프로그램 하나 | 그 안에서 일하는 일꾼 |
| 메모리 | 따로 갖는다 | **함께 쓴다** |
| 새로 만들기 | 무겁다. 가게를 새로 낸다 | 가볍다. 직원을 한 명 뽑는다 |
| 하나가 멈추면 | 다른 프로세스는 괜찮다 | 같은 프로그램에 영향을 줄 수 있다 |

## 일꾼에게 일을 맡겨 보자

<p class="code-file"><b>ThreadDemo.java</b> <span>새 스레드에 일 맡기기</span></p>

```java
Runnable job = () -> System.out.println("일하는 중: " + Thread.currentThread().getName());

Thread t = new Thread(job);
t.start();      // 새 일꾼이 한다      → 일하는 중: Thread-0
t.join();       // 끝날 때까지 기다린다
job.run();      // 지금 일꾼이 직접 한다 → 일하는 중: main
```

자바 프로그램은 `main`이라는 일꾼 한 명으로 시작한다.

<div class="note stuck"><b>start()와 run()은 다르다</b><p><code>run()</code>은 <b>평범한 메서드 부르기</b>다. 새 일꾼이 생기지 않고 내가 직접 한다. <code>start()</code>를 불러야 새 일꾼이 생기고, 그 일꾼이 <code>run()</code>을 실행한다. <code>run()</code>을 불러도 에러가 없고 일도 되니 알아채기 어렵다.</p></div>

## 함께 쓰면 무슨 일이 생길까?

두 일꾼이 같은 `count`를 10만 번씩 올렸다. 200,000이 나와야 하는데 실제로는 이랬다.

<p class="code-file"><b>여섯 번 실행한 결과</b></p>

```text
125041   139279   119554   117173   118181   146340
```

`count++`는 한 번에 끝나는 일 같지만 **읽고, 더하고, 적는** 세 단계다. 그 사이에 다른 일꾼이 끼어든다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>일꾼 1</small><div class="flow down"><span class="node">5를 읽는다</span><i class="ar">↓</i><span class="node">6을 만든다</span><i class="ar">↓</i><span class="node">6을 적는다</span></div></div>
<div class="pane"><small>일꾼 2</small><div class="flow down"><span class="node">5를 읽는다</span><i class="ar">↓</i><span class="node">6을 만든다</span><i class="ar">↓</i><span class="node">6을 적는다</span></div></div>
</div>
<figcaption>두 번 올렸는데 5에서 6이 됐다. 하나가 사라졌다.</figcaption>
</figure>

<p class="code-file"><b>순서를 지키게 하기</b></p>

```java
AtomicInteger count = new AtomicInteger();
count.incrementAndGet();     // 읽고 더하고 적는 일을 한 번에 한다
```

<div class="note"><b>웹 서버에서는 이렇게 이어진다</b><p><a href="{{ site.baseurl }}{% post_url 2026-10-21-java-web-server-tomcat-servlet %}">톰캣</a>은 요청마다 일꾼(스레드)을 하나씩 붙인다. 그런데 서블릿이나 Spring의 서비스 객체는 <b>하나를 모든 요청이 함께 쓴다</b>. 그래서 필드에 요청마다 다른 값을 담으면 위의 <code>count</code>처럼 섞인다. 값은 메서드 안의 변수에 둔다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>스레드는 <b>함께 쓰기 때문에</b> 빠르고, 함께 쓰기 때문에 조심해야 한다.</p>
<ol>
<li><span>한 번에 하나씩만 처리한다</span><b>스레드를 나눠 맡긴다</b></li>
<li><span><code>run()</code>을 불렀는데 새 일꾼이 안 생긴다</span><b><code>start()</code>를 부른다</b></li>
<li><span>같은 값을 여럿이 고친다</span><b><code>AtomicInteger</code>처럼 한 번에 끝나는 도구를 쓴다</b></li>
<li><span>요청마다 값이 섞인다</span><b>필드 말고 메서드 안의 변수를 쓴다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>크롬과 카카오톡은 메모리를 함께 쓸까?</span></summary><p>아니다. 서로 다른 프로세스라 메모리가 따로 있다.</p></details>
<details><summary><span>서비스 클래스의 필드에 "지금 로그인한 회원"을 담으면 왜 위험할까?</span></summary><p>모든 요청이 같은 객체를 써서 다른 사람의 값으로 바뀔 수 있다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>동기화(<code>synchronized</code>)</b>: 여러 스레드가 같은 값을 안전하게 고치게 하는 방법이다. <code>AtomicInteger</code>로 안 되는 여러 줄짜리 작업에 쓴다.</li>
<li><b>스레드 풀(thread pool)</b>: 일꾼을 미리 정해진 수만큼 만들어 두고 돌려 쓰는 방식이다. 요청마다 스레드를 새로 만드는 대신 돌려 쓰는 이유를 알면, Tomcat의 <code>maxThreads</code> 같은 설정이 왜 있는지 이해하기 쉬워진다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.oracle.com/javase/tutorial/essential/concurrency/procthread.html">Processes and Threads (The Java Tutorials)</a></li>
<li><a href="https://docs.oracle.com/javase/tutorial/essential/concurrency/runthread.html">Defining and Starting a Thread (The Java Tutorials)</a></li>
<li><a href="https://docs.oracle.com/javase/tutorial/essential/concurrency/interfere.html">Thread Interference (The Java Tutorials)</a></li>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html">Thread (Java SE 21 API)</a></li>
<li><a href="https://tomcat.apache.org/tomcat-10.1-doc/config/http.html">Apache Tomcat 10.1: The HTTP Connector</a></li>
</ul>
</section>
