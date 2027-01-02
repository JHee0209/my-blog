---
layout: post
title: "잠그고 기다렸는데 왜 옛날 값이 보일까? 트랜잭션 격리 수준"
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

콘서트 좌석이 10석 남은 것을 봤다. 고민하는 사이 다른 사람이 7석을 사 갔다. 다시 조회하면 10석일까, 3석일까? 놀랍게도 **DB 설정에 따라 답이 다르다.** 그 설정이 격리 수준이다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>여러 사람이 동시에 읽고 쓰면 <b>남이 바꾸는 중인 값</b>이 내 작업에 섞일 수 있다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>네 단계 중에서 고른다. MySQL은 아무것도 안 정하면 <code>REPEATABLE READ</code>다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>REPEATABLE READ</code>는 <b>처음 본 모습</b>을 계속 보여 주고, <code>READ COMMITTED</code>는 볼 때마다 <b>가장 최근에 확정된 값</b>을 보여 준다.</dd></div>
</dl>

## 동시에 쓰면 무슨 일이 생길까?

[트랜잭션]({{ site.baseurl }}{% post_url 2026-10-12-mysql-select-view-index-transaction %})은 여러 작업을 하나로 묶는다. 그런데 내 트랜잭션이 끝나기 전에 **다른 사람의 트랜잭션도 같이 돌아간다.** 그래서 이런 일이 생긴다.

<figure class="fig">
<div class="cards n3">
<div class="card"><h4>확정 전 값을 본다</h4><p>누가 7석을 결제하다 <b>취소</b>했다. 나는 취소되기 전의 3석을 이미 봐 버렸다.</p><span class="big">더티 리드</span></div>
<div class="card"><h4>같은 것을 두 번 봤는데 다르다</h4><p>처음엔 10석이었는데 다시 보니 3석이다.</p><span class="big">반복 불가능한 읽기</span></div>
<div class="card"><h4>없던 것이 생겼다</h4><p>공연이 1개였는데 다시 세니 2개다.</p><span class="big">팬텀 리드</span></div>
</div>
<figcaption>첫 번째는 확정되지 않은 값을 본 것이고, 나머지 둘은 확정된 값이 도중에 바뀐 것이다.</figcaption>
</figure>

여기서 **확정**은 `COMMIT`을 뜻한다. 게임에서 저장 버튼을 누른 순간과 같다.

## 어디까지 보여 줄지 누가 정할까?

**격리 수준**(isolation level)이 정한다. 시험 볼 때 세우는 칸막이와 비슷하다. 높이 세울수록 옆 사람에게 덜 흔들린다. 다만 시험과 달리, 가장 높은 칸막이에서는 **서로 기다리는 일**이 생긴다.

내가 남은 좌석 10석을 보는 동안, 다른 사람이 7석을 사서 3석이 됐다. 새 공연도 하나 등록됐다. MySQL 8.4에서 수준만 바꿔 다시 조회하면 좌석이 이렇게 보인다.

| 격리 수준 | 확정 전 | 확정 뒤 |
|---|---|---|
| `READ UNCOMMITTED` | **3** | 3 |
| `READ COMMITTED` | 10 | **3** |
| `REPEATABLE READ` (기본) | 10 | **10** |

공연 개수도 비슷했다. 위의 두 수준에서는 1개가 2개로 늘었고, `REPEATABLE READ`에서는 **계속 1개**였다.

남은 하나인 `SERIALIZABLE`에서는 내가 끝날 때까지 **상대가 바꾸지 못하고 기다린다.** 그래서 표에 적을 바뀐 값이 없다.

이름을 그대로 읽으면 외우기 쉽다.

- `READ UNCOMMITTED`: 확정 안 된 것도 읽는다
- `READ COMMITTED`: 확정된 것만 읽는다
- `REPEATABLE READ`: 반복해서 읽어도 같다
- `SERIALIZABLE`: 한 줄로 선 것처럼 한다

<div class="note"><b>팬텀 리드는 SERIALIZABLE에서만 막히는 것 아닌가?</b><p>SQL 표준만 보면 그렇다. 그런데 MySQL은 <code>REPEATABLE READ</code>에서도 그냥 <code>SELECT</code>로는 새 행이 보이지 않는다. 앞의 결과에서도 공연이 계속 1개였다. 이유는 바로 다음에 나오는 스냅숏이다.</p></div>

## 3으로 바뀌었는데 왜 10이 보일까?

`REPEATABLE READ`는 **처음 조회한 순간의 모습**을 기억해 두고 끝날 때까지 그것을 보여 준다. 이 모습을 **스냅숏**(snapshot)이라고 한다. 예매 화면을 **캡처**해 두고, 그 사진만 보는 것과 같다. 실제 좌석이 팔려도 사진 속 숫자는 그대로다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>REPEATABLE READ</small><div class="flow down"><span class="node">처음 조회 <small>10. 사진을 찍는다</small></span><i class="ar">↓</i><span class="node off">다른 사람 <small>7석을 사고 확정</small></span><i class="ar">↓</i><span class="node">다시 조회 <small>사진을 본다</small></span></div><span class="big">10</span></div>
<div class="pane good"><small>READ COMMITTED</small><div class="flow down"><span class="node">처음 조회 <small>10</small></span><i class="ar">↓</i><span class="node off">다른 사람 <small>7석을 사고 확정</small></span><i class="ar">↓</i><span class="node key">다시 조회 <small>화면을 새로 고친다</small></span></div><span class="big ok">3</span></div>
</div>
<figcaption>둘 중 하나가 틀린 것이 아니다. 무엇을 보여 주기로 했는지가 다르다.</figcaption>
</figure>

사진이 더 좋을 때도 있다. 오늘 팔린 표를 정산하는 동안 예매가 계속 들어오면, 합계와 목록이 서로 안 맞을 수 있다. 같은 사진을 보면 끝까지 맞는다.

**사진은 언제 찍힐까?** 여기서 많이들 헷갈린다. `START TRANSACTION`을 쓴 순간이 아니라 **처음 `SELECT` 한 순간**이다. 트랜잭션만 열어 두고 기다리다가, 상대가 확정한 뒤 처음 조회하면 3석이 보인다.

## 잠그고 기다렸는데 왜 옛날 값일까?

내가 바꾸는 동안 다른 사람이 못 바꾸게 하려면 행을 **잠근다.** 화장실 문을 잠그는 것처럼, 먼저 잠근 사람이 끝나야 다음 사람이 들어온다. `SELECT` 뒤에 `FOR UPDATE`를 붙이면 된다.

그런데 잠근 다음에 그냥 조회하면 이상한 일이 생긴다.

<p class="code-file"><b>예시 코드</b> <span>10석을 본 다음 다른 사람이 7석을 사고 확정한 뒤, 같은 트랜잭션에서 이어서 실행</span></p>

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
| ① ③ | 사진 | 그냥 `SELECT`는 사진을 본다. 잠근 뒤에도 사진은 새로 찍히지 않는다 |
| ② | 진짜 값 | 잠그려면 지금 그 행을 잡아야 한다 |
| ④ | 진짜 값 | 바꾸는 것도 지금 값에서 한다. 10이 아니라 3에서 1을 뺀다 |
| ⑤ | 내가 바꾼 값 | 내가 한 변경은 사진 위에 겹쳐 보인다 |

**줄은 제대로 섰는데, 손에 든 캡처가 옛날 것**이다. 캡처에는 10석인데 진짜는 3석이라, 한 석을 사면 9가 아니라 2가 된다.

<div class="note stuck"><b>잠갔는데도 같은 기록이 두 번 저장됐다</b><p>프로젝트에서 손님이 추천을 거절하면 한 번만 기록해야 했다. "기록이 있나 보고, 없으면 저장"하게 만들고, 동시에 와도 한 줄로 서게 행을 잠갔다. 그런데 <b>결과가 그대로</b>였다.</p><p>잠그기 전에 "이 손님의 추천이 맞나"를 먼저 조회하고 있었다. 그때 사진이 찍혔다. 뒤에 온 요청은 차례를 기다렸지만, 옛날 사진에서 "기록 없음"을 보고 또 저장했다.</p><p>이 작업만 <code>READ COMMITTED</code>로 바꾸니 한 건만 남았다. 자세한 과정은 <a href="https://zoohiz.github.io/2027/01/02/locori-lock-and-snapshot.html">잠갔는데도 두 번 저장됐다</a>에 적었다.</p></div>

## 그럼 무엇을 골라야 할까?

전체 설정을 바꾸면 다른 기능까지 달라진다. Spring에서는 **필요한 메서드 하나만** 바꿀 수 있다.

<p class="code-file"><b>FeedbackService.java</b> <span>예시 코드. 이 메서드만 READ COMMITTED로 실행한다</span></p>

```java
@Transactional(isolation = Isolation.READ_COMMITTED)
public void saveOnce(Long id) {
    // ① 먼저 조회한다
    checkOwner(id);
    // ② FOR UPDATE로 줄을 선다
    repository.lock(id);
    // ③ 방금 확정된 기록도 보인다
    if (!repository.exists(id)) {
        repository.save(id);
    }
}
```

`READ COMMITTED`만 쓰고 ②를 빼면 안 된다. 둘이 동시에 ③을 보면 아직 둘 다 저장하기 전이라 **둘 다 "없음"**이다. 격리 수준은 **무엇을 볼지**를 정하고, 잠금은 **누가 먼저 할지**를 정한다.

<div class="choose"><b>언제 무엇을 쓸까</b><ul>
<li><span>특별한 이유가 없다</span><b>기본값 <code>REPEATABLE READ</code>를 그대로 둔다</b></li>
<li><span>여러 번 조회한 값이 서로 맞아야 한다</span><b><code>REPEATABLE READ</code></b></li>
<li><span>차례를 기다린 뒤 최신 값을 보고 판단한다</span><b>잠금 + <code>READ COMMITTED</code></b></li>
<li><span>최신 값이 필요한 조회가 딱 하나다</span><b>그 조회에만 <code>FOR UPDATE</code></b></li>
</ul></div>

`READ UNCOMMITTED`는 취소될 값까지 보여 줘서 좌석이나 돈처럼 정확해야 하는 일에는 맞지 않는다. `SERIALIZABLE`은 그냥 조회만 해도 상대를 기다리게 해서, 동시에 쓰는 사람이 많으면 느려질 수 있다.

<div class="note"><b>바꿨는데 그대로라면?</b><p>이미 열린 트랜잭션 안에서 이 메서드를 부르면 새로 열지 않고 그 안에 들어간다. 그러면 <b>먼저 열린 쪽의 격리 수준</b>을 따르고, 여기 적은 설정은 쓰이지 않는다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>격리 수준은 <b>무엇을 볼지</b>, 잠금은 <b>누가 먼저 할지</b> 정한다.</p>
<ol>
<li><span>다시 조회하니 값이 바뀌어 헷갈린다</span><b><code>REPEATABLE READ</code>는 처음 찍은 사진을 계속 보여 준다</b></li>
<li><span>잠그고 기다렸는데 옛날 값이 보인다</span><b>잠그기 전에 조회해서 사진이 먼저 찍혔다</b></li>
<li><span>기다린 뒤 최신 값을 봐야 한다</span><b>그 작업만 <code>READ COMMITTED</code>로 바꾼다</b></li>
<li><span>격리 수준을 바꿨는데도 중복된다</span><b>잠금도 함께 있는지 본다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>MySQL의 기본 격리 수준은?</span></summary><p><code>REPEATABLE READ</code>다. 같은 트랜잭션에서 그냥 <code>SELECT</code>하면 몇 번을 봐도 같은 값이 나온다.</p></details>
<details><summary><span><code>START TRANSACTION</code>만 하고 기다리는 동안 남이 값을 바꾸고 확정했다. 처음 조회하면 무엇이 보일까?</span></summary><p>바뀐 값이다. 사진은 처음 조회할 때 찍힌다.</p></details>
<details><summary><span>사진에는 10석인데 실제로는 3석이다. <code>seats - 1</code>로 바꾸면 얼마가 될까?</span></summary><p>2다. 바꿀 때는 사진이 아니라 지금 값을 쓴다.</p></details>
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
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html">MySQL 8.4: 잠그면서 읽기</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html">Spring: @Transactional 설정</a></li>
</ul>
</section>
