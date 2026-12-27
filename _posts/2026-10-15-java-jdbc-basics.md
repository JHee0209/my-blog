---
layout: post
title: "JDBC란? 연결부터 JDBCTemplate, DTO까지"
date: 2026-10-15 20:00:00 +0900
categories: [개념]
area: database
tags: [Java, JDBC, DTO]
snippet: |
  stmt = conn.createStatement();
  rset = stmt.executeQuery(
      "SELECT * FROM TBL_MENU;");
  while (rset.next()) {
      rset.getString("MENU_NAME");
  }
look: new
---

SQL은 Workbench에서 직접 쳐 봤다. 이제 자바 프로그램이 메뉴 목록을 보여 줘야 한다. 자바는 DB에 어떻게 말을 걸까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>자바와 DB는 서로 다른 프로그램이다. <b>연결하고, SQL을 보내고, 결과를 받는</b> 정해진 방법이 필요하다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>Connection</code>을 열고, <code>PreparedStatement</code>로 SQL을 보내고, <code>ResultSet</code>에서 한 줄씩 읽고, 닫는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>Statement</code>는 값을 SQL에 <b>이어 붙이고</b>, <code>PreparedStatement</code>는 <b>빈칸에 넣는다</b>. 조회는 <code>executeQuery</code>, 변경은 <code>executeUpdate</code>다.</dd></div>
</dl>

## 전화 한 통으로 보는 JDBC

<figure class="fig">
<div class="flow"><span class="node">Connection <small>전화를 건다</small></span><i class="ar">→</i><span class="node">Statement <small>할 말을 한다</small></span><i class="ar">→</i><span class="node">ResultSet <small>대답을 듣는다</small></span><i class="ar">→</i><span class="node key">close <small>끊는다</small></span></div>
<figcaption>JDBC는 이 네 단계를 어떻게 하는지 정해 둔 자바의 약속이다.</figcaption>
</figure>

<p class="code-file"><b>Application01.java</b> <span>메뉴 전체 조회</span></p>

```java
Connection conn = getConnection();                                // 1. 연결
Statement stmt = null;
ResultSet rset = null;
try {
    stmt = conn.createStatement();
    rset = stmt.executeQuery("SELECT * FROM TBL_MENU");           // 2. SQL 보내기
    while (rset.next()) {                                         // 3. 한 줄씩 읽기
        System.out.println(rset.getString("MENU_NAME") + " " + rset.getInt("MENU_PRICE") + "원");
    }
} catch (SQLException e) {
    throw new RuntimeException(e);
} finally {
    close(rset); close(stmt); close(conn);                        // 4. 닫기
}
```

**왜 `while (rset.next())`일까?** `ResultSet`은 처음에 **첫 줄보다 한 칸 앞**에 서 있다. `next()`를 불러야 첫 줄로 내려간다. 더 읽을 줄이 없으면 `false`를 줘서 반복이 끝난다. 결과가 한 줄뿐이면 `if (rset.next())`를 쓴다.

**왜 `finally`에서 닫을까?** 중간에 에러가 나면 `try`의 나머지는 건너뛴다. `finally`는 어떻게 끝나든 실행된다. 안 닫으면 연결이 쌓여 나중에는 새로 연결하지 못한다.

<div class="note stuck"><b>conn = null은 끊는 것이 아니다</b><p>처음에는 <code>null</code>을 넣으면 연결이 정리되는 줄 알았다. 통화를 끊지 않고 <b>연락처 메모만 지운 것</b>과 같다. 꼭 <code>close()</code>를 불러야 한다.</p></div>

### MySQL, Workbench, 드라이버는 다른 것이다

DB를 쓴다고 하면 이름이 여러 개 나온다. 데이터가 실제로 있는 곳은 **MySQL 하나**다.

<div class="tools">
<div class="tool"><p class="tool-name"><b>MySQL</b><span class="on">서버 3306</span></p><dl>
<div><dt>무엇</dt><dd>데이터를 <b>보관하고 찾아 주는</b> 서버.</dd></div>
<div><dt>왜</dt><dd>자바 변수에 담은 값은 프로그램을 끄면 사라진다. 꺼도 남는 곳이 필요하다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>메뉴, 회원, 주문처럼 <b>계속 남아야 하는 것</b>을 저장할 때.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>MySQL Workbench</b><span>설치하는 앱</span></p><dl>
<div><dt>무엇</dt><dd>MySQL에 접속해 SQL을 치고 결과를 표로 보는 <b>화면</b>. 데이터는 없다.</dd></div>
<div><dt>왜</dt><dd>MySQL 서버에는 눌러 볼 화면이 없다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>사람이 직접 표를 만들거나 데이터를 눈으로 확인할 때.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>JDBC 드라이버</b><span>라이브러리</span></p><dl>
<div><dt>무엇</dt><dd>자바와 MySQL 사이의 <b>통역사</b>. 내 자바 프로그램 안에 들어간다.</dd></div>
<div><dt>왜</dt><dd>JDBC는 약속일 뿐이다. MySQL이 알아듣는 말로 바꿔 줄 것이 없으면 연결이 안 된다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>Workbench가 아니라 <b>내 프로그램이</b> DB에 접속할 때. DB가 바뀌면 드라이버도 바꾼다.</dd></div>
</dl></div>
</div>

<p class="code-file"><b>build.gradle</b> <span>MySQL과 대화하는 드라이버를 넣는다</span></p>

```groovy
dependencies {
    implementation 'com.mysql:mysql-connector-j:8.4.0'
}
```

## 왜 Statement 대신 PreparedStatement를 쓸까?

메뉴 이름을 입력받아 찾는다고 해 보자.

<figure class="fig">
<div class="duo">
<div class="pane"><small>Statement</small><div class="flow"><span class="node">"… WHERE MENU_NAME = '" + 입력값 + "'"</span></div><span class="big bad">입력값이 <b>SQL 문장의 일부</b>가 된다</span></div>
<div class="pane good"><small>PreparedStatement</small><div class="flow"><span class="node">… WHERE MENU_NAME = ?</span><span class="node key">입력값</span></div><span class="big ok">입력값은 <b>값으로만</b> 들어간다</span></div>
</div>
</figure>

누군가 이름 칸에 `' OR '1'='1`을 넣으면 어떻게 될까?

- `Statement`: `WHERE MENU_NAME = '' OR '1'='1'`이 된다. `'1'='1'`은 항상 참이라 **모든 메뉴**가 나온다. 로그인 화면이었다면 비밀번호 없이 들어올 수도 있다. 이런 공격이 **SQL 인젝션**이다.
- `PreparedStatement`: `' OR '1'='1`이라는 **이름을 가진 메뉴**를 찾는다. 그런 메뉴는 없으니 아무것도 안 나온다.

<p class="code-file"><b>Application03.java</b> <span>이름으로 메뉴 찾기</span></p>

```java
String sql = "SELECT * FROM TBL_MENU WHERE MENU_NAME = ?";
PreparedStatement pstmt = conn.prepareStatement(sql);
pstmt.setString(1, menuName);             // 첫 번째 물음표에 넣는다. 0이 아니라 1부터
ResultSet rset = pstmt.executeQuery();    // SQL은 이미 넣었으니 괄호가 비어 있다
```

따옴표 짝을 맞출 필요도 없다.

<div class="choose"><b>무엇으로 보낼까</b><ul>
<li><span>사용자가 넣은 값이 들어간다</span><b><code>PreparedStatement</code></b></li>
<li><span>값 없이 정해진 SQL 한 줄</span><b><code>Statement</code>도 되지만 하나로 맞추는 편이 낫다</b></li>
<li><span><code>SELECT</code>를 보낼 때</span><b><code>executeQuery()</code>. 결과 표(<code>ResultSet</code>)를 준다</b></li>
<li><span><code>INSERT</code> · <code>UPDATE</code> · <code>DELETE</code>를 보낼 때</span><b><code>executeUpdate()</code>. <b>바뀐 행의 수</b>를 준다</b></li>
</ul></div>

## 닫는 코드를 안 쓸 수는 없을까?

`try` 옆 괄호 안에서 만들면 자바가 알아서 닫는다. 만든 순서의 **반대로** 닫아 준다.

<p class="code-file"><b>try-with-resources</b> <span>닫는 코드가 없다</span></p>

```java
String sql = "SELECT * FROM TBL_MENU WHERE MENU_CODE = ?";
try (Connection conn = DriverManager.getConnection(url, user, password);
     PreparedStatement pstmt = conn.prepareStatement(sql)) {
    pstmt.setInt(1, 10);
    try (ResultSet rset = pstmt.executeQuery()) {
        while (rset.next()) { /* 읽기 */ }
    }
}
```

## 접속 정보, 연결 코드, 결과는 어디에 둘까?

DB를 쓰는 곳마다 주소와 비밀번호를 적으면, 바뀔 때 모두 찾아 고쳐야 한다. 그래서 셋으로 나눴다.

<figure class="fig">
<div class="flow"><span class="node">properties <small>접속 정보를 적은 메모</small></span><i class="ar">→</i><span class="node key">JDBCTemplate <small>열고 닫는 일을 맡는다</small></span><i class="ar">→</i><span class="node">실행 코드</span><i class="ar">→</i><span class="node">DTO <small>결과를 담는 상자</small></span></div>
</figure>

<p class="code-file"><b>jdbc-info.properties</b> <span>DB 접속 정보를 적는 설정 파일</span></p>

```properties
driver=com.mysql.cj.jdbc.Driver
url=jdbc:mysql://localhost/employeedb
user=****
password=****
```

| 바꾸고 싶은 것 | 고칠 곳 |
|---|---|
| DB 주소, 비밀번호 | properties |
| 연결을 열고 닫는 방법 | `JDBCTemplate` |
| 직원 정보에 칸 하나 추가 | DTO |

<p class="code-file"><b>Application06.java</b> <span>결과 한 줄을 상자 하나에</span></p>

```java
List<EmployeeDTO> empList = new ArrayList<>();
while (rset.next()) {
    EmployeeDTO emp = new EmployeeDTO();             // 한 줄마다 새 상자
    emp.setEmpId(rset.getString("EMP_ID"));
    emp.setEmpName(rset.getString("EMP_NAME"));
    empList.add(emp);
}
```

직원 한 명의 정보가 14가지다. 변수 14개로 들고 다니지 않고 **한 상자**에 담는다. 그래야 다른 메서드로 넘기기도 쉽다.

<div class="note"><b>이름이 비슷한 둘</b><p>수업에서 직접 만든 <code>JDBCTemplate</code>과 Spring의 <code>JdbcTemplate</code>은 <b>다른 것</b>이다. 대문자가 다르다.</p><p>그리고 비어 있는 숫자 칸을 <code>getFloat</code>으로 읽으면 <code>NULL</code>이 <code>0.0</code>이 된다. 이 문제는 <a href="{{ site.baseurl }}{% post_url 2026-10-17-java-jdbc-getfloat-null %}">따로 정리했다</a>.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>DB와의 대화는 <b>열고, 보내고, 읽고, 닫는다</b>.</p>
<ol>
<li><span>입력값이 SQL을 바꿔 버린다</span><b><code>PreparedStatement</code>의 <code>?</code>에 넣는다</b></li>
<li><span>에러가 나면 연결이 안 닫힌다</span><b><code>finally</code>나 try-with-resources로 닫는다</b></li>
<li><span>접속 정보가 곳곳에 있다</span><b>properties 한 곳에 적는다</b></li>
<li><span>결과 값이 흩어진다</span><b>DTO 하나에 담는다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>next()</code>를 한 번도 안 부르고 <code>getString</code>을 하면?</span></summary><p>에러가 난다. 처음에는 첫 줄보다 앞에 서 있다.</p></details>
<details><summary><span>회원 정보를 고쳤는데 <code>executeUpdate()</code>가 0을 줬다. 무슨 뜻일까?</span></summary><p>조건에 맞는 행이 없어서 아무것도 바뀌지 않았다.</p></details>
<details><summary><span><code>PreparedStatement</code>는 왜 SQL 인젝션을 막을까?</span></summary><p>입력값을 문장이 아니라 값으로만 다루기 때문이다. 따옴표를 넣어도 문장이 바뀌지 않는다.</p></details>
</div>

열고 보내고 읽어서 상자에 담는 일은 조회할 때마다 반복된다. 이 반복을 대신해 주는 것이 [JPA]({{ site.baseurl }}{% post_url 2026-11-02-jpa-entity-persistence-context %})다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>SQL 인젝션</b>: 입력값이 SQL 문장으로 해석되면 어떤 일이 생기는지 알아 두면, 왜 <code>PreparedStatement</code>를 써야 하는지 더 분명해진다.</li>
<li><b>JDBC 트랜잭션(<code>setAutoCommit</code>, <code>commit</code>, <code>rollback</code>)</b>: <code>executeUpdate()</code>로 여러 줄을 바꿀 때, 하나라도 실패하면 전부 되돌려야 할 수 있다. 트랜잭션 자체는 <a href="{{ site.baseurl }}{% post_url 2026-10-12-mysql-select-view-index-transaction %}">MySQL 글</a>에 정리했고, 자바에서 다루는 방법은 따로 배워야 한다.</li>
<li><b>Spring의 JdbcTemplate</b>: 이름이 비슷하지만 다른 도구다. 나중에 만나면 이 글의 <code>JDBCTemplate</code>과 구분해야 한다.</li>
<li><b>캡슐화(encapsulation)</b>: 필드를 <code>private</code>으로 감추고 Getter와 Setter로만 다루는 이유다. DTO를 만들 때마다 이 규칙을 쓴다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/package-summary.html">java.sql 패키지 (Java SE 21 API)</a></li>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Statement.html">Statement (Java SE 21 API)</a></li>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Connection.html">Connection (Java SE 21 API)</a></li>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/ResultSet.html">ResultSet (Java SE 21 API)</a></li>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/PreparedStatement.html">PreparedStatement (Java SE 21 API)</a></li>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Properties.html">Properties (Java SE 21 API)</a></li>
</ul>
</section>
