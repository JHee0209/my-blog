---
layout: post
title: "트랜잭션 안에서 또 트랜잭션을 열면? 읽기 전용과 합류"
date: 2027-01-02 15:00:00 +0900
categories: [개념]
area: jpa
tags: [Spring, Transaction, JPA]
snippet: |
  @Transactional(readOnly = true)
  public void read(Long id) {
      // 조회수를 올린다
      // 오류는 없는데 그대로다
      viewService.addView(id);
  }
look: new
---

게시글을 열 때마다 조회수를 1 올리게 만들었다고 하자. 오류는 하나도 없다. 그런데 **조회수가 계속 10이다.** 조회수를 올리는 코드만 보면 틀린 곳이 없다. 이유는 그 코드를 **부른 쪽**에 있다.

<dl class="gist">
<div><dt>읽기 전용</dt><dd>이 트랜잭션에서는 <b>조회만 하겠다고 알리는 설정</b>이다. 값을 바꿔도 저장하지 않는다.</dd></div>
<div><dt>합류</dt><dd>이미 열린 트랜잭션이 있으면 새로 열지 않고 <b>그 안에 들어가는 것</b>이다. 그래서 먼저 연 쪽의 설정을 따른다.</dd></div>
<div><dt>왜 알아야 하나</dt><dd>안쪽 메서드에 적은 설정이 <b>조용히 무시될</b> 수 있다. 오류도 경고도 없다.</dd></div>
</dl>

## 읽기 전용 트랜잭션이 뭘까?

[트랜잭션]({{ site.baseurl }}{% post_url 2026-11-03-jpa-entity-mapping-transactional %})은 **모두 성공하거나 모두 취소되어야 하는 DB 작업 묶음**이다. Spring에서는 메서드에 `@Transactional`을 붙이면, 메서드가 시작할 때 열고 무사히 끝나면 확정한다.

**읽기 전용**(read-only) 트랜잭션은 **조회만 하겠다고 미리 알리고 여는 트랜잭션**이다. `@Transactional(readOnly = true)`라고 적는다. Spring은 이 말을 두 곳에 전한다.

- **JPA**: 바뀐 값을 찾아 저장하는 일을 건너뛴다. 조회만 하니 필요 없는 일을 줄이는 것이다.
- **MySQL**: 값을 바꾸거나 바꾸려고 잠그는 SQL을 거절한다.

다만 Spring 문서는 읽기 전용을 **힌트**라고 설명한다. DB에 따라 거절하지 않을 수도 있다. 여기서는 MySQL을 기준으로 본다.

JPA가 하는 일을 이해하려면 **변경 감지**(dirty checking)를 알아야 한다. 변경 감지는 **트랜잭션이 끝날 때 JPA가 처음 읽은 값과 지금 값을 비교해서, 달라졌으면 `UPDATE`를 보내는 기능**이다. 그래서 JPA에서는 저장하라고 따로 적지 않아도 저장된다. 읽기 전용이면 바로 이 일을 하지 않는다.

문서를 보기 전용 링크로 여는 것과 비슷하다. 다만 보기 전용 문서는 고치려고 하면 막아 주는데, JPA는 **아무 말 없이 저장만 안 한다.**

조회수가 10인 글을 읽기 전용 메서드에서 네 가지로 다뤄 봤다.

| 한 일 | 결과 | 조회수 |
|---|---|---|
| 그냥 조회 | 된다 | 10 |
| 잠그면서 조회 (`FOR UPDATE`) | **오류** | 10 |
| `UPDATE` SQL 실행 | **오류** | 10 |
| 엔티티 값을 11로 바꿈 | 오류 없음 | **10** |

`FOR UPDATE`는 **읽은 줄을 남이 못 바꾸게 잠그는 조회**다. 바꾸려고 잠그는 것이라서 조회인데도 거절당한다. 이때 MySQL이 보낸 메시지는 이렇다.

```text
Cannot execute statement
in a READ ONLY transaction.
```

가장 조심할 것은 마지막 줄이다. **오류가 없는데 저장도 안 됐다.** 변경 감지를 건너뛰어서 `UPDATE`를 아예 보내지 않았기 때문이다. MySQL은 거절할 SQL을 받은 적이 없으니 오류도 나지 않는다.

## 전파와 합류가 뭘까?

**전파**(propagation)는 **이미 열린 트랜잭션이 있을 때 어떻게 할지 정하는 설정**이다. `@Transactional`이 붙은 메서드가 `@Transactional`이 붙은 다른 메서드를 부를 때 쓰인다. 바깥의 트랜잭션이 안쪽까지 이어질지 정해서 전파라고 부른다.

방법은 여러 가지인데, 여기서는 둘만 본다.

| 전파 | 이미 열린 것이 있으면 | 없으면 |
|---|---|---|
| `REQUIRED` (기본) | 그 안에 들어간다 | 새로 연다 |
| `REQUIRES_NEW` | 그래도 새로 연다 | 새로 연다 |

**합류**(participate)는 `REQUIRED`처럼 **새로 열지 않고 이미 열린 트랜잭션 안에 들어가는 것**이다. `@Transactional`이 두 개여도 실제 DB 트랜잭션은 **하나**다. 그래서 두 가지가 따라온다.

1. **설정도 하나다.** 읽기 전용인지는 트랜잭션을 열 때 정한다. 이미 열린 뒤에 들어온 쪽의 설정은 쓰이지 않는다.
2. **결과도 하나다.** 함께 확정되고 함께 취소된다.

이미 출발한 버스에 중간에 타는 것과 비슷하다. 버스는 먼저 정해진 길로 간다. 다만 버스는 중간에 혼자 내릴 수 있지만, 합류하면 끝까지 함께 간다.

Spring 공식 문서도 기본 설정에서는 합류할 때 안쪽에 적은 **읽기 전용, 격리 수준, 시간 제한**을 조용히 무시한다고 설명한다. 격리 수준은 [남이 바꾼 값을 어디까지 볼지]({{ site.baseurl }}{% post_url 2027-01-02-mysql-isolation-level-snapshot %}) 정하는 설정이다.

## 합류하면 왜 설정이 무시될까?

### 읽기 전용이 쓰기용을 부를 때

처음에 본 조회수 이야기다. 글을 읽는 `read()`가 조회수를 올리는 `addView()`를 부른다.

<p class="code-file"><b>PostService.java</b> <span>예시 코드. 먼저 불리는 바깥쪽</span></p>

```java
@Transactional(readOnly = true)
public Post read(Long id) {
    viewService.addView(id);
    return repository.findById(id).orElseThrow();
}
```

<p class="code-file"><b>ViewService.java</b> <span>예시 코드. 안에서 불리는 쪽</span></p>

```java
@Transactional
public void addView(Long id) {
    Post post = repository.findById(id).orElseThrow();
    // 조회수를 1 올린다
    post.increaseViews();
}
```

`addView()`에는 읽기 전용이 없으니 저장될 것 같다. 하지만 `read()`가 **읽기 전용으로 먼저 열었다.** `addView()`는 거기에 합류하므로 똑같이 읽기 전용이 된다. 변경 감지를 하지 않아서 조회수가 저장되지 않는다.

<figure class="fig">
<div class="duo">
<div class="pane good"><small>addView()를 바로 부르면</small><div class="flow down"><span class="node key">addView() <small>쓰기용으로 새로 연다</small></span><i class="ar">↓</i><span class="node">조회수를 11로</span></div><span class="big ok">11</span></div>
<div class="pane"><small>read()가 addView()를 부르면</small><div class="flow down"><span class="node key">read() <small>읽기 전용으로 먼저 연다</small></span><i class="ar">↓</i><span class="node off">addView() <small>합류. 여기도 읽기 전용이 된다</small></span><i class="ar">↓</i><span class="node">조회수를 11로</span></div><span class="big bad">그대로 10</span></div>
</div>
<figcaption>addView()의 코드는 똑같다. 누가 먼저 열었는지만 다르다.</figcaption>
</figure>

**고치는 법**은 간단하다. `read()`는 이제 보기만 하는 메서드가 아니다. 그러니 `readOnly = true`를 뺀다.

<div class="note"><b>저장이 안 되는데 오류도 없다면?</b><p>그 메서드만 보지 말고, 누가 불렀는지 위로 따라간다. 클래스 위에 <code>@Transactional(readOnly = true)</code>가 붙어 있는지도 본다. 클래스에 붙이면 그 안의 메서드에 모두 적용된다. 메서드에 따로 적은 것이 있으면 그쪽이 먼저다.</p></div>

### 쓰기용이 읽기 전용을 부를 때

규칙은 같다. 먼저 연 쪽이 쓰기용이니, 안쪽에 적은 읽기 전용이 **무시된다.**

읽기 전용 메서드 안에서 `FOR UPDATE`로 글을 잠가 봤다. 아까는 오류가 났던 일이다.

| 부른 방법 | 안에서 읽기 전용? | 잠그는 조회 |
|---|---|---|
| 바로 부름 | `true` | **오류** |
| 쓰기용 메서드 안에서 부름 | **`false`** | 통과 |

똑같은 코드인데 부른 곳에 따라 오류가 나기도 하고 통과하기도 한다.

## 테스트는 통과했는데 왜 실제로는 오류일까?

**테스트 트랜잭션**은 **테스트를 실행하기 전에 열고, 끝나면 취소하는 트랜잭션**이다. 취소(롤백)는 바꾼 것을 모두 되돌리는 것이다. 그래서 테스트가 넣은 데이터가 남지 않는다.

테스트에 `@Transactional`을 붙이면 이렇게 동작한다. 편하지만 문제가 하나 있다. 트랜잭션을 **테스트가 먼저 연다.** 서비스는 거기에 합류하니, 서비스에 적은 설정은 무시된다. 방금 본 "쓰기용이 읽기 전용을 부를 때"와 같다.

<p class="code-file"><b>PostServiceTest.java</b> <span>예시 코드. 읽기 전용인데 실수로 잠그는 메서드를 시험한다</span></p>

```java
// ① 통과한다. 테스트가 쓰기용으로 먼저 열었다
@Test
@Transactional
void 테스트가_먼저_연다() {
    postService.findList();
}

// ② 오류가 난다. 실제 서버와 같다
@Test
void 서비스가_직접_연다() {
    postService.findList();
}
```

①만 있으면 `findList()`에 적은 읽기 전용은 **한 번도 시험되지 않는다.** ②는 데이터를 되돌려 주지 않으니, 넣은 데이터를 직접 지워야 한다.

<div class="note stuck"><b>테스트는 모두 통과했는데 쿠폰 목록이 500이었다</b><p>프로젝트에서 쿠폰 목록 조회에 잠금이 실수로 붙었다. 목록은 읽기 전용이라 실제 서버에서는 오류가 났다. 그런데 테스트 클래스에 <code>@Transactional</code>이 있어서, 테스트에서는 잠금이 그냥 통과했다.</p><p>실제로 실행해 본 팀원이 먼저 알려 줬다. 잠금을 원래 자리로 옮기고, 트랜잭션 없이 목록을 조회하는 테스트를 더했다. 자세한 과정은 <a href="https://zoohiz.github.io/2027/01/02/locori-ci-blind-spots.html">CI는 통과했는데 쿠폰 목록은 500이었다</a>에 적었다.</p></div>

## REQUIRES_NEW가 뭘까?

`REQUIRES_NEW`는 **이미 열린 트랜잭션이 있어도 항상 새 트랜잭션을 여는 전파 설정**이다. 이름도 "새것이 필요하다"는 뜻이다. 이렇게 동작한다.

1. 바깥 트랜잭션을 잠시 멈춰 둔다.
2. 새 트랜잭션을 열어 안쪽 일을 한다. 이때는 **자기 설정**을 쓴다.
3. 안쪽이 끝나면 바로 확정하거나 취소한다.
4. 바깥 트랜잭션을 이어서 한다.

<p class="code-file"><b>ViewService.java</b> <span>예시 코드. 항상 새로 연다</span></p>

```java
@Transactional(
    propagation = Propagation.REQUIRES_NEW)
public void addView(Long id) {
    repository.increaseViews(id);
}
```

합류와 달리 트랜잭션이 **두 개**다. 그래서 바깥이 나중에 실패해도 안쪽에서 확정한 것은 남는다. 조회수를 올린 다음, 바깥 메서드에서 일부러 오류를 내 봤다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>REQUIRED (기본)</small><div class="flow down"><span class="node">addView() <small>합류해서 1 올린다</small></span><i class="ar">↓</i><span class="node off">바깥에서 오류 <small>모두 취소</small></span></div><span class="big">조회수 10</span></div>
<div class="pane"><small>REQUIRES_NEW</small><div class="flow down"><span class="node key">addView() <small>따로 열고 바로 확정</small></span><i class="ar">↓</i><span class="node off">바깥에서 오류 <small>바깥만 취소</small></span></div><span class="big">조회수 11</span></div>
</div>
<figcaption>오른쪽은 글을 보여 주지 못했는데 조회수는 올랐다.</figcaption>
</figure>

조회수라면 둘 중 무엇이든 큰일은 아니다. 하지만 **결제와 주문**처럼 함께 성공해야 하는 일을 따로 열면, 주문은 실패했는데 결제 기록만 남을 수 있다. 그래서 `REQUIRES_NEW`는 "실패해도 시도한 기록은 남긴다"처럼 **따로 남아야 하는 일**에만 쓴다.

DB 연결도 하나 더 쓴다. 멈춰 둔 바깥이 자기 연결을 계속 쥐고 있기 때문이다. 동시에 많이 부르면 연결이 모자라 서로 기다리다 멈출 수 있다.

<div class="note"><b>안쪽 오류를 잡았는데 왜 전부 취소될까?</b><p>합류한 안쪽에서 오류가 나면, 바깥에서 <code>try-catch</code>로 잡아도 저장되지 않는다. 트랜잭션이 하나뿐이라, 안쪽에서 오류가 난 순간 <b>전체에 "취소할 것"이라고 표시</b>되기 때문이다. 바깥이 확정하려는 순간 <code>UnexpectedRollbackException</code>이 난다. 실제로 해 보니 조회수도 10 그대로였다.</p></div>

## 그럼 무엇을 골라야 할까?

<div class="choose"><b>언제 무엇을 쓸까</b><ul>
<li><span>조회만 한다</span><b><code>@Transactional(readOnly = true)</code></b></li>
<li><span>함께 성공하고 함께 취소해야 한다</span><b>그냥 <code>@Transactional</code>. 합류한다</b></li>
<li><span>바깥이 실패해도 남아야 한다</span><b><code>REQUIRES_NEW</code></b></li>
<li><span>읽기 전용 같은 설정이 맞는지 시험한다</span><b>테스트에 <code>@Transactional</code>을 붙이지 않는다</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>합류하면 트랜잭션은 하나이고, <b>먼저 연 쪽의 설정</b>을 따른다.</p>
<ol>
<li><span>값을 바꿨는데 오류 없이 저장이 안 된다</span><b>바깥이 읽기 전용인지 본다</b></li>
<li><span>읽기 전용이라고 적었는데 잠금이 통과한다</span><b>바깥이 쓰기용으로 먼저 열었다</b></li>
<li><span>테스트만 통과한다</span><b>테스트의 <code>@Transactional</code>을 떼고 다시 돌려 본다</b></li>
<li><span>바깥과 상관없이 남겨야 한다</span><b><code>REQUIRES_NEW</code>로 따로 연다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>쓰기용 메서드가 읽기 전용 메서드를 불렀다. 트랜잭션은 몇 개일까?</span></summary><p>하나다. 기본 전파는 <code>REQUIRED</code>라서 안쪽은 합류하고, 안쪽에 적은 읽기 전용은 무시된다.</p></details>
<details><summary><span>읽기 전용 메서드에서 엔티티의 값을 바꾸면 오류가 날까?</span></summary><p>나지 않는다. 대신 저장도 안 된다. 변경 감지를 건너뛰어서 <code>UPDATE</code>를 보내지 않기 때문이다.</p></details>
<details><summary><span>테스트에 <code>@Transactional</code>을 붙이면 무엇을 놓칠 수 있을까?</span></summary><p>서비스에 적은 읽기 전용이나 격리 수준이다. 테스트가 먼저 열어서 서비스의 설정은 쓰이지 않는다.</p></details>
<details><summary><span>결제가 실패하면 주문도 취소해야 한다. 주문에 <code>REQUIRES_NEW</code>를 쓸까?</span></summary><p>쓰지 않는다. 주문만 먼저 확정돼서, 결제가 실패해도 주문이 남는다.</p></details>
</div>

조회수도 여럿이 동시에 올리면 숫자가 안 맞을 수 있다. 막는 방법은 [비관적 락과 낙관적 락]({{ site.baseurl }}{% post_url 2027-01-02-pessimistic-optimistic-lock %})에 적었다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>비관적 락과 낙관적 락</b>: 미리 잠글지, 저장할 때 확인할지 고른다. 같은 값을 여럿이 바꿀 때 필요하다.</li>
<li><b>프록시와 내부 호출</b>: 같은 클래스 안에서 부르면 <code>@Transactional</code>이 아예 동작하지 않는다. <code>REQUIRES_NEW</code>를 적었는데 그대로라면 이것부터 본다.</li>
<li><b>커넥션 풀</b>: 앱이 미리 만들어 둔 DB 연결 묶음이다. <code>REQUIRES_NEW</code>를 쓰면 왜 연결이 모자랄 수 있는지 알 수 있다.</li>
<li><b>영속성 컨텍스트</b>: JPA가 읽은 엔티티를 모아 두는 곳이다. 변경 감지가 처음 값을 어떻게 기억하는지 알 수 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html">Spring: 트랜잭션 전파</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html">Spring: @Transactional 설정</a></li>
<li><a href="https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/annotation/Transactional.html">Spring: readOnly의 뜻</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/tx.html">Spring: 테스트의 트랜잭션</a></li>
</ul>
<p>결과는 Spring Boot 4.1.3, MySQL 8.4.13에서 같은 구조의 코드로 실행해 확인했다.</p>
</section>
