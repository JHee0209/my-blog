---
layout: post
title: "메일 때문에 2초를 기다려야 할까? @Async와 재시도"
date: 2026-12-18 20:00:00 +0900
categories: [개념]
area: spring
tags: [Spring, Async, Retryable]
snippet: |
  @Async
  public void sendAsync(String to) {
      // 다른 스레드에서
  }
look: new
---

회원가입 버튼을 눌렀는데 2초 뒤에 "완료"가 떴다. 가입은 금방 됐는데 **환영 메일을 보내느라** 기다린 것이다. 메일은 나중에 가도 되는데 왜 사용자가 기다려야 할까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>오래 걸리는 일을 순서대로 하면 <b>그 일이 끝날 때까지</b> 답을 못 준다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>@EnableAsync</code>로 켜고, 메서드에 <code>@Async</code>를 붙인다. 결과가 필요하면 <code>CompletableFuture</code>로 받는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>동기</b>는 끝날 때까지 기다리고, <b>비동기</b>는 맡기고 바로 간다. 대신 맡긴 일이 <b>실패해도 모른다</b>.</dd></div>
</dl>

## 기다리느냐, 맡기고 가느냐

<figure class="fig">
<div class="duo">
<div class="pane"><small>동기: /sync</small><div class="flow down"><span class="node">요청</span><i class="ar">↓</i><span class="node">가입 처리</span><i class="ar">↓</i><span class="node off">메일 보내기 2초</span><i class="ar">↓</i><span class="node">응답</span></div><span class="big bad">응답까지 2초가 넘는다</span></div>
<div class="pane good"><small>비동기: /async</small><div class="flow down"><span class="node">요청</span><i class="ar">↓</i><span class="node">가입 처리</span><i class="ar">↓</i><span class="node key">메일은 다른 일꾼에게</span><i class="ar">↓</i><span class="node">응답</span></div><span class="big ok">바로 응답한다. 메일은 뒤에서 간다</span></div>
</div>
</figure>

카페에서 커피가 나올 때까지 계산대 앞에 서 있는 것과, **진동벨을 받고 자리에 앉는 것**의 차이다. 일을 맡는 일꾼이 [스레드]({{ site.baseurl }}{% post_url 2026-10-21-java-process-thread %})다.

## 어떻게 맡길까?

<p class="code-file"><b>Section01Application.java</b> <span>비동기를 켠다</span></p>

```java
@EnableAsync
@SpringBootApplication
public class Section01Application { }
```

<p class="code-file"><b>NotificationService.java</b> <span>오래 걸리는 일</span></p>

```java
@Service
public class NotificationService {

    public void sendSync(String to) {
        sleep(2000);                       // 메일 보내는 데 2초 걸린다고 치자
    }

    @Async                                 // 다른 스레드에서 실행한다
    public void sendAsync(String to) {
        sleep(2000);
    }
}
```

<p class="code-file"><b>NotificationController.java</b> <span>응답까지 걸린 시간 비교</span></p>

```java
@PostMapping("/async")
public String async(@RequestParam String to) {
    long start = System.currentTimeMillis();
    notificationService.sendAsync(to);                  // 맡기고 바로 다음 줄로
    return "비동기 : 응답까지 " + (System.currentTimeMillis() - start) + "ms";
}
```

### 결과가 필요하면?

이메일과 문자를 보내고 **둘 다 끝난 뒤** 알려 주고 싶다. 차례로 하면 2초 + 2초다.

<p class="code-file"><b>NotificationController.java</b> <span>동시에 보내고 함께 기다리기</span></p>

```java
CompletableFuture<String> email = notificationService.send("이메일", to);   // 맡긴다
CompletableFuture<String> sms = notificationService.send("문자", to);       // 이것도 맡긴다
String result = email.join() + ", " + sms.join();                           // 둘 다 기다린다
```

<figure class="fig">
<div class="duo">
<div class="pane"><small>차례로</small><div class="flow"><span class="node">이메일 2초</span><i class="ar">→</i><span class="node">문자 2초</span></div><span class="big bad">4초</span></div>
<div class="pane good"><small>동시에</small><div class="flow down"><span class="node key">이메일 2초</span><span class="node key">문자 2초</span><i class="ar">↓</i><span class="node">join</span></div><span class="big ok">2초</span></div>
</div>
</figure>

`CompletableFuture`는 "**나중에 결과가 들어올 상자**"다. `join()`은 상자가 찰 때까지 기다린다.

<div class="choose"><b>돌려주는 타입은 무엇으로 할까</b><ul>
<li><span>맡기고 잊어도 된다(알림, 기록)</span><b><code>void</code></b></li>
<li><span>결과를 받아서 써야 한다</span><b><code>CompletableFuture&lt;결과&gt;</code></b></li>
</ul></div>

<div class="note stuck"><b>@Async를 붙였는데 4초가 걸린다</b><p>같은 클래스 안에서 부르면 동작하지 않는다.</p><p><code>public void sendTwice(String to) { sendAsync(to); sendAsync(to); }</code></p><p><code>@Async</code>는 <a href="{{ site.baseurl }}{% post_url 2026-10-27-spring-aop-advice-pointcut %}">대리인(프록시)</a>이 가로채서 다른 스레드에 넘기는 방식이다. 안에서 부르면 <b>대리인을 거치지 않는다</b>. <code>@Transactional</code>이 안 먹는 것과 같은 이유다. 다른 클래스로 옮겨서 부른다.</p></div>

## 맡긴 일이 실패하면 누가 알까?

비동기에서 가장 조심할 점이다. 사용자는 이미 "완료"를 봤다. 뒤에서 메일이 실패해도 **아무도 모른다**.

<figure class="fig">
<div class="flow"><span class="node">요청 스레드 <small>"완료!" 하고 끝났다</small></span><span class="node off">메일 스레드 <small>혼자 실패했다</small></span></div>
<figcaption>서로 다른 스레드라서 <code>try-catch</code>로 감싸도 잡히지 않는다.</figcaption>
</figure>

| 돌려주는 타입 | 예외가 가는 곳 |
|---|---|
| `void` | 로그에만 남는다. `AsyncUncaughtExceptionHandler`로 받아 처리한다 |
| `CompletableFuture` | 상자 안에 담긴다. `join()`할 때 나온다 |

그래서 두 가지를 정해 둔다. **실패를 어디에 남길지**, 그리고 **다시 해 볼지**.

### 다시 해 보기

결제처럼 **남의 시스템**을 부를 때는 우리가 어쩔 수 없는 일이 생긴다. 잠깐 꺼져 있거나 바빠서 늦을 수 있다. 조금 뒤 다시 하면 되는 경우가 많다.

<p class="code-file"><b>PaymentGateway.java</b> <span>실패하면 다시 부르기</span></p>

```java
@Retryable(
    includes = PaymentTimeoutException.class,   // 이 예외일 때만
    maxRetries = 3,                             // 다시 하는 횟수. 처음까지 합하면 4번
    delay = 500, multiplier = 2                 // 0.5초 → 1초 → 2초
)
public String pay(int orderNo) { /* 결제 시스템 호출 */ }
```

`@Retryable`은 Spring 7부터 기본으로 들어 있다. 설정 클래스에 `@EnableResilientMethods`를 붙여 켠다.

<figure class="fig">
<div class="flow"><span class="node">1번째 <small>실패</small></span><i class="ar">0.5초 →</i><span class="node">2번째 <small>실패</small></span><i class="ar">1초 →</i><span class="node">3번째 <small>실패</small></span><i class="ar">2초 →</i><span class="node key">4번째</span></div>
<figcaption>간격을 점점 늘린다. 힘들어하는 시스템에 요청을 쏟아부으면 더 못 일어난다.</figcaption>
</figure>

<div class="choose"><b>다시 해도 될까?</b><ul>
<li><span>시간 초과, 잠깐 끊김</span><b>다시 한다</b></li>
<li><span>잔액 부족, 없는 카드처럼 <b>거절</b>당했다</span><b>다시 해도 똑같다. 바로 알린다</b></li>
<li><span>돈이 빠졌는지 모르겠다</span><b>그냥 다시 하면 <b>두 번 결제</b>될 수 있다. 먼저 결제됐는지 조회한다</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>기다릴 필요 없는 일은 <b>맡기고</b>, 맡긴 일은 <b>실패까지 챙긴다</b>.</p>
<ol>
<li><span>메일 때문에 응답이 늦다</span><b><code>@Async</code>로 맡긴다</b></li>
<li><span>두 가지를 다 기다려야 한다</span><b><code>CompletableFuture</code>로 동시에 한다</b></li>
<li><span><code>@Async</code>가 안 먹는다</span><b>같은 클래스 안에서 불렀는지 본다</b></li>
<li><span>뒤에서 실패해도 모른다</span><b>예외를 기록하고 다시 할 기준을 정한다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>주문 저장도 <code>@Async</code>로 하면 더 빠르지 않을까?</span></summary><p>빠르지만 위험하다. 저장에 실패해도 사용자는 "완료"를 본다. 꼭 성공해야 하는 일은 기다린다.</p></details>
<details><summary><span><code>maxRetries = 3</code>이면 모두 몇 번 부를까?</span></summary><p>네 번이다. 처음 한 번에 다시 세 번이 더해진다.</p></details>
<details><summary><span>간격을 점점 늘리는 이유는?</span></summary><p>문제가 생긴 시스템이 일어날 시간을 주고, 요청이 한꺼번에 몰리지 않게 하려는 것이다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>스레드 풀</b>: 일꾼 수와 기다리는 줄의 길이를 정한다. <code>spring.task.execution.pool</code>로 바꾼다.</li>
<li><b>메시지 큐</b>: 서버가 꺼져도 맡긴 일이 사라지지 않게 줄을 따로 둔다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-framework/reference/integration/scheduling.html">Spring: 비동기 실행</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/resilience.html">Spring: 재시도와 @Retryable</a></li>
</ul>
</section>
