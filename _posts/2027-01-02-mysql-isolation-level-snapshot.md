---
layout: post
title: "3석 남았는데 왜 나는 10석으로 보일까? 트랜잭션 격리 수준"
date: 2027-01-02 13:00:00 +0900
categories: [개념]
area: database
tags: [MySQL, Transaction, Isolation]
snippet: |
  START TRANSACTION;
  SELECT seats FROM concert WHERE id = 1;
  -- 10. 그 사이 다른 사람이 7석을 샀다
  SELECT seats FROM concert WHERE id = 1;
  -- 그래도 10
look: new
---

콘서트 좌석이 10석 남은 것을 봤다. 고민하는 사이 다른 사람이 7석을 사 갔다. 다시 조회하면 10석일까, 3석일까? **DB 설정에 따라 둘 다 나올 수 있다.** 이 글은 그 설정 이야기다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>여러 사람이 동시에 쓰면, 내가 일하는 도중에 <b>남이 바꾼 값</b>이 끼어든다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>남이 바꾼 값을 어디까지 볼지 네 단계 중에서 고른다. 이 설정이 <b>격리 수준</b>이다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>MySQL 기본값은 처음 본 화면을 <b>캡처</b>해 두고 계속 본다. 한 단계 낮추면 볼 때마다 <b>새로고침</b>한다.</dd></div>
</dl>

## 트랜잭션이 뭘까?

[트랜잭션]({{ site.baseurl }}{% post_url 2026-10-12-mysql-select-view-index-transaction %})은 **모두 성공하거나 모두 없던 일이 되어야 하는 작업 묶음**이다. 표를 살 때 "좌석 줄이기"와 "결제 기록하기"는 하나만 되면 안 된다. 그래서 둘을 묶는다.

묶음은 둘 중 하나로 끝난다.

- **확정**(`COMMIT`): 바꾼 것을 진짜로 저장한다.
- **취소**(`ROLLBACK`): 바꾼 것을 모두 되돌린다.

그러니 트랜잭션이 끝나기 전의 값은 **아직 어떻게 될지 모르는 값**이다. 그리고 DB는 여러 사람의 트랜잭션을 동시에 실행한다. 이 두 가지 때문에 다음 문제가 생긴다.

## 동시에 실행하면 어떤 문제가 생길까?

내 트랜잭션이 읽는 도중에 남의 트랜잭션이 값을 바꾸면 생기는 문제다. 세 가지가 있다.

### 더티 리드(dirty read)

**남이 아직 확정하지 않은 값을 읽는 것**이다. 더티는 "아직 정리되지 않은"이라는 뜻으로 보면 된다.

| 순서 | 다른 사람 | 내가 본 좌석 |
|---|---|---|
| 1 | 7석을 사는 중 (확정 전) | **3석** |
| 2 | 취소했다 | |
| 3 | | 진짜는 **10석** |

확정 전 값은 취소되면 사라진다. 그래서 나는 **한 번도 진짜였던 적이 없는 값**으로 판단하게 된다.

### 반복 불가능한 읽기(non-repeatable read)

**한 트랜잭션에서 같은 줄을 두 번 읽었는데 값이 다른 것**이다. 두 번 읽는 사이에 남이 그 줄을 바꾸고 확정하면 생긴다.

| 순서 | 다른 사람 | 내가 본 좌석 |
|---|---|---|
| 1 | | **10석** |
| 2 | 7석을 사고 확정했다 | |
| 3 | | **3석** |

더티 리드와 달리 3석은 진짜 값이다. 문제는 **내 작업 도중에 기준이 바뀐 것**이다. 앞에서 10석으로 한 계산과 뒤에서 3석으로 한 계산이 안 맞는다.

### 팬텀 리드(phantom read)

**같은 조건으로 두 번 조회했는데 줄의 개수가 다른 것**이다. 두 번 조회하는 사이에 남이 줄을 추가하거나 지우고 확정하면 생긴다. 팬텀은 유령이라는 뜻이다. 없던 줄이 유령처럼 나타나서 붙은 이름이다.

| 순서 | 다른 사람 | 내가 센 공연 |
|---|---|---|
| 1 | | **1개** |
| 2 | 새 공연을 등록하고 확정했다 | |
| 3 | | **2개** |

셋은 이렇게 구분한다.

| 문제 | 남이 확정했나 | 무엇이 달라지나 |
|---|---|---|
| 더티 리드 | 아니다 | 취소될 수도 있는 값을 본다 |
| 반복 불가능한 읽기 | 했다 | 있던 줄의 **값** |
| 팬텀 리드 | 했다 | 줄의 **개수** |

## 격리 수준이 뭘까?

**격리 수준**(isolation level)은 **동시에 실행되는 트랜잭션이 서로의 변경을 어디까지 볼 수 있는지 정하는 설정**이다. 격리는 떼어 놓는다는 뜻이다. 많이 떼어 놓을수록 앞의 문제가 줄어든다.

그럼 항상 가장 높게 두면 되지 않을까? 높일수록 서로 기다리는 일이 늘어날 수 있다. **정확함과 속도 사이에서 고르는 것**이라 단계가 네 개다.

- **`READ UNCOMMITTED`**: 확정하지 않은 값도 읽는다. 막아 주는 것이 없다.
- **`READ COMMITTED`**: 확정한 값만 읽는다. 다만 조회할 때마다 그때의 최신 값을 읽어서, 다시 보면 달라질 수 있다.
- **`REPEATABLE READ`**: 처음 조회한 때를 기준으로 계속 읽는다. 몇 번을 읽어도 같다. MySQL의 기본값이다.
- **`SERIALIZABLE`**: 내가 읽은 줄을 내가 끝날 때까지 남이 못 바꾼다. 트랜잭션을 한 줄로 세워 하나씩 실행한 것과 같은 결과를 낸다.

MySQL에서 그냥 `SELECT`로 조회할 때 생기는 문제는 이렇다.

| 격리 수준 | 생기는 문제 |
|---|---|
| `READ UNCOMMITTED` | 더티 리드, 반복 불가능한 읽기, 팬텀 리드 |
| `READ COMMITTED` | 반복 불가능한 읽기, 팬텀 리드 |
| `REPEATABLE READ` | 없음 |
| `SERIALIZABLE` | 없음 |

MySQL 8.4에서 좌석으로 확인해 보니 정말 달랐다. 다른 사람이 7석을 산 뒤 내가 다시 조회한 결과다.

| 격리 수준 | 상대가 확정하기 전 | 상대가 확정한 뒤 |
|---|---|---|
| `READ UNCOMMITTED` | **3** | 3 |
| `READ COMMITTED` | 10 | **3** |
| `REPEATABLE READ` | 10 | **10** |

`SERIALIZABLE`은 표에 없다. 내가 끝날 때까지 **상대가 좌석을 바꾸지 못하고 기다려서** 바뀐 값이 없기 때문이다.

<div class="note"><b>팬텀 리드는 SERIALIZABLE에서만 막힌다고 배웠다면?</b><p>여러 DB가 함께 따르는 SQL 표준은 <code>REPEATABLE READ</code>에서 팬텀 리드가 생겨도 된다고 정했다. MySQL은 표준보다 더 막아 준다. 그냥 <code>SELECT</code>로 세면 공연이 계속 1개였다.</p></div>

## 스냅숏이 뭘까?

**스냅숏**(snapshot)은 **어느 한 순간까지 확정된 데이터의 모습**이다. `REPEATABLE READ`에서 3석인데 10석이 보이는 이유가 이것이다. 예매 화면을 **캡처**해 두고 그것만 보는 것과 비슷하다.

다만 DB가 데이터를 통째로 복사하는 것은 아니다. 이렇게 동작한다.

1. 누가 값을 바꾸면 MySQL은 **바꾸기 전 값도 따로 남겨 둔다.** 3석으로 바꿔도 10석이라는 기록이 남는다.
2. 내가 조회하면 **"어느 순간까지 확정된 것을 보여 줄지"** 기준을 정한다. 이 기준이 스냅숏이다.
3. 기준보다 나중에 바뀐 값이면, 남겨 둔 **옛날 값**을 찾아 보여 준다.

이렇게 한 데이터의 여러 버전을 두고 골라 보여 주는 방식을 **MVCC**(Multi-Version Concurrency Control)라고 한다. 덕분에 남이 바꾸는 중에도 기다리지 않고 읽을 수 있다.

두 격리 수준은 **기준을 언제 정하느냐**가 다르다. `REPEATABLE READ`는 처음 조회할 때 한 번만 정한다. `READ COMMITTED`는 조회할 때마다 새로 정한다. 캡처와 **새로고침**의 차이다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>REPEATABLE READ = 캡처</small><div class="flow down"><span class="node">처음 조회 <small>10. 캡처한다</small></span><i class="ar">↓</i><span class="node off">다른 사람 <small>7석을 사고 확정</small></span><i class="ar">↓</i><span class="node">다시 조회 <small>캡처를 본다</small></span></div><span class="big">10</span></div>
<div class="pane good"><small>READ COMMITTED = 새로고침</small><div class="flow down"><span class="node">처음 조회 <small>10</small></span><i class="ar">↓</i><span class="node off">다른 사람 <small>7석을 사고 확정</small></span><i class="ar">↓</i><span class="node key">다시 조회 <small>새로고침한다</small></span></div><span class="big ok">3</span></div>
</div>
<figcaption>둘 중 하나가 틀린 것이 아니다. 무엇을 보여 주기로 했는지가 다르다.</figcaption>
</figure>

옛날 값을 보는 것이 왜 좋을까? 오늘 판 표를 정산한다고 하자. 합계를 구한 뒤 목록을 뽑는 사이에 표가 또 팔리면 둘이 안 맞는다. 같은 캡처를 보면 끝까지 맞는다.

**캡처는 언제 찍힐까?** `START TRANSACTION`을 쓴 순간이 아니라 **처음 `SELECT` 한 순간**이다. 트랜잭션만 열어 두고 기다리다가, 상대가 확정한 뒤 처음 조회하면 3석이 보인다.

## 잠갔는데 왜 옛날 값이 보일까?

**잠금**(lock)은 **내 트랜잭션이 끝날 때까지 남이 그 줄을 바꾸지 못하게 막는 것**이다. 남이 같은 줄을 바꾸거나 잠그려고 하면 내가 끝날 때까지 기다린다. `SELECT` 뒤에 `FOR UPDATE`를 붙이면 잠근다.

조회는 두 종류다. 여기서 많이들 헷갈린다.

- **그냥 `SELECT`**: 스냅숏을 읽는다. 잠그지 않고, 기다리지도 않는다. 단, `SERIALIZABLE`에서는 그냥 조회해도 잠근다.
- **`SELECT ... FOR UPDATE`**: 스냅숏이 아니라 **지금 확정된 최신 값**을 읽고 잠근다. 옛날 값을 잠그는 것은 의미가 없기 때문이다. `UPDATE`도 최신 값을 바꾼다.

그래서 한 트랜잭션 안에서 두 조회의 결과가 다를 수 있다.

기본값 <code>REPEATABLE READ</code>에서 확인해 보자. 내가 10석을 본 다음, 다른 사람이 7석을 사고 확정했다. 그 뒤에 이어서 실행한 결과다.

<p class="code-file"><b>예시 코드</b> <span>같은 트랜잭션 안에서 위에서부터 차례로 실행</span></p>

```sql
-- ① 그냥 조회: 10
SELECT seats FROM concert WHERE id = 1;

-- ② 잠그면서 조회: 3
SELECT seats FROM concert WHERE id = 1 FOR UPDATE;

-- ③ 다시 그냥 조회: 10
SELECT seats FROM concert WHERE id = 1;

-- ④ 한 석을 산다
UPDATE concert SET seats = seats - 1 WHERE id = 1;

-- ⑤ 그냥 조회: 2
SELECT seats FROM concert WHERE id = 1;
```

| 번호 | 무엇을 보나 | 왜 |
|---|---|---|
| ① ③ | 캡처 | 그냥 `SELECT`는 캡처를 본다. 잠가도 캡처를 새로 찍지 않는다 |
| ② | 진짜 값 | 잠그려면 지금 있는 진짜 줄을 잡아야 한다 |
| ④ | 진짜 값 | 바꿀 때도 진짜 값을 쓴다. 10이 아니라 3에서 1을 뺀다 |
| ⑤ | 내가 바꾼 값 | 내가 바꾼 것은 나에게 바로 보인다 |

**그냥 보면 캡처, 잠그거나 바꾸면 진짜 값**이다. 줄은 제대로 섰는데 손에 든 캡처가 옛날 것이라 헷갈린다.

<div class="note stuck"><b>잠갔는데도 같은 기록이 두 번 저장됐다</b><p>프로젝트에서 손님이 추천을 거절하면 한 번만 기록해야 했다. "기록이 있나 보고, 없으면 저장"하게 만들었다. 요청 두 개가 동시에 와도 한 줄로 서게 잠금도 걸었다. 그런데 <b>여전히 두 번</b> 저장됐다.</p><p>잠그기 전에 "이 손님의 추천이 맞나"를 먼저 조회한 것이 문제였다. 그때 캡처가 찍혔다. 뒤에 온 요청은 차례를 잘 기다렸지만, 옛날 캡처에서 "기록 없음"을 보고 또 저장했다.</p><p>이 작업만 <code>READ COMMITTED</code>로 바꾸니 한 건만 남았다. 기다린 뒤에 새로고침해서 보기 때문이다. 자세한 과정은 <a href="https://zoohiz.github.io/2027/01/02/locori-lock-and-snapshot.html">잠갔는데도 두 번 저장됐다</a>에 적었다.</p></div>

## 그럼 무엇을 골라야 할까?

대부분은 기본값을 그대로 둔다. 전체 설정을 바꾸면 다른 기능까지 달라지니, 꼭 필요하면 **그 메서드 하나만** 바꾼다. Spring에서는 `@Transactional`에 적는다.

<p class="code-file"><b>FeedbackService.java</b> <span>예시 코드. 이 메서드만 READ COMMITTED로 실행한다</span></p>

```java
@Transactional(isolation = Isolation.READ_COMMITTED)
public void saveOnce(Long id) {
    // ① 내 추천이 맞는지 본다
    checkOwner(id);
    // ② FOR UPDATE로 줄을 선다
    repository.lock(id);
    // ③ 새로고침해서 본다
    if (!repository.exists(id)) {
        repository.save(id);
    }
}
```

②를 빼면 안 된다. 둘이 동시에 ③을 보면 아직 아무도 저장하기 전이라 **둘 다 "없음"**을 본다. 격리 수준은 **무엇을 볼지**를 정하고, 잠금은 **누가 먼저 할지**를 정한다.

<div class="choose"><b>언제 무엇을 쓸까</b><ul>
<li><span>특별한 이유가 없다</span><b>기본값 <code>REPEATABLE READ</code>를 그대로 둔다</b></li>
<li><span>정산처럼 여러 번 본 값이 서로 맞아야 한다</span><b><code>REPEATABLE READ</code></b></li>
<li><span>차례를 기다린 뒤 최신 값을 보고 정한다</span><b>잠금 + <code>READ COMMITTED</code></b></li>
<li><span>최신 값이 필요한 조회가 딱 하나다</span><b>그 조회에만 <code>FOR UPDATE</code></b></li>
</ul></div>

양쪽 끝의 둘은 조심해서 고른다. `READ UNCOMMITTED`는 취소될 숫자까지 보여 줘서 좌석이나 돈에는 맞지 않는다. `SERIALIZABLE`은 내가 보기만 해도 상대가 바꾸지 못하고 기다려서, 쓰는 사람이 많으면 느려질 수 있다.

<div class="note"><b>바꿨는데 그대로라면?</b><p>이미 열린 트랜잭션 안에서 이 메서드를 불렀을 수 있다. 그러면 새로 열지 않고 그 안에 들어가서, <b>먼저 열린 쪽의 격리 수준</b>을 따른다. 여기 적은 설정은 쓰이지 않는다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>기본값은 <b>캡처</b>를 보고, <code>READ COMMITTED</code>는 <b>새로고침</b>해서 본다.</p>
<ol>
<li><span>3석인데 10석으로 보인다</span><b>처음 조회할 때 찍은 캡처를 보고 있다</b></li>
<li><span>잠그고 기다렸는데 옛날 값이 보인다</span><b>잠그기 전에 조회해서 캡처가 먼저 찍혔다</b></li>
<li><span>기다린 뒤 최신 값을 봐야 한다</span><b>그 작업만 <code>READ COMMITTED</code>로 바꾼다</b></li>
<li><span>격리 수준을 바꿨는데도 중복된다</span><b>줄을 세우는 잠금도 함께 있는지 본다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>공연이 1개였는데 다시 세니 2개다. 숫자가 바뀐 것과 무엇이 다를까?</span></summary><p>있던 줄의 값이 바뀐 것이 아니라 줄의 개수가 달라졌다. 이것이 팬텀 리드다. 있던 줄의 값이 바뀌면 반복 불가능한 읽기다.</p></details>
<details><summary><span><code>START TRANSACTION</code>만 하고 기다리는 동안 남이 7석을 사고 확정했다. 처음 조회하면 몇 석일까?</span></summary><p>3석이다. 캡처는 처음 조회할 때 찍힌다.</p></details>
<details><summary><span>캡처에는 10석인데 진짜는 3석이다. <code>seats - 1</code>로 바꾸면 몇 석이 될까?</span></summary><p>2석이다. 바꿀 때는 캡처가 아니라 진짜 값을 쓴다.</p></details>
<details><summary><span><code>READ COMMITTED</code>로 바꾸면 중복 저장이 저절로 막힐까?</span></summary><p>아니다. 둘이 동시에 확인하면 둘 다 "없음"을 본다. 한 줄로 세우는 잠금이 따로 필요하다.</p></details>
</div>

잠금에도 여러 방법이 있다. 미리 잠그는 방법과 저장할 때 확인하는 방법은 [비관적 락과 낙관적 락]({{ site.baseurl }}{% post_url 2027-01-02-pessimistic-optimistic-lock %})에 적었다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>비관적 락과 낙관적 락</b>: 미리 잠글지, 저장할 때 확인할지 고른다. 같은 좌석을 여럿이 살 때 필요하다.</li>
<li><b>트랜잭션 전파(propagation)</b>: 열린 트랜잭션 안에서 또 열면 어떻게 되는지 정한다. 격리 수준을 바꿨는데 안 먹는 이유를 알 수 있다.</li>
<li><b>교착 상태(deadlock)</b>: 서로 상대가 잠근 것을 기다리면 둘 다 멈춘다. 여러 행을 잠글 때 순서를 맞춰야 하는 이유다.</li>
<li><b>유일 제약(UNIQUE)</b>: DB가 직접 중복을 막는다. 코드에서 잠그는 것을 빠뜨려도 지켜 준다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html">MySQL 8.4: 트랜잭션 격리 수준</a></li>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-consistent-read.html">MySQL 8.4: 스냅숏으로 읽기</a></li>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-multi-versioning.html">MySQL 8.4: 여러 버전 관리(MVCC)</a></li>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html">MySQL 8.4: 잠그면서 읽기</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html">Spring: @Transactional 설정</a></li>
</ul>
</section>
