---
layout: post
title: "트랜잭션 안에서 또 트랜잭션을 열면? 읽기 전용과 합류"
date: 2027-01-02 15:00:00 +0900
categories: [개념]
area: jpa
tags: [Spring, Transaction, JPA]
snippet: |
  @Transactional
  public void order() {
      // look()에는 readOnly = true
      // 그런데 읽기 전용이 아니다
      stockService.look();
  }
look: new
---

조회 메서드에 「읽기 전용」이라고 적었다. 혼자 부르면 오류가 나는데, 다른 메서드 안에서 부르면 **똑같은 코드가 통과한다.** 적어 둔 설정은 어디로 갔을까?

<dl class="gist">
<div><dt>왜 알아야 하나</dt><dd>안쪽 메서드에 적은 설정이 <b>조용히 무시될</b> 수 있다. 오류도 경고도 없다.</dd></div>
<div><dt>어떻게 움직이나</dt><dd>이미 열린 트랜잭션이 있으면 새로 열지 않고 <b>그 안에 들어간다.</b> 이것을 합류라고 한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>그냥 <code>@Transactional</code>은 <b>먼저 열린 쪽 설정</b>을 따르고, <code>REQUIRES_NEW</code>는 새로 열어서 <b>자기 설정</b>을 쓴다.</dd></div>
</dl>

## 「읽기 전용」이라고 적으면 뭐가 달라질까?

빵 가게에 재고를 보는 메서드와 파는 메서드가 있다. [트랜잭션]({{ site.baseurl }}{% post_url 2026-11-03-jpa-entity-mapping-transactional %})은 여러 DB 작업을 하나로 묶는 것이고, Spring에서는 `@Transactional`을 붙인다.

보기만 하는 메서드에는 `readOnly = true`를 더 적을 수 있다. 박물관에 **관람권**으로 들어가는 것과 비슷하다. 볼 수는 있지만 손댈 수는 없다.

빵 재고를 10으로 두고, 읽기 전용 메서드에서 네 가지를 해 봤다.

| 한 일 | 결과 | 재고 |
|---|---|---|
| 그냥 조회 | 된다 | 10 |
| 잠그면서 조회 (`FOR UPDATE`) | **오류** | 10 |
| `UPDATE` SQL 실행 | **오류** | 10 |
| 엔티티 값을 9로 바꿈 | 오류 없음 | **10** |

`FOR UPDATE`는 "내가 곧 바꿀 테니 아무도 손대지 마"라고 행을 잠그는 조회다. 그래서 조회인데도 거절당한다. 이때 MySQL이 보낸 메시지는 이렇다.

```text
Cannot execute statement in a READ ONLY transaction.
```

가장 조심할 것은 마지막 줄이다. **오류가 없는데 저장도 안 됐다.** JPA는 원래 메서드가 끝날 때 바뀐 값을 찾아 `UPDATE`를 보낸다. 읽기 전용이면 이 일을 건너뛴다. 관람권과 다른 점이 여기다. 박물관에서는 직원이 말리지만, 이 경우에는 아무도 알려 주지 않는다.

## 트랜잭션 안에서 또 열면 몇 개가 될까?

이번에는 주문 메서드가 재고 메서드를 부른다. 둘 다 `@Transactional`이 붙어 있다.

<p class="code-file"><b>OrderService.java</b> <span>예시 코드. 먼저 불리는 바깥쪽</span></p>

```java
@Transactional
public void order() {
    stockService.look();
}
```

<p class="code-file"><b>StockService.java</b> <span>예시 코드. 안에서 불리는 쪽</span></p>

```java
@Transactional(readOnly = true)
public int look() {
    // 재고를 FOR UPDATE로 조회한다
    return repository.findWithLock(1L).getStock();
}
```

`@Transactional`이 두 개니까 트랜잭션도 두 개일 것 같다. 실제로는 **하나**다. 이미 열린 것이 있으면 새로 열지 않고 그 안에 들어간다. 이것을 **합류**라고 한다.

이미 출발한 버스에 중간에 타는 것과 같다. 내가 어디로 가고 싶든, 버스는 **기사가 정한 길**로 간다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>look()을 바로 부르면</small><div class="flow down"><span class="node key">look() <small>읽기 전용으로 새로 연다</small></span><i class="ar">↓</i><span class="node">FOR UPDATE</span></div><span class="big bad">오류</span></div>
<div class="pane"><small>order()가 look()을 부르면</small><div class="flow down"><span class="node key">order() <small>쓰기용으로 먼저 연다</small></span><i class="ar">↓</i><span class="node off">look() <small>합류. 읽기 전용은 무시된다</small></span><i class="ar">↓</i><span class="node">FOR UPDATE</span></div><span class="big">통과</span></div>
</div>
<figcaption>look()의 코드는 한 글자도 다르지 않다. 누가 먼저 열었는지만 다르다.</figcaption>
</figure>

정말 그런지 `look()` 안에서 "지금 읽기 전용이야?"를 찍어 봤다.

| 부른 방법 | 트랜잭션을 연 메서드 | 읽기 전용? |
|---|---|---|
| `look()`을 바로 | `look` | `true` |
| `order()` 안에서 | `order` | **`false`** |

Spring 공식 문서도 합류하면 안쪽에 적은 **읽기 전용, 격리 수준, 시간 제한**을 조용히 무시한다고 설명한다. 격리 수준은 [남이 바꾼 값을 어디까지 볼지]({{ site.baseurl }}{% post_url 2027-01-02-mysql-isolation-level-snapshot %}) 정하는 설정이다.

## 거꾸로면 어떻게 될까?

이번에는 **읽기 전용 메서드가 파는 메서드를** 부른다. 파는 쪽에는 그냥 `@Transactional`을 붙였다.

버스 규칙은 그대로다. 먼저 연 쪽이 읽기 전용이니, 안에서 파는 것도 읽기 전용이 된다.

| 안쪽에서 파는 방법 | 결과 | 재고 |
|---|---|---|
| `UPDATE` SQL 실행 | 오류 | 10 |
| 엔티티 값을 9로 바꿈 | **오류 없음** | **10** |

두 번째가 더 찾기 어렵다. 파는 메서드만 보면 틀린 곳이 없다. 저장이 안 되는 이유는 **그 메서드를 부른 쪽**에 있다.

<div class="note"><b>저장이 안 되는데 오류도 없다면?</b><p>그 메서드만 보지 말고, 누가 불렀는지 위로 따라간다. 클래스 위에 <code>@Transactional(readOnly = true)</code>가 붙어 있는지도 본다. 클래스에 붙이면 그 안의 메서드에 모두 적용된다. 메서드에 따로 적은 것이 있으면 그쪽이 먼저다.</p></div>

## 테스트는 통과했는데 왜 실제로는 오류일까?

테스트에도 `@Transactional`을 붙일 수 있다. 그러면 테스트가 끝날 때 넣은 데이터를 **자동으로 되돌려 준다.** 편해서 자주 쓴다.

그런데 이때 버스를 먼저 출발시키는 것은 **테스트**다. 서비스는 거기에 합류한다.

<p class="code-file"><b>StockServiceTest.java</b> <span>예시 코드. 같은 메서드를 두 가지로 시험한다</span></p>

```java
// ① 통과한다. 테스트가 쓰기용으로 먼저 열었다
@Test
@Transactional
void 테스트가_먼저_연다() {
    stockService.look();
}

// ② 오류가 난다. 실제 서버와 같다
@Test
void 서비스가_직접_연다() {
    stockService.look();
}
```

①만 있으면 `look()`에 적은 읽기 전용은 **한 번도 시험되지 않는다.** ②는 데이터를 되돌려 주지 않으니, 넣은 데이터를 직접 지워야 한다.

<div class="note stuck"><b>테스트는 모두 통과했는데 쿠폰 목록이 500이었다</b><p>프로젝트에서 쿠폰 목록 조회에 잠금이 실수로 붙었다. 목록은 읽기 전용이라 실제 서버에서는 오류가 났다. 그런데 테스트 클래스에 <code>@Transactional</code>이 있어서, 테스트에서는 잠금이 그냥 통과했다.</p><p>실제로 실행해 본 팀원이 먼저 알려 줬다. 잠금을 원래 자리로 옮기고, 트랜잭션 없이 목록을 조회하는 테스트를 더했다. 자세한 과정은 <a href="https://zoohiz.github.io/2027/01/02/locori-ci-blind-spots.html">CI는 통과했는데 쿠폰 목록은 500이었다</a>에 적었다.</p></div>

## 꼭 따로 열어야 한다면?

합류하지 않고 **새 버스를 부르는** 방법도 있다. `REQUIRES_NEW`를 적으면 된다.

<p class="code-file"><b>StockService.java</b> <span>예시 코드. 항상 새로 연다</span></p>

```java
@Transactional(propagation = Propagation.REQUIRES_NEW)
public void sell() {
    repository.decrease(1L);
}
```

이렇게 "이미 열린 것이 있을 때 어떻게 할지" 정하는 설정을 **전파**(propagation)라고 한다. 아무것도 안 적으면 합류하는 `REQUIRED`다.

둘의 차이는 **바깥이 실패할 때** 잘 보인다. 재고를 하나 판 다음, 바깥 메서드에서 일부러 오류를 냈다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>REQUIRED (기본)</small><div class="flow down"><span class="node">sell() <small>합류해서 하나 판다</small></span><i class="ar">↓</i><span class="node off">바깥에서 오류 <small>모두 취소</small></span></div><span class="big">재고 10</span></div>
<div class="pane"><small>REQUIRES_NEW</small><div class="flow down"><span class="node key">sell() <small>따로 열고 바로 확정</small></span><i class="ar">↓</i><span class="node off">바깥에서 오류 <small>바깥만 취소</small></span></div><span class="big">재고 9</span></div>
</div>
<figcaption>주문은 실패했는데 빵만 줄었다. 재고라면 왼쪽이 맞다.</figcaption>
</figure>

그래서 `REQUIRES_NEW`는 "실패해도 시도한 기록은 남긴다"처럼 **따로 남아야 하는 일**에 쓴다. 공짜도 아니다. 바깥이 기다리는 동안 DB 연결을 하나 더 쓴다. 동시에 많이 부르면 연결이 모자라 서로 기다리다 멈출 수 있다.

<div class="note"><b>안쪽 오류를 잡았는데 왜 전부 취소될까?</b><p>합류한 안쪽에서 오류가 나면, 바깥에서 <code>try-catch</code>로 잡아도 저장되지 않는다. 한 버스라서 안쪽이 이미 "이건 취소"라고 표시해 뒀기 때문이다. 바깥이 확정하려는 순간 <code>UnexpectedRollbackException</code>이 난다. 실제로 해 보니 재고도 10 그대로였다.</p></div>

<div class="choose"><b>언제 무엇을 쓸까</b><ul>
<li><span>조회만 한다</span><b><code>@Transactional(readOnly = true)</code></b></li>
<li><span>함께 성공하고 함께 취소해야 한다</span><b>그냥 <code>@Transactional</code>. 합류한다</b></li>
<li><span>바깥이 실패해도 남아야 한다</span><b><code>REQUIRES_NEW</code></b></li>
<li><span>읽기 전용 같은 설정이 맞는지 시험한다</span><b>테스트에 <code>@Transactional</code>을 붙이지 않는다</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>합류하면 <b>먼저 연 쪽의 설정</b>을 따른다.</p>
<ol>
<li><span>읽기 전용이라고 적었는데 잠금이 통과한다</span><b>바깥이 쓰기용으로 먼저 열었다</b></li>
<li><span>값을 바꿨는데 오류 없이 저장이 안 된다</span><b>바깥이 읽기 전용인지 본다</b></li>
<li><span>테스트만 통과한다</span><b>테스트의 <code>@Transactional</code>을 떼고 다시 돌려 본다</b></li>
<li><span>바깥과 상관없이 남겨야 한다</span><b><code>REQUIRES_NEW</code>로 따로 연다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>쓰기용 메서드가 읽기 전용 메서드를 불렀다. 트랜잭션은 몇 개일까?</span></summary><p>하나다. 안쪽은 합류하고, 안쪽에 적은 읽기 전용은 무시된다.</p></details>
<details><summary><span>읽기 전용 메서드에서 엔티티의 값을 바꾸면 오류가 날까?</span></summary><p>나지 않는다. 대신 저장도 안 된다. JPA가 바뀐 값을 찾아 <code>UPDATE</code>를 보내는 일을 건너뛰기 때문이다.</p></details>
<details><summary><span>테스트에 <code>@Transactional</code>을 붙이면 무엇을 놓칠 수 있을까?</span></summary><p>서비스에 적은 읽기 전용이나 격리 수준이다. 테스트가 먼저 열어서 서비스의 설정은 쓰이지 않는다.</p></details>
<details><summary><span>주문이 실패하면 재고도 되돌려야 한다. <code>REQUIRES_NEW</code>를 쓸까?</span></summary><p>쓰지 않는다. 재고만 먼저 확정돼서, 주문이 실패해도 줄어든 채로 남는다.</p></details>
</div>

이제 누구의 설정을 따르는지는 알았다. 남은 것은 여럿이 같은 빵을 동시에 살 때 어떻게 막을지다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>비관적 락과 낙관적 락</b>: 미리 잠글지, 저장할 때 확인할지 고른다. 같은 재고를 여럿이 바꿀 때 필요하다.</li>
<li><b>프록시와 내부 호출</b>: 같은 클래스 안에서 부르면 <code>@Transactional</code>이 아예 동작하지 않는다. <code>REQUIRES_NEW</code>를 적었는데 그대로라면 이것부터 본다.</li>
<li><b>커넥션 풀</b>: 앱이 미리 만들어 둔 DB 연결 묶음이다. <code>REQUIRES_NEW</code>를 쓰면 왜 연결이 모자랄 수 있는지 알 수 있다.</li>
<li><b>변경 감지(dirty checking)</b>: JPA가 바뀐 값을 찾아 저장하는 방법이다. 읽기 전용에서 저장이 안 되는 이유와 이어진다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html">Spring: 트랜잭션 전파</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html">Spring: @Transactional 설정</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/tx.html">Spring: 테스트의 트랜잭션</a></li>
</ul>
<p>결과는 Spring Boot 4.1.3, MySQL 8.4.13에서 직접 실행해 확인했다.</p>
</section>
