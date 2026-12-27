---
layout: post
title: "JDBC의 불편함을 JPA는 어떻게 풀까 — 엔티티, 영속성 컨텍스트, CRUD"
date: 2026-11-02 20:00:00 +0900
categories: [개념]
area: jpa
tags: [Java, JPA, Hibernate]
snippet: |
  @ManyToOne
  @JoinColumn(name="category_code")
  private Category category;

  manager.persist(menu);
  transaction.commit();
look: new
---

메뉴 하나를 조회하려고 연결을 열고, SQL을 쓰고, 결과를 한 칸씩 객체에 옮긴다. 카테고리를 조회할 때도, 주문을 조회할 때도 똑같이 한다. 이 일을 누가 대신해 줄 수는 없을까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>JDBC는 <b>SQL 쓰기와 옮겨 담기</b>를 기능마다 반복한다. JPA는 이 일을 대신해서 자바 객체만 다루게 해 준다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>클래스에 <code>@Entity</code>를 붙여 테이블과 짝짓고, <code>EntityManager</code>의 <code>find</code> · <code>persist</code> · <code>remove</code>를 부른다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>JDBC는 부르는 즉시 SQL이 나간다. JPA는 <b>영속성 컨텍스트</b>에 모아 두었다가 <code>commit</code>할 때 보낸다.</dd></div>
</dl>

## JDBC로 하면 어디가 불편할까?

[JDBC로 메뉴를 조회할 때]({{ site.baseurl }}{% post_url 2026-10-15-java-jdbc-basics %}) 겪은 불편을 네 가지로 나눠 봤다.

<figure class="fig">
<div class="cards n4">
<div class="card"><h4>같은 코드를 반복한다</h4><p>열 다섯 개를 <code>rset.getInt</code>로 꺼내 <code>set</code>으로 옮긴다. 조회 메서드마다 또 쓴다.</p></div>
<div class="card"><h4>SQL이 바뀌면 다 바뀐다</h4><p>"카테고리 이름도 보여 주세요" 한마디에 SQL, 클래스, 옮겨 담는 코드를 모두 고친다.</p></div>
<div class="card"><h4>테이블과 객체가 안 맞는다</h4><p>테이블은 카테고리를 <b>번호 4</b>로 적는다. 자바는 <b>Category 객체</b>로 갖고 싶다.</p></div>
<div class="card"><h4>같은 메뉴인데 객체가 둘이다</h4><p>2번 메뉴를 두 번 조회하면 <code>new</code>가 두 번 된다. 하나를 고쳐도 다른 하나는 옛날 이름이다.</p></div>
</div>
</figure>

**JPA**는 자바 객체와 테이블 사이의 통역사다. 우리는 객체로 말하고, JPA가 SQL로 바꿔 전한다.

### JPA, Hibernate, JDBC는 무슨 사이일까?

셋 다 서버가 아니라 **내 자바 앱 안에서** 일한다.

<div class="tools">
<div class="tool"><p class="tool-name"><b>JPA</b><span>규칙</span></p><dl>
<div><dt>무엇</dt><dd>"자바에서 DB를 다룰 때는 이렇게 부르자"고 적어 둔 <b>약속</b>. 이것만으로는 아무 일도 안 한다.</dd></div>
<div><dt>왜</dt><dd>도구마다 부르는 방법이 다르면 도구를 바꿀 때 코드를 다 고쳐야 한다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>코드에 <code>@Entity</code>, <code>EntityManager</code>를 적을 때 JPA의 약속대로 쓰는 것이다.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>Hibernate</b><span>라이브러리</span></p><dl>
<div><dt>무엇</dt><dd>JPA의 약속대로 <b>실제로 일하는</b> 라이브러리. 객체를 보고 SQL을 만든다.</dd></div>
<div><dt>왜</dt><dd>비슷한 <code>INSERT</code>, <code>SELECT</code>를 기능마다 손으로 쓰지 않으려고.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>직접 부를 일은 드물다. 콘솔에 <code>Hibernate: select …</code>가 찍힐 때 일하고 있는 것이다.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>JDBC</b><span>자바에 들어 있는 규칙</span></p><dl>
<div><dt>무엇</dt><dd>자바가 DB와 <b>연결해서 SQL을 주고받는</b> 방법.</dd></div>
<div><dt>왜</dt><dd>Hibernate가 만든 SQL도 누군가는 DB까지 날라야 한다. 그래서 JPA를 써도 사라지지 않는다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>SQL을 내가 직접 쓰고 하나하나 정하고 싶을 때는 JDBC를 바로 쓴다.</dd></div>
</dl></div>
</div>

## 클래스와 테이블은 어떻게 짝지을까?

<p class="code-file"><b>Menu.java</b> <span>tbl_menu와 짝지은 클래스</span></p>

```java
@Entity                          // JPA가 관리할 클래스
@Table(name = "tbl_menu")        // 짝이 될 테이블
public class Menu {
    @Id                          // 기본키
    @Column(name = "menu_code")
    private int menuCode;

    @Column(name = "menu_name")
    private String menuName;

    @ManyToOne                               // 메뉴 여러 개가 카테고리 하나에
    @JoinColumn(name = "category_code")      // 이 열로 이어진다
    private Category category;
}
```

이렇게 테이블과 짝지은 클래스를 **엔티티**라고 부른다.

눈여겨볼 곳은 `category`다. `int categoryCode`가 아니라 **객체**를 갖는다. 그래서 `menu.getCategory()`로 바로 꺼낸다. JDBC에서는 번호로 한 번 더 조회해서 직접 붙여야 했다.

<p class="code-file"><b>application.yaml</b> <span>DB 주소와 JPA 설정을 적는 파일</span></p>

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/menudb
    username: your_username
    password: your_password
  jpa:
    show-sql: true          # JPA가 만든 SQL을 콘솔에 보여 준다
    hibernate:
      ddl-auto: none        # 테이블은 건드리지 않는다
```

<div class="note stuck"><b>실행하자마자 에러가 났다</b><p>MySQL 라이브러리를 넣으면 Spring은 켜질 때 DB에 연결하려고 한다. 어디에 누구로 접속할지 <code>datasource</code>에 안 적으면 거기서 멈춘다.</p></div>

이제 조회는 한 줄이다. 연결, SQL, 옮겨 담기가 모두 사라졌다.

<p class="code-file"><b>JpaSolution.java</b> <span>메뉴 하나 조회</span></p>

```java
Menu menu = manager.find(Menu.class, 2);    // 기본키가 2인 Menu
```

## 영속성 컨텍스트가 뭘까?

`manager`(EntityManager)가 엔티티를 담아 두는 **작업대**다. DB에서 꺼낸 것을 올려놓고, 고치고, 다 되면 한 번에 DB로 보낸다.

<figure class="fig">
<div class="flow"><span class="node">내 코드</span><i class="ar">→</i><span class="node">EntityManager <small>창구 직원</small></span><i class="ar">→</i><span class="node key">영속성 컨텍스트 <small>작업대</small></span><i class="ar">→</i><span class="node">DB</span></div>
<figcaption>내 코드는 DB와 바로 만나지 않는다. 항상 작업대를 거친다.</figcaption>
</figure>

작업대가 있어서 세 가지가 달라진다.

### 1) 두 번 찾아도 같은 객체다

<figure class="fig">
<div class="duo">
<div class="pane"><small>JDBC</small><div class="flow down"><span class="node">1번째 조회 <small>new Menu()</small></span><i class="ar">↓</i><span class="node">2번째 조회 <small>new Menu()</small></span></div><span class="big bad"><code>menu1 == menu2</code>는 <code>false</code></span></div>
<div class="pane good"><small>JPA</small><div class="flow down"><span class="node">1번째 조회 <small>DB에서 꺼내 작업대에</small></span><i class="ar">↓</i><span class="node key">2번째 조회 <small>작업대에 있는 것을 준다</small></span></div><span class="big ok"><code>menu1 == menu2</code>는 <code>true</code></span></div>
</div>
</figure>

이미 작업대에 있으면 DB에 다시 가지 않는다. 이 보관함을 **1차 캐시**라고 부른다. 하나를 고치면 다른 하나도 바뀐 것처럼 보이는데, 처음부터 한 객체였기 때문이다.

단, **같은 트랜잭션 안에서만** 그렇다. 작업대는 보통 트랜잭션이 끝나면 치워진다.

### 2) 저장은 commit할 때 나간다

<p class="code-file"><b>EntityManagerCRUD.java</b> <span>메뉴 등록</span></p>

```java
EntityManager manager = factory.createEntityManager();
EntityTransaction transaction = manager.getTransaction();
transaction.begin();
try {
    manager.persist(menu);        // 작업대에 올린다. 아직 DB에는 없다
    transaction.commit();         // 이때 INSERT가 나간다
} catch (Exception e) {
    transaction.rollback();       // 실패하면 없던 일로
} finally {
    manager.close();
}
```

<figure class="fig">
<div class="flow"><span class="node">persist <small>작업대에 올림</small></span><i class="ar">→</i><span class="node">SQL을 모아 둔다</span><i class="ar">→</i><span class="node key">commit</span><i class="ar">→</i><span class="node">flush <small>DB로 보낸다</small></span></div>
<figcaption>장바구니에 담아 두었다가 계산대에서 한 번에 계산하는 것과 같다. 이것을 쓰기 지연이라고 부른다.</figcaption>
</figure>

### 3) 수정은 값만 바꾸면 된다

`update()`라는 메서드가 없어서 한참 찾았다. 필요가 없다. **값만 바꾸면** JPA가 알아챈다.

<p class="code-file"><b>EntityManagerCRUD.java</b> <span>메뉴 이름 수정</span></p>

```java
Menu foundMenu = manager.find(Menu.class, menuCode);
transaction.begin();
foundMenu.setMenuName(menuName);     // 이게 전부다
transaction.commit();                // 달라진 것을 찾아 UPDATE를 보낸다
```

<figure class="fig">
<div class="flow"><span class="node">find <small>처음 모습을 찍어 둔다</small></span><i class="ar">→</i><span class="node">값 변경</span><i class="ar">→</i><span class="node key">commit <small>찍어 둔 것과 비교</small></span><i class="ar">→</i><span class="node">다르면 UPDATE</span></div>
<figcaption>이것을 변경 감지라고 부른다. 달라진 것이 없으면 아무것도 보내지 않는다.</figcaption>
</figure>

삭제는 `manager.remove(menu)`다. 작업대에 있는 것만 지울 수 있어서 **먼저 `find`로 꺼내야** 한다. DELETE도 `commit`할 때 나간다.

| 하고 싶은 일 | 부르는 것 | SQL이 나가는 때 |
|---|---|---|
| 조회 | `find` | 작업대에 없으면 바로 |
| 등록 | `persist` | `commit`할 때 |
| 수정 | 값만 바꾼다 | `commit`할 때 |
| 삭제 | `find` 후 `remove` | `commit`할 때 |

## EntityManager는 어떻게 얻을까?

수업에서 두 가지 방법을 썼는데, 하나는 필드에 두고 하나는 메서드마다 만들어서 헷갈렸다.

| | `@PersistenceContext` | `factory.createEntityManager()` |
|---|---|---|
| 누가 만들고 닫나 | Spring | 내가 직접 `close()`까지 |
| 필드에 둬도 되나 | **된다**. 트랜잭션마다 맞는 것을 이어 준다 | **안 된다**. 여러 요청이 섞인다 |
| 트랜잭션 | `@Transactional` | `begin`, `commit`을 직접 |

<div class="choose"><b>어떤 방법을 쓸까</b><ul>
<li><span>Spring 프로젝트의 평소 코드</span><b><code>@PersistenceContext</code> + <code>@Transactional</code></b></li>
<li><span>안에서 무슨 일이 일어나는지 직접 보고 싶을 때</span><b><code>factory.createEntityManager()</code></b></li>
</ul></div>

<div class="note stuck"><b>화면에 바뀐 이름이 나왔는데 DB는 그대로였다</b><p>같은 매니저로 다시 <code>find</code>하면 DB가 아니라 <b>작업대의 객체</b>를 돌려준다. 그래서 출력만 보고는 저장됐는지 알 수 없다. 콘솔에 UPDATE가 찍혔는지 보거나 MySQL에서 직접 조회해야 한다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>JPA를 쓰면 SQL 대신 <b>객체를 다루고</b>, DB에는 <b>commit할 때</b> 한 번에 보낸다.</p>
<ol>
<li><span>옮겨 담는 코드를 반복한다</span><b><code>@Entity</code>로 짝지어 두고 <code>find</code>를 부른다</b></li>
<li><span>카테고리를 번호로만 갖고 있다</span><b><code>@ManyToOne</code>으로 객체를 갖는다</b></li>
<li><span>같은 메뉴인데 객체가 둘이다</span><b>1차 캐시가 같은 객체를 돌려준다</b></li>
<li><span>수정 SQL을 매번 쓴다</span><b>값만 바꾸면 변경 감지가 UPDATE를 만든다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>persist</code>를 불렀는데 DB에 아직 없다. 왜일까?</span></summary><p>작업대에만 올라간 상태다. <code>commit</code>할 때 INSERT가 나간다.</p></details>
<details><summary><span>JPA에는 왜 <code>update</code> 메서드가 없을까?</span></summary><p>처음 꺼낸 모습과 <code>commit</code>할 때의 모습을 비교해서 달라진 만큼 UPDATE를 만들어 주기 때문이다.</p></details>
<details><summary><span>JPA를 쓰면 JDBC는 필요 없을까?</span></summary><p>아니다. SQL을 DB로 보내는 일은 안에서 JDBC가 한다.</p></details>
</div>

수업에서는 `begin`과 `commit`을 직접 썼다. 이 부분을 한 줄로 줄이는 것이 [`@Transactional`]({{ site.baseurl }}{% post_url 2026-11-03-jpa-entity-mapping-transactional %})이다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>엔티티의 생명주기(비영속·영속·준영속·삭제)</b>: <code>persist</code>, <code>remove</code>, <code>close</code>를 할 때마다 엔티티의 상태가 바뀐다. 왜 <code>remove()</code> 전에 <code>find()</code>가 필요한지, 닫은 뒤에는 왜 변경 감지가 안 되는지 이 상태로 설명할 수 있다.</li>
<li><b>flush와 플러시 모드</b>: 이 글에서는 "commit하면 flush된다"까지만 봤다. 커밋 말고도 flush가 일어나는 때가 있어서, SQL이 언제 나가는지 정확히 알려면 필요하다.</li>
<li><b>즉시 로딩과 지연 로딩(<code>FetchType.EAGER</code>·<code>LAZY</code>)</b>: <code>@ManyToOne</code>은 기본이 즉시 로딩이다. 메뉴 목록을 조회할 때 카테고리 SELECT가 몇 번 더 나가는지와 이어지는 내용이다.</li>
<li><b>기본키 자동 생성(<code>@GeneratedValue</code>)</b>: 등록 실습에서 메뉴 코드를 정하지 않았다. 번호를 누가, 언제 매기는지 알아야 등록 결과를 제대로 이해할 수 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://openliberty.io/docs/modules/reference/liberty-jakartaee10-javadoc/jakarta/persistence/EntityManager.html">Jakarta Persistence API — EntityManager (Open Liberty Jakarta EE 10 Javadoc)</a></li>
<li><a href="https://openliberty.io/docs/modules/reference/liberty-jakartaee10-javadoc/jakarta/persistence/ManyToOne.html">Jakarta Persistence API — ManyToOne (Open Liberty Jakarta EE 10 Javadoc)</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/orm/jpa.html">Spring Framework Reference — JPA</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html">Spring Framework Reference — Rolling Back a Declarative Transaction</a></li>
<li><a href="https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/annotation/Transactional.html">Spring Framework Javadoc — @Transactional</a></li>
<li><a href="https://docs.spring.io/spring-boot/how-to/data-initialization.html">Spring Boot How-to — Database Initialization</a></li>
</ul>
</section>
