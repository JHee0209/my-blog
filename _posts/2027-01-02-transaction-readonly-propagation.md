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
<div><dt>왜 알아야 하나</dt><dd>안쪽 메서드에 적은 설정이 <b>조용히 무시될</b> 수 있다. 오류도 경고도 없다.</dd></div>
<div><dt>어떻게 움직이나</dt><dd>이미 열린 트랜잭션이 있으면 새로 열지 않고 <b>그 안에 들어간다.</b> 이것을 합류라고 한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>그냥 <code>@Transactional</code>은 <b>먼저 열린 쪽 설정</b>을 따르고, <code>REQUIRES_NEW</code>는 새로 열어서 <b>자기 설정</b>을 쓴다.</dd></div>
</dl>

## 「읽기 전용」이라고 적으면 뭐가 달라질까?

[트랜잭션]({{ site.baseurl }}{% post_url 2026-11-03-jpa-entity-mapping-transactional %})은 여러 DB 작업을 하나로 묶는 것이다. Spring에서는 메서드에 `@Transactional`을 붙인다.

글 목록처럼 보기만 하는 메서드에는 `readOnly = true`를 더 적는다. 문서를 **보기 전용 링크**로 여는 것과 비슷하다. 읽을 수는 있지만 고칠 수는 없다.

조회수가 10인 글을 읽기 전용 메서드에서 네 가지로 다뤄 봤다.

| 한 일 | 결과 | 조회수 |
|---|---|---|
| 그냥 조회 | 된다 | 10 |
| 잠그면서 조회 (`FOR UPDATE`) | **오류** | 10 |
| `UPDATE` SQL 실행 | **오류** | 10 |
| 엔티티 값을 11로 바꿈 | 오류 없음 | **10** |

`FOR UPDATE`는 "내가 곧 바꿀 테니 기다려"라고 잠그는 조회다. 바꾸겠다는 뜻이라서 조회인데도 거절당한다. 이때 MySQL이 보낸 메시지는 이렇다.

```text
Cannot execute statement
in a READ ONLY transaction.
```

가장 조심할 것은 마지막 줄이다. **오류가 없는데 저장도 안 됐다.** JPA는 원래 트랜잭션이 끝날 때 바뀐 값을 찾아 `UPDATE`를 보낸다. 읽기 전용이면 이 일을 건너뛴다. 보기 전용 문서는 고치려고 하면 막아 주지만, 여기서는 아무도 알려 주지 않는다.

## 조회수는 왜 안 올라갔을까?

글을 읽는 메서드가 조회수 메서드를 부른다.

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

`addView()`에는 읽기 전용이 없다. 그러니 저장될 것 같다. 그런데 `@Transactional`이 두 개라고 트랜잭션도 두 개가 되는 것은 아니다. **이미 열린 것이 있으면 새로 열지 않고 그 안에 들어간다.** 이것을 **합류**라고 한다.

이미 출발한 버스에 중간에 타는 것과 같다. 내가 어디로 가고 싶든, 버스는 **기사가 정한 길**로 간다.

<figure class="fig">
<div class="duo">
<div class="pane good"><small>addView()를 바로 부르면</small><div class="flow down"><span class="node key">addView() <small>쓰기용으로 새로 연다</small></span><i class="ar">↓</i><span class="node">조회수를 11로</span></div><span class="big ok">11</span></div>
<div class="pane"><small>read()가 addView()를 부르면</small><div class="flow down"><span class="node key">read() <small>읽기 전용으로 먼저 연다</small></span><i class="ar">↓</i><span class="node off">addView() <small>합류. 여기도 읽기 전용이 된다</small></span><i class="ar">↓</i><span class="node">조회수를 11로</span></div><span class="big bad">그대로 10</span></div>
</div>
<figcaption>addView()의 코드는 똑같다. 누가 먼저 열었는지만 다르다.</figcaption>
</figure>

**고치는 법**은 간단하다. `read()`는 이제 보기만 하는 메서드가 아니다. 그러니 `readOnly = true`를 뺀다.

<div class="note"><b>저장이 안 되는데 오류도 없다면?</b><p>그 메서드만 보지 말고, 누가 불렀는지 위로 따라간다. 클래스 위에 <code>@Transactional(readOnly = true)</code>가 붙어 있는지도 본다. 클래스에 붙이면 그 안의 메서드에 모두 적용된다. 메서드에 따로 적은 것이 있으면 그쪽이 먼저다.</p></div>

## 거꾸로면 어떻게 될까?

이번에는 **쓰기용 메서드가 읽기 전용 메서드를** 부른다. 규칙은 같다. 먼저 연 쪽을 따르니, 안쪽에 적은 읽기 전용이 **무시된다.**

읽기 전용 메서드 안에서 `FOR UPDATE`로 글을 잠가 봤다. 아까는 오류가 났던 일이다.

| 부른 방법 | 안에서 읽기 전용? | 잠그는 조회 |
|---|---|---|
| 바로 부름 | `true` | **오류** |
| 쓰기용 메서드 안에서 부름 | **`false`** | 통과 |

똑같은 코드인데 부른 곳에 따라 오류가 나기도 하고 통과하기도 한다.

Spring 공식 문서도 합류하면 안쪽에 적은 **읽기 전용, 격리 수준, 시간 제한**을 조용히 무시한다고 설명한다. 격리 수준은 [남이 바꾼 값을 어디까지 볼지]({{ site.baseurl }}{% post_url 2027-01-02-mysql-isolation-level-snapshot %}) 정하는 설정이다.

## 테스트는 통과했는데 왜 실제로는 오류일까?

테스트에도 `@Transactional`을 붙일 수 있다. 그러면 테스트가 끝날 때 넣은 데이터를 **자동으로 되돌려 준다.** 편해서 자주 쓴다.

그런데 이때 버스를 먼저 출발시키는 것은 **테스트**다. 서비스는 거기에 합류한다. 방금 본 "쓰기용이 읽기 전용을 부르는" 상황과 똑같다.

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

## 꼭 따로 열어야 한다면?

합류하지 않고 **새 버스를 부르는** 방법도 있다. `REQUIRES_NEW`를 적으면 된다.

<p class="code-file"><b>ViewService.java</b> <span>예시 코드. 항상 새로 연다</span></p>

```java
@Transactional(
    propagation = Propagation.REQUIRES_NEW)
public void addView(Long id) {
    repository.increaseViews(id);
}
```

이렇게 "이미 열린 것이 있을 때 어떻게 할지" 정하는 설정을 **전파**(propagation)라고 한다. 아무것도 안 적으면 합류하는 `REQUIRED`다.

둘의 차이는 **바깥이 실패할 때** 잘 보인다. 조회수를 올린 다음, 바깥 메서드에서 일부러 오류를 냈다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>REQUIRED (기본)</small><div class="flow down"><span class="node">addView() <small>합류해서 1 올린다</small></span><i class="ar">↓</i><span class="node off">바깥에서 오류 <small>모두 취소</small></span></div><span class="big">조회수 10</span></div>
<div class="pane"><small>REQUIRES_NEW</small><div class="flow down"><span class="node key">addView() <small>따로 열고 바로 확정</small></span><i class="ar">↓</i><span class="node off">바깥에서 오류 <small>바깥만 취소</small></span></div><span class="big">조회수 11</span></div>
</div>
<figcaption>오른쪽은 글을 보여 주지 못했는데 조회수는 올랐다.</figcaption>
</figure>

조회수라면 둘 중 무엇이든 큰일은 아니다. 하지만 **결제와 주문**처럼 함께 성공해야 하는 일을 따로 열면, 주문은 실패했는데 결제 기록만 남을 수 있다. 그래서 `REQUIRES_NEW`는 "실패해도 시도한 기록은 남긴다"처럼 **따로 남아야 하는 일**에만 쓴다.

공짜도 아니다. 바깥이 기다리는 동안 DB 연결을 하나 더 쓴다. 동시에 많이 부르면 연결이 모자라 서로 기다리다 멈출 수 있다.

<div class="note"><b>안쪽 오류를 잡았는데 왜 전부 취소될까?</b><p>합류한 안쪽에서 오류가 나면, 바깥에서 <code>try-catch</code>로 잡아도 저장되지 않는다. 한 버스라서 안쪽이 이미 "이건 취소"라고 표시해 뒀기 때문이다. 바깥이 확정하려는 순간 <code>UnexpectedRollbackException</code>이 난다. 실제로 해 보니 조회수도 10 그대로였다.</p></div>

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
<li><span>값을 바꿨는데 오류 없이 저장이 안 된다</span><b>바깥이 읽기 전용인지 본다</b></li>
<li><span>읽기 전용이라고 적었는데 잠금이 통과한다</span><b>바깥이 쓰기용으로 먼저 열었다</b></li>
<li><span>테스트만 통과한다</span><b>테스트의 <code>@Transactional</code>을 떼고 다시 돌려 본다</b></li>
<li><span>바깥과 상관없이 남겨야 한다</span><b><code>REQUIRES_NEW</code>로 따로 연다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>쓰기용 메서드가 읽기 전용 메서드를 불렀다. 트랜잭션은 몇 개일까?</span></summary><p>하나다. 안쪽은 합류하고, 안쪽에 적은 읽기 전용은 무시된다.</p></details>
<details><summary><span>읽기 전용 메서드에서 엔티티의 값을 바꾸면 오류가 날까?</span></summary><p>나지 않는다. 대신 저장도 안 된다. JPA가 바뀐 값을 찾아 <code>UPDATE</code>를 보내는 일을 건너뛰기 때문이다.</p></details>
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
<li><b>변경 감지(dirty checking)</b>: JPA가 바뀐 값을 찾아 저장하는 방법이다. 읽기 전용에서 저장이 안 되는 이유와 이어진다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html">Spring: 트랜잭션 전파</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html">Spring: @Transactional 설정</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/tx.html">Spring: 테스트의 트랜잭션</a></li>
</ul>
<p>결과는 Spring Boot 4.1.3, MySQL 8.4.13에서 같은 구조의 코드로 실행해 확인했다.</p>
</section>
