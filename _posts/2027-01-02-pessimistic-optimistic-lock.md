---
layout: post
title: "동시에 누르면 누가 먼저일까? 비관적 락과 낙관적 락"
date: 2027-01-02 15:30:00 +0900
categories: [개념]
area: jpa
tags: [JPA, Lock, Concurrency]
snippet: |
  // 비관적 락: 먼저 잠근다
  @Lock(LockModeType.PESSIMISTIC_WRITE)

  // 낙관적 락: 저장할 때 확인한다
  @Version
  private Long version;
look: new
---

콘서트 표가 10장 남았다. 10명이 동시에 예매를 눌렀고, 모두 "예매 완료"를 봤다. 그런데 남은 표를 보니 **아직 9장**이다. 표가 늘어난 것도 아닌데 왜 그럴까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>여럿이 같은 값을 동시에 바꾸면 <b>앞사람이 바꾼 것을 덮어쓴다.</b></dd></div>
<div><dt>비관적 락</dt><dd>겹칠 것이라고 보고 <b>읽을 때 미리 잠그는</b> 방법이다. 다음 사람은 기다린다.</dd></div>
<div><dt>낙관적 락</dt><dd>거의 안 겹친다고 보고 잠그지 않는다. <b>저장할 때 바뀌었는지 확인하는</b> 방법이다. 바뀌었으면 실패한다.</dd></div>
</dl>

## 갱신 분실이 뭘까?

**갱신 분실**(lost update)은 **둘이 같은 값을 읽고 각자 바꿔 저장해서, 먼저 저장한 변경이 사라지는 것**이다. 갱신은 값을 바꾼다는 뜻이다. 표가 1장만 줄어든 이유가 이것이다.

값을 바꾸는 코드는 보통 **읽고, 계산하고, 저장하는** 세 단계다. 내가 읽은 뒤 저장하기 전에 남이 먼저 저장하면 문제가 생긴다. 나는 그것을 모른 채 옛날 값으로 계산한 결과를 덮어쓴다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>지우</small><div class="flow down"><span class="node">남은 표를 본다 <small>10장</small></span><i class="ar">↓</i><span class="node">1을 뺀다 <small>10 - 1</small></span><i class="ar">↓</i><span class="node key">9를 저장</span></div></div>
<div class="pane"><small>민서</small><div class="flow down"><span class="node">남은 표를 본다 <small>아직 10장</small></span><i class="ar">↓</i><span class="node">1을 뺀다 <small>10 - 1</small></span><i class="ar">↓</i><span class="node key">9를 저장</span></div></div>
</div>
<figcaption>2장이 팔렸으니 8이어야 한다. 그런데 둘 다 9를 저장했다.</figcaption>
</figure>

10명이 모두 이렇게 겹치면 10장이 팔려도 9가 남는다.

`@Transactional`을 붙여도 막지 못한다. **트랜잭션**은 여러 작업이 모두 성공하거나 모두 취소되게 묶는 것이다. 다른 사람을 기다리게 하는 기능이 아니다.

## 락이 뭘까?

**락**(lock)은 우리말로 잠금이다. **여럿이 같은 데이터를 동시에 바꿔도 앞사람의 변경이 사라지지 않게 막는 방법**이다. 갱신 분실을 막는 길은 두 가지다.

- **겹치지 않게 한다.** 한 명이 끝날 때까지 다음 사람이 기다린다. 이것이 비관적 락이다.
- **겹친 것을 알아챈다.** 기다리지 않고 하되, 저장할 때 겹쳤으면 멈춘다. 이것이 낙관적 락이다.

이름은 **충돌을 어떻게 예상하느냐**에서 왔다. 충돌은 둘이 같은 데이터를 동시에 바꾸려는 것이다. 비관적은 "분명 충돌한다"고 보고, 낙관적은 "거의 충돌하지 않는다"고 본다.

## 비관적 락이 뭘까?

**비관적 락**(pessimistic lock)은 **데이터를 읽을 때 미리 잠가서, 내 트랜잭션이 끝날 때까지 남이 바꾸지 못하게 하는 방법**이다. 잠그는 일은 DB가 한다.

1. 읽으면서 그 줄을 잠근다.
2. 같은 줄을 잠그거나 바꾸려는 사람은 기다린다.
3. 내 트랜잭션이 끝나면 잠금이 저절로 풀린다.
4. 다음 사람이 **내가 바꾼 최신 값**을 읽는다.

4번 덕분에 옛날 값으로 계산할 일이 없다. 화장실 문을 잠그고 쓰는 것과 비슷하다. 예매에 넣으면 이렇게 된다.

<figure class="fig">
<div class="flow down"><span class="node key">지우가 잠근다 <small>10장을 본다</small></span><i class="ar">↓</i><span class="node off">민서는 기다린다</span><i class="ar">↓</i><span class="node">지우가 9를 저장하고 끝낸다 <small>잠금이 풀린다</small></span><i class="ar">↓</i><span class="node key">민서가 잠근다 <small>이제 9장을 본다</small></span><i class="ar">↓</i><span class="node">민서가 8을 저장한다</span></div>
<figcaption>민서는 기다린 덕분에 10이 아니라 9를 봤다.</figcaption>
</figure>

JPA에서는 조회하는 메서드에 `@Lock`을 붙인다.

<p class="code-file"><b>ConcertRepository.java</b> <span>예시 코드. 조회하면서 잠근다</span></p>

```java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select c from Concert c where c.id = :id")
Optional<Concert> findWithLock(Long id);
```

`PESSIMISTIC_WRITE`는 "바꾸려고 읽으니 잠가 달라"는 뜻이다. JPA가 SQL 끝에 `FOR UPDATE`를 붙이고, MySQL이 그것을 보고 잠근다.

화장실과 다른 점도 있다. MySQL에서 남은 표를 **그냥 보기만 하는 사람은 기다리지 않는다.** 바꾸려는 사람끼리만 줄을 선다.

<div class="note"><b>잠근 채로 오래 있으면?</b><p>뒤에 있는 사람이 모두 기다린다. 표를 잠가 놓고 카드 결제 응답까지 기다리면, 결제가 3초 걸릴 때 다음 사람도 3초를 기다린다. 잠근 뒤에는 꼭 필요한 일만 하고 빨리 끝낸다.</p></div>

## 낙관적 락이 뭘까?

**낙관적 락**(optimistic lock)은 **잠그지 않고 읽은 다음, 저장할 때 그 사이 값이 바뀌었는지 확인하는 방법**이다. 바뀌었으면 저장하지 않고 오류를 낸다.

바뀌었는지는 **버전**(version)으로 안다. 버전은 데이터가 몇 번째 수정본인지 적어 둔 번호다.

1. 데이터를 읽을 때 버전도 같이 읽는다.
2. 저장할 때 내가 읽은 버전과 지금 버전을 비교한다.
3. 같으면 저장하고 버전을 1 올린다.
4. 다르면 남이 먼저 바꾼 것이니 저장하지 않는다.

이름은 락이지만 **미리 잠그는 것은 없다.** 그래서 고치는 동안 아무도 기다리지 않는다. 대신 늦게 저장한 사람이 실패한다.

지우와 민서가 같은 공지 글을 10분씩 고친다고 하자. 비관적 락으로 그동안 잠가 두면 한 명은 10분을 기다려야 한다. 낙관적 락은 이렇게 한다.

<figure class="fig">
<div class="flow down"><span class="node">둘 다 글을 연다 <small>3번 수정본</small></span><i class="ar">↓</i><span class="node key">지우가 저장한다 <small>3번 그대로네. 저장하고 4번으로</small></span><i class="ar">↓</i><span class="node off">민서가 저장한다 <small>나는 3번을 봤는데 지금은 4번이다</small></span><i class="ar">↓</i><span class="big bad">그 사이 다른 사람이 고쳤어요</span></div>
<figcaption>번호가 다르면 덮어쓰지 않고 멈춘다. 지우가 쓴 글이 사라지지 않는다.</figcaption>
</figure>

JPA에서는 버전을 적을 칸에 `@Version`을 붙인다. 비교하고 1 올리는 일은 JPA가 한다.

<p class="code-file"><b>Post.java</b> <span>예시 코드. 버전을 적을 칸을 더한다</span></p>

```java
@Entity
public class Post {
    @Id
    private Long id;
    private String content;

    @Version
    private Long version;
}
```

JPA가 보내는 SQL을 보면 어떻게 알아채는지 보인다.

```sql
UPDATE post SET content = ?, version = ?
WHERE id = ? AND version = ?
```

`WHERE`에 버전이 들어 있다. "버전이 **내가 읽은 그대로일 때만** 바꿔 줘"라는 뜻이다. 그 사이 버전이 바뀌었으면 맞는 줄이 없어서 0줄이 바뀐다. JPA는 0줄인 것을 보고 충돌로 판단해 오류를 낸다.

### @Version만 붙이면 끝일까?

화면에서 고칠 때는 하나가 더 필요하다. `@Version`이 비교하는 것은 **서버가 저장하면서 방금 읽은 버전**이다. 민서가 10분 전에 화면에서 본 버전은 서버가 모른다. 그래서 화면이 받았던 버전을 저장할 때 같이 보낸다.

<p class="code-file"><b>PostService.java</b> <span>예시 코드. seenVersion은 화면이 처음 받은 버전이다</span></p>

```java
@Transactional
public void edit(Long id, Long seenVersion, String content) {
    Post post = repository.findById(id).orElseThrow();
    if (!post.getVersion().equals(seenVersion)) {
        throw new IllegalStateException("다른 사람이 고쳤어요");
    }
    post.change(content);
}
```

직접 해 보니 `if`가 없을 때는 `@Version`이 있어도 민서의 글이 **오류 없이 지우의 글을 덮었다.** `if`를 넣으니 민서가 막혔다.

그럼 `@Version`은 없어도 될까? 아니다. 둘이 **정말 같은 순간**에 저장하면 둘 다 `if`를 통과한다. 그때는 `@Version`이 한 명을 막아 준다.

## 둘을 바꿔 쓰면 어떻게 될까?

표 예매에 낙관적 락을 쓰면 어떻게 될까? 표 10장을 10명이 동시에 예매하게 해 봤다.

| 방법 | 예매한 사람 | 남은 표 |
|---|---|---|
| 아무것도 안 함 | 10명 | **9장** |
| 비관적 락 | 10명 | 0장 |
| 낙관적 락 | **1명** | 9장 |

낙관적 락도 숫자는 맞다. 1명이 사고 9장이 남았다. 그런데 **표가 있는데도 9명이 실패했다.** 한 명이 먼저 저장하자 나머지 9명이 읽은 버전이 모두 옛날 것이 됐기 때문이다.

실패한 사람이 다시 누르게 하면 결국 다 산다. 대신 10명이 사는 데 예매를 **55번** 시도했다. 이렇게 한꺼번에 몰리는 일에는 한 줄로 세우는 비관적 락이 낫다.

<div class="note"><b>자동으로 다시 시도하게 만들 때</b><p>다시 시도하는 반복문은 <code>@Transactional</code> <b>바깥</b>에 둔다. 버전 확인은 보통 트랜잭션이 끝날 때 일어난다. 반복문까지 한 트랜잭션에 넣으면, 반복문이 끝난 다음에 오류가 나서 다시 시도하지 못한다. 왜 하나로 묶이는지는 <a href="{{ site.baseurl }}{% post_url 2027-01-02-transaction-readonly-propagation %}">읽기 전용과 합류</a>에 적었다.</p></div>

## 그럼 무엇을 골라야 할까?

**"얼마나 자주 겹칠까?"**를 먼저 묻는다.

| | 비관적 락 | 낙관적 락 |
|---|---|---|
| 예상 | 분명 겹친다 | 거의 안 겹친다 |
| 막는 때 | 읽을 때 잠근다 | 저장할 때 확인한다 |
| 막는 도구 | DB의 잠금 | 버전 번호 |
| 겹치면 | 기다린다 | 늦은 쪽이 실패한다 |
| 내가 할 일 | 빨리 끝내기 | 실패했을 때 안내하기 |
| 어울리는 일 | 표 예매, 쿠폰 | 글, 프로필 수정 |

비관적 락을 쓸 때는 **교착 상태**(deadlock)도 조심한다. **서로 상대가 잠근 것을 기다려서 둘 다 나아가지 못하는 상태**다. 지우는 표를 잠그고 쿠폰을 기다리는데, 민서는 쿠폰을 잠그고 표를 기다리면 생긴다. MySQL은 이것을 알아채면 한쪽을 취소한다. 모두 표부터 잠그는 식으로 **순서를 맞추면** 이렇게 엇갈리지 않는다.

### 락을 안 써도 될 때

**조건부 UPDATE**는 **조건 확인과 값 바꾸기를 SQL 한 줄로 함께 하는 방법**이다. "남아 있으면 1을 뺀다"처럼 간단한 일에 쓴다.

```sql
UPDATE concert SET seats = seats - 1
WHERE id = 1 AND seats > 0
```

갱신 분실은 읽기와 저장 사이에 남이 끼어들어서 생긴다. 한 줄로 하면 **끼어들 틈이 없다.** 바뀐 줄이 1개면 예매 성공, 0개면 매진이다. 3장을 10명이 예매하게 해 보니 3명만 성공하고 7명은 매진을 받았다.

프로젝트에서도 둘을 나눠 썼다.

- **선착순 쿠폰 받기**: 남은 수만 확인하면 되니 조건부 `UPDATE`로 했다. 3장을 8명이 동시에 받는 테스트에서 정확히 3장만 나갔다.
- **예약에 쿠폰 쓰기**: 내 쿠폰인지, 기한이 남았는지, 그 가게 것인지 확인할 것이 많다. 그래서 비관적 락으로 먼저 잠그고 확인했다.

<div class="choose"><b>언제 무엇을 쓸까</b><ul>
<li><span>숫자 하나만 확인하고 바꾼다</span><b>조건부 <code>UPDATE</code></b></li>
<li><span>한꺼번에 몰리고, 확인할 것이 많다</span><b>비관적 락</b></li>
<li><span>가끔 겹치고, 겹치면 알려 주면 된다</span><b>낙관적 락</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>비관적 락은 <b>기다리게</b> 하고, 낙관적 락은 <b>늦은 쪽을 멈추게</b> 한다.</p>
<ol>
<li><span>모두 성공했는데 숫자가 안 맞는다</span><b>갱신 분실이다. 같은 값을 읽고 서로 덮어썼다</b></li>
<li><span>표 예매처럼 한꺼번에 몰린다</span><b>비관적 락으로 한 명씩 들여보낸다</b></li>
<li><span>글 수정처럼 가끔 겹친다</span><b>낙관적 락으로 저장할 때 버전을 확인한다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>@Transactional</code>만 붙이면 표가 정확히 줄어들까?</span></summary><p>아니다. 둘 다 10을 보고 둘 다 9를 저장할 수 있다. 트랜잭션은 다른 사람을 기다리게 하지 않는다.</p></details>
<details><summary><span>낙관적 락은 무엇을 미리 잠글까?</span></summary><p>아무것도 잠그지 않는다. 저장할 때 내가 읽은 버전과 지금 버전이 같은지 확인할 뿐이다.</p></details>
<details><summary><span>표가 9장 남았는데 낙관적 락에서는 왜 9명이 실패했을까?</span></summary><p>매진이라서가 아니라 버전이 바뀌어서다. 먼저 저장한 한 명 때문에 나머지가 읽은 버전은 옛날 것이 됐다.</p></details>
<details><summary><span>회원이 자기 프로필을 고친다. 어느 쪽이 어울릴까?</span></summary><p>낙관적 락이다. 겹치는 일이 거의 없어서 매번 잠글 필요가 없다. 겹치면 그때 알려 주면 된다.</p></details>
</div>

잠그고 기다렸는데도 옛날 값이 보일 때가 있다. 그 이유는 [트랜잭션 격리 수준]({{ site.baseurl }}{% post_url 2027-01-02-mysql-isolation-level-snapshot %})에 적었다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>트랜잭션 격리 수준</b>: 남이 바꾼 값을 어디까지 볼지 정한다. 잠근 뒤에도 옛날 값이 보이는 이유를 알 수 있다.</li>
<li><b>잠금 대기 시간</b>: MySQL은 기본으로 50초까지 기다린다. 사용자를 그만큼 세워 둘지 정해야 한다.</li>
<li><b>유일 제약(UNIQUE)</b>: 한 사람이 쿠폰을 두 번 받는 것은 DB가 직접 막게 할 수 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.hibernate.org/orm/7.1/userguide/html_single/#locking">Hibernate: 낙관적 락과 비관적 락</a></li>
<li><a href="https://docs.spring.io/spring-data/jpa/reference/jpa/locking.html">Spring Data JPA: @Lock</a></li>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html">MySQL 8.4: 잠그면서 읽기</a></li>
</ul>
<p>결과는 Spring Boot 4.1.3, MySQL 8.4.13에서 같은 구조의 코드로 실행해 확인했다. 예매는 겹치는 모습이 잘 보이도록 표를 본 뒤 0.1초 쉬고 저장했다.</p>
</section>
