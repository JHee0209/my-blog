---
layout: post
title: "DB의 NULL이 0.0으로 읽힐 때 해결하기"
date: 2026-10-17 14:00:00 +0900
categories: [트러블슈팅]
area: database
tags: [Java, JDBC, "NULL"]
snippet: |
  // getFloat는 NULL을 0.0으로 바꾼다
  emp.setEmpBonus(rset.getFloat("BONUS"));
  // getObject는 NULL을 null로 둔다
  emp.setEmpBonus(
      rset.getObject("BONUS", Float.class)
  );
look: new
---

보너스를 받지 않는 직원을 조회했더니 `0.0`이 나왔다. "보너스 없음"과 "보너스 0원"은 다른 말인데, 왜 같은 값으로 나왔을까?

<figure class="fig">
<div class="vals">
<div class="val"><small>DB에 있는 값</small><b>NULL</b><small>보너스 없음</small></div>
<i class="ar">→</i>
<div class="val bad"><small>자바로 읽은 값</small><b>0.0</b><small>보너스 0원?</small></div>
</div>
<figcaption>시험을 안 본 칸에 0점이 적힌 것과 같다. 에러가 안 나서 직접 출력해 보기 전에는 몰랐다.</figcaption>
</figure>

## 무엇을 하고 있었나

직원 표(`TBL_EMPLOYEE`)를 조회해서 `EmployeeDTO`에 옮겨 담는 과제였다. DTO는 데이터를 담아 옮기는 객체다. ([JDBC 글]({{ site.baseurl }}{% post_url 2026-10-15-java-jdbc-basics %}))

보너스 칸은 비워 둘 수 있도록 `Float`(대문자)로 만들었다. 그래서 DB가 비어 있으면 `null`이 담길 줄 알았다.

<p class="code-file"><b>처음 코드</b> <span>조회 결과를 EmployeeDTO에 담는 줄</span></p>

```java
emp.setEmpBonus(rset.getFloat("BONUS"));   // 기대한 값: null, 나온 값: 0.0
```

## 어떻게 풀었나

팀원에게 물어보니 `getObject`로 받아 보라고 했다. 바꿔서 실행하니 `empBonus=null`이 나왔다.

<p class="code-file"><b>고친 코드</b> <span>조회 결과를 EmployeeDTO에 담는 줄</span></p>

```java
emp.setEmpBonus(
    rset.getObject("BONUS", Float.class)
);
```

`Float.class`는 "이 값을 `Float`로 돌려줘"라는 뜻이다. 이걸 빼면 돌려주는 타입이 `Object`라서 `Float` 칸에 바로 넣을 수 없다.

<div class="note"><b>처음에는 이유를 잘못 알았다</b><p>우리는 "<code>Object</code>가 더 큰 범위를 담을 수 있어서" 되는 줄 알았다. 방법은 맞았지만 이유가 달랐다. <code>float</code>와 <code>Float</code>는 담는 숫자의 범위가 같다. 다른 점은 <b>비워 둘 수 있느냐</b>였다.</p></div>

## 왜 0.0이 됐을까

<figure class="fig">
<div class="duo">
<div class="pane"><small>getFloat → float</small><div class="flow down"><span class="node">숫자가 직접 들어가는 칸</span><i class="ar">↓</i><span class="node off">비워 둘 수 없다</span></div><span class="big bad">그래서 0으로 채운다</span></div>
<div class="pane good"><small>getObject → Float</small><div class="flow down"><span class="node">값이 있는 곳을 가리키는 칸</span><i class="ar">↓</i><span class="node key">아무것도 안 가리킬 수 있다</span></div><span class="big ok">그래서 null이 된다</span></div>
</div>
</figure>

에러가 아니라 원래 정해진 동작이었다. 공식 문서에도 `getFloat`는 값이 `NULL`이면 `0`을 돌려준다고 적혀 있다.

| 읽는 방법 | `NULL`이면 | 확인한 곳 |
|---|---|---|
| `getFloat("BONUS")` | `0` | 공식 문서 |
| `getObject("BONUS")` | `null` | 공식 문서 |
| `getObject("BONUS", Float.class)` | `null` | 직접 실행 |
| `getString`, `getDate` | `null` | 공식 문서 |

`wasNull()`이라는 방법도 있다. `getFloat`로 읽은 바로 다음에 부르면 방금 읽은 값이 `NULL`이었는지 알려 준다. 이 방법은 직접 해 보지 않았다.

## 아직 모르는 것

- `getObject(열 이름, 타입)`이 `NULL`일 때 무엇을 주는지는 공식 문서에서 찾지 못했다. MySQL 드라이버 8.0.15에서는 `null` 대신 0이 온다는 [버그 기록](https://bugs.mysql.com/94533)이 있었다.
- 고쳐진 버전이 몇인지, 우리가 쓰는 드라이버 버전이 몇인지는 아직 확인하지 못했다. 다른 환경에서도 똑같다고 말할 수는 없다.

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>DB의 빈칸은 <b>비워 둘 수 있는 타입</b>으로 읽어야 빈칸으로 남는다.</p>
<ol>
<li><span><code>float</code>로 읽으면</span><b>비울 수 없어서 0.0이 된다</b></li>
<li><span><code>Float</code>로 읽으면</span><b>비울 수 있어서 null로 남는다</b></li>
<li><span>에러가 안 나는 문제는</span><b>값을 직접 출력해 봐야 보인다</b></li>
</ol>
</section>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>기본 타입과 래퍼 클래스</b>: <code>float</code>와 <code>Float</code>를 언제 골라 쓰는지 알면 같은 문제를 미리 피할 수 있다. <a href="{{ site.baseurl }}{% post_url 2026-10-17-java-primitive-wrapper %}">래퍼 클래스 글</a>에서 이어진다.</li>
<li><b>SQL의 NULL</b>: 비어 있는 값을 찾을 때 <code>= NULL</code>이 아니라 <code>IS NULL</code>을 쓰는 이유도 "값이 없다"는 뜻에서 나온다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/ResultSet.html">ResultSet (Java SE 21 API)</a></li>
<li><a href="https://bugs.mysql.com/94533">MySQL Bug #94533</a></li>
</ul>
</section>
