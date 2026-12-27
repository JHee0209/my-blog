---
layout: post
title: "SELECT부터 트랜잭션까지, MySQL로 데이터 다루기"
date: 2026-10-12 20:00:00 +0900
categories: [개념]
area: database
tags: [SQL, MySQL, Database]
snippet: |
  SELECT menu_name, menu_price
  FROM tbl_menu
  WHERE menu_price <= 13000;

  START TRANSACTION;
  UPDATE accounts SET balance=balance-3000
  WHERE id=1;
  ROLLBACK;
look: new
---

메뉴가 20개면 눈으로 찾으면 된다. 10만 개라면 "13,000원 이하만, 비싼 순서로"를 DB에 **부탁**해야 한다. 그 부탁을 적는 말이 SQL이다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>데이터가 많으면 사람이 골라낼 수 없다. 돈을 옮기다 <b>중간에 멈추면</b> 데이터가 어긋난다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>SELECT</code>로 열을, <code>WHERE</code>로 행을 고른다. 여러 작업은 <code>START TRANSACTION</code>과 <code>COMMIT</code>으로 묶는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>VIEW</b>는 긴 조회문을 저장해 <b>편하게</b> 하고, <b>INDEX</b>는 찾아보기를 만들어 <b>빠르게</b> 한다. <b>트랜잭션</b>은 여러 작업을 <b>안전하게</b> 묶는다.</dd></div>
</dl>

## 원하는 것만 어떻게 골라낼까?

표를 가로로 자르고 세로로 자른다고 생각하면 쉽다.

<figure class="fig">
<div class="cards n3">
<div class="card"><h4>SELECT</h4><p>어떤 <b>열</b>을 볼까? 이름과 가격만</p></div>
<div class="card pick"><h4>WHERE</h4><p>어떤 <b>행</b>을 볼까? 13,000원 이하만</p></div>
<div class="card"><h4>ORDER BY</h4><p>어떤 <b>순서</b>로 볼까? 비싼 것부터</p></div>
</div>
</figure>

<p class="code-file"><b>싼 메뉴를 비싼 순서로</b></p>

```sql
SELECT menu_name AS '메뉴이름', menu_price AS '가격'
FROM tbl_menu
WHERE menu_price <= 13000
ORDER BY menu_price DESC;      -- 안 적으면 작은 것부터(ASC)
```

적는 순서는 `FROM` → `WHERE` → `ORDER BY`로 정해져 있다. `*`은 모든 열이라는 뜻이다.

### 조건은 어떻게 쓸까?

| 하고 싶은 말 | 쓰는 법 | 주의할 점 |
|---|---|---|
| 둘 다 맞아야 한다 | `A AND B` | 결과가 줄어든다 |
| 하나만 맞아도 된다 | `A OR B` | 결과가 늘어난다 |
| 4, 5, 6 중 하나 | `IN (4, 5, 6)` | `OR` 세 개를 줄인 것 |
| 1만 원부터 2만 원까지 | `BETWEEN 10000 AND 20000` | **양쪽 끝을 포함**한다 |
| "마늘"이 들어간다 | `LIKE '%마늘%'` | `'마늘%'`는 마늘로 **시작**하는 것만 |
| 비어 있다 | `IS NULL` | `= NULL`은 안 된다 |

<div class="note stuck"><b>= NULL로 찾으면 왜 아무것도 안 나올까?</b><p><code>NULL</code>은 "모른다"에 가깝다. 모르는 값과 모르는 값이 같은지 물으면 답도 "모른다"다. 참이 아니니 한 줄도 안 나온다. 그래서 <code>IS NULL</code>이라는 말이 따로 있다.</p></div>

두 조회 결과를 **아래로 이어 붙일** 때는 `UNION`을 쓴다. 겹치는 행은 하나만 남긴다. 다 남기려면 `UNION ALL`이다. 두 조회의 열 개수가 같아야 한다.

## 1번 회원은 왜 안 지워질까?

<p class="code-file"><b>회원 지우기</b></p>

```sql
DELETE FROM users WHERE user_id = 1;     -- 거부된다
```

1번 회원이 만든 강의가 `courses`에 남아 있기 때문이다. 지우면 그 강의는 만든 사람을 알 수 없게 된다.

<figure class="fig">
<div class="flow"><span class="node">users <small>user_id 1</small></span><i class="ar">→</i><span class="node key">courses <small>author_id 1</small></span></div>
<figcaption>이 약속을 외래키라고 부른다. "여기 적는 번호는 저쪽에 정말 있어야 한다." 가리키는 쪽(강의)이 있으면 가리켜지는 쪽(회원)을 지울 수 없다.</figcaption>
</figure>

## 긴 조회문을 매일 써야 한다면? VIEW

과정마다 학생이 몇 명인지 보려면 두 테이블을 합치고 세는 긴 SQL이 필요하다. 매일 쓴다면 **이름을 붙여 저장**한다.

<p class="code-file"><b>조회문에 이름 붙이기</b></p>

```sql
CREATE VIEW v_courses_status AS
SELECT c.course_id, c.title, COUNT(e.enrollment_id) AS student_count
FROM courses c
LEFT JOIN enrollments e ON c.course_id = e.course_id
GROUP BY c.course_id, c.title;

SELECT * FROM v_courses_status WHERE student_count >= 3;    -- 다음부터는 이렇게
```

VIEW에는 **데이터가 들어 있지 않다**. 조회문만 저장해 두고, 부를 때마다 원래 테이블에서 새로 가져온다. 그래서 지워도 데이터는 그대로다.

보여 줄 열만 골라 담을 수도 있다. 마케팅팀에는 이름과 이메일만 있는 VIEW를 주면 된다.

## 100만 명 중 한 명을 빨리 찾으려면? INDEX

<figure class="fig">
<div class="duo">
<div class="pane"><small>인덱스가 없으면</small><div class="flow"><span class="node">1행</span><i class="ar">→</i><span class="node">2행</span><i class="ar">→</i><span class="node">3행</span><i class="ar">→</i><span class="node">… 끝까지</span></div><span class="big bad">처음부터 하나씩 본다. 실습에서는 <b>120행</b>을 모두 봤다</span></div>
<div class="pane good"><small>인덱스가 있으면</small><div class="flow"><span class="node key">찾아보기 <small>홍길동은 352쪽</small></span><i class="ar">→</i><span class="node">그 행으로</span></div><span class="big ok">같은 조회가 <b>1행</b>만 봤다</span></div>
</div>
<figcaption>책 맨 뒤의 "찾아보기"와 같다. 배열의 몇 번째 칸을 뜻하는 인덱스와는 다른 말이다.</figcaption>
</figure>

<p class="code-file"><b>이름으로 빨리 찾기</b></p>

```sql
CREATE INDEX idx_users_name ON users(name);
EXPLAIN SELECT * FROM users WHERE name = '홍길동';    -- 몇 행을 볼지 계획을 보여 준다
```

**그럼 모든 열에 만들면 되지 않을까?** 처음에는 그렇게 생각했다. 하지만 데이터를 넣고 고칠 때마다 찾아보기도 함께 고쳐야 한다. 조회는 빨라지고 **저장은 느려진다**.

<div class="choose"><b>인덱스를 만들까, 말까</b><ul>
<li><span>조건으로 자주 찾고 값이 잘 안 바뀌는 열</span><b>만든다</b></li>
<li><span>값이 계속 바뀌는 열, 행이 몇 개 없는 테이블</span><b>안 만든다</b></li>
<li><span>기본키, <code>UNIQUE</code>가 걸린 열</span><b>이미 있다</b></li>
</ul></div>

## 돈을 보내다 멈추면? 트랜잭션

사람에게 이체는 한 번이지만 DB에서는 두 번이다. 뺀 다음에 문제가 생기면 3,000원이 사라진다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>묶지 않으면</small><div class="flow down"><span class="node">홍길동 -3000</span><i class="ar">↓</i><span class="node off">김짱구 +3000 <small>실패</small></span></div><span class="big bad">3,000원이 사라졌다</span></div>
<div class="pane good"><small>트랜잭션으로 묶으면</small><div class="flow down"><span class="node">홍길동 -3000</span><i class="ar">↓</i><span class="node off">김짱구 +3000 <small>실패</small></span><i class="ar">↓</i><span class="node key">ROLLBACK</span></div><span class="big ok">홍길동의 3,000원도 돌아온다</span></div>
</div>
</figure>

<p class="code-file"><b>이체하기</b></p>

```sql
START TRANSACTION;
UPDATE accounts SET balance = balance - 3000 WHERE id = 1;
UPDATE accounts SET balance = balance + 3000 WHERE id = 2;
COMMIT;          -- 둘 다 됐으면 확정. 이상하면 ROLLBACK;
```

`COMMIT` 전에 조회하면 바뀐 값이 보인다. 하지만 게임에서 **저장하기 전 화면**과 같다. 아직 확정된 것이 아니다.

<div class="note stuck"><b>없는 계좌로 보냈는데 에러가 안 났다</b><p>99번 계좌로 보내니 에러 없이 끝났다. DB는 "99번을 찾아 바꿔라"를 했고, 그런 행이 없어 <b>0행</b>을 바꿨을 뿐이다. DB에게는 성공이다.</p><p>그래서 <b>바뀐 행의 수</b>를 보고 0이면 직접 <code>ROLLBACK</code>해야 한다.</p></div>

<div class="note"><b>START TRANSACTION을 안 쓰면?</b><p>MySQL은 한 문장이 끝날 때마다 <b>자동으로 <code>COMMIT</code></b> 한다. 그래서 되돌릴 수 없다. <code>CREATE TABLE</code> 같은 문장도 실행하는 순간 앞의 작업까지 확정해 버리니 트랜잭션 안에 섞지 않는다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>골라내고, 저장해 두고, 빨리 찾고, <b>묶어서 지킨다</b>.</p>
<ol>
<li><span>필요한 것만 보고 싶다</span><b><code>SELECT</code>로 열, <code>WHERE</code>로 행을 고른다</b></li>
<li><span>긴 조회문을 자꾸 쓴다</span><b>VIEW로 이름을 붙인다</b></li>
<li><span>찾는 데 오래 걸린다</span><b>자주 찾는 열에 INDEX를 만든다</b></li>
<li><span>작업 하나만 성공할까 걱정된다</span><b>트랜잭션으로 묶는다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>가격이 딱 20,000원인 메뉴는 <code>BETWEEN 10000 AND 20000</code>에 나올까?</span></summary><p>나온다. 양쪽 끝을 포함한다.</p></details>
<details><summary><span>VIEW를 지우면 원래 데이터도 지워질까?</span></summary><p>아니다. 저장해 둔 조회문만 지워진다.</p></details>
<details><summary><span>인덱스를 모든 열에 만들지 않는 이유는?</span></summary><p>데이터를 넣고 고칠 때마다 인덱스도 고쳐야 해서 느려지고 공간도 쓴다.</p></details>
<details><summary><span>이체에서 에러가 없으면 성공일까?</span></summary><p>아니다. 바뀐 행이 0개일 수도 있다. 몇 행이 바뀌었는지 봐야 한다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>JOIN의 종류(INNER, LEFT)</b>: 뷰를 만들 때 <code>LEFT JOIN</code>을 그냥 따라 썼다. 테이블 두 개를 붙이는 방법에 따라 결과에 남는 행이 달라지기 때문에, 뷰가 어떤 숫자를 보여 주는지 정확히 알려면 꼭 필요하다.</li>
<li><b>GROUP BY와 집계 함수(COUNT, SUM)</b>: "과정별 학생 수"처럼 묶어서 세는 쿼리의 기본이다. 뷰 예시의 절반이 이 문법이었다.</li>
<li><b>트랜잭션의 ACID</b>: "전부 성공 아니면 전부 취소"는 트랜잭션이 지키는 네 가지 성질 중 하나일 뿐이다. 나머지를 알면 여러 사람이 동시에 이체할 때 무슨 일이 생기는지 이해할 수 있다.</li>
<li><b>JDBC에서 트랜잭션 다루기(<code>setAutoCommit</code>, <code>commit</code>, <code>rollback</code>)</b>: 이 글에서는 사람이 직접 ROLLBACK을 실행했다. 자바 프로그램에서는 영향받은 행 수를 확인하고 코드로 되돌려야 한다. <a href="{{ site.baseurl }}{% post_url 2026-10-15-java-jdbc-basics %}">JDBC 글</a>에서 이어진다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/sorting-rows.html">MySQL 8.4 Reference Manual — Sorting Rows</a></li>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/working-with-null.html">MySQL 8.4 Reference Manual — Working with NULL Values</a></li>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/comparison-operators.html">MySQL 8.4 Reference Manual — Comparison Functions and Operators</a></li>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html">MySQL 8.4 Reference Manual — FOREIGN KEY Constraints</a></li>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/union.html">MySQL 8.4 Reference Manual — UNION Clause</a></li>
<li><a href="https://dev.mysql.com/doc/refman/8.4/en/create-view.html">MySQL 8.4 Reference Manual — CREATE VIEW Statement</a></li>
</ul>
</section>
