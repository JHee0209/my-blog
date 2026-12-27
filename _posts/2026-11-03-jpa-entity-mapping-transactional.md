---
layout: post
title: "클래스가 테이블이 된다 — JPA 엔티티 매핑과 @Transactional"
date: 2026-11-03 20:00:00 +0900
categories: [개념]
area: jpa
tags: [JPA, Spring, Transactional]
snippet: |
  @Entity
  @Table(name="tbl_member")
  public class Member {
      @Id
      @Column(name = "member_no")
      @GeneratedValue(strategy =
          GenerationType.IDENTITY)
      private int memberNo;
look: new
---

지금까지는 MySQL에서 테이블을 만들고, 그 모양에 맞춰 자바 클래스를 썼다. 열을 하나 추가하면 두 곳을 고쳐야 했다. 순서를 뒤집으면 어떨까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>테이블과 클래스를 <b>따로 고치면</b> 하나를 빠뜨리기 쉽다. 트랜잭션도 메서드마다 <code>begin</code> · <code>commit</code> · <code>rollback</code>을 반복하게 된다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>@Entity</code> 클래스를 먼저 만들고 <code>ddl-auto</code>로 테이블을 만든다. 서비스 메서드에는 <code>@Transactional</code>을 붙인다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>DTO</b>는 값을 옮기는 상자, <b>Entity</b>는 테이블과 이어진 객체다. 롤백은 <code>RuntimeException</code>이면 되고 <code>IOException</code> 같은 예외면 <b>안 된다</b>.</dd></div>
</dl>

## 클래스가 먼저, 테이블이 나중

<figure class="fig">
<div class="duo">
<div class="pane"><small>전에는</small><div class="flow down"><span class="node">CREATE TABLE</span><i class="ar">↓</i><span class="node">자바 클래스를 맞춘다</span></div><span class="big bad">열을 추가하면 두 곳을 고친다</span></div>
<div class="pane good"><small>이제는</small><div class="flow down"><span class="node key">자바 클래스</span><i class="ar">↓</i><span class="node">테이블이 만들어진다</span></div><span class="big ok">클래스만 고치면 된다</span></div>
</div>
</figure>

`Member` 클래스를 만들고 실행했더니 `menudb`에 `tbl_member`가 생겼다. `CREATE TABLE`은 한 줄도 쓰지 않았다.

<p class="code-file"><b>Member.java</b> <span>tbl_member가 될 클래스</span></p>

```java
@Entity
@Table(name = "tbl_member")
public class Member {

    @Id
    @Column(name = "member_no")
    @GeneratedValue(strategy = GenerationType.IDENTITY)   // 번호는 DB가 매긴다
    private int memberNo;

    @Column(name = "member_id")
    private String memberId;

    private MemberRole memberRole;                        // 일반 회원 / 관리자
}
```

이렇게 만들라고 시킨 것은 설정 한 줄이다.

<p class="code-file"><b>application.yaml</b> <span>켤 때 테이블을 어떻게 할지 정한다</span></p>

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: create
```

| 값 | 켤 때 하는 일 | 이럴 때 |
|---|---|---|
| `create` | **지우고** 새로 만든다 | 연습할 때 |
| `create-drop` | 만들고, 끌 때 지운다 | 테스트할 때 |
| `update` | 달라진 것만 더한다 | 혼자 개발할 때 |
| `validate` | 맞는지 **검사만** 한다 | 실제 서비스 |
| `none` | 아무것도 안 한다 | 테이블을 SQL로 관리할 때 |

<div class="note stuck"><b>create는 데이터를 지운다</b><p>다시 실행할 때마다 테이블을 지우고 새로 만든다. 넣어 둔 회원이 모두 사라진다. 지켜야 할 데이터가 있는 DB에서는 쓰면 안 된다.</p></div>

### 회원 번호는 누가 정할까?

은행 번호표처럼 자동으로 나오게 한다. **누가 뽑아 주느냐**가 다르다.

| 방법 | 번호를 만드는 곳 | 어울리는 DB |
|---|---|---|
| `IDENTITY` | DB가 행을 넣을 때 매긴다 | MySQL |
| `SEQUENCE` | DB의 번호 기계에서 미리 받는다 | Oracle, PostgreSQL |
| `TABLE` | 번호만 적는 테이블을 따로 둔다 | 어느 DB든 |
| `AUTO` | JPA가 DB를 보고 고른다 | 기본값 |

<div class="note"><b>IDENTITY는 commit까지 기다리지 않는다</b><p>원래 <code>persist</code>의 INSERT는 <a href="{{ site.baseurl }}{% post_url 2026-11-02-jpa-entity-persistence-context %}">commit할 때 나간다</a>. 하지만 <code>IDENTITY</code>는 <b>행을 넣어야 번호가 나온다</b>. 그래서 <code>persist</code>를 부르는 순간 INSERT가 먼저 나간다.</p></div>

### 정해진 값만 받고 싶다면? enum

권한을 `String`으로 받으면 `"admin"`, `"ADMIN"`, `"관리자"`가 섞여 들어온다. 오타가 나도 실행해 봐야 안다. **enum**은 자판기 버튼처럼 정해진 것만 고르게 한다.

<p class="code-file"><b>MemberRole.java</b> <span>고를 수 있는 권한</span></p>

```java
public enum MemberRole {
    ROLE_MEMBER, ROLE_ADMIN
}
```

없는 값을 쓰면 실행하기 전에 컴파일 에러가 난다.

## 필드가 똑같은데 왜 DTO와 Entity를 둘 다 만들까?

똑같은 클래스를 두 번 만드는 것 같았다. 하나로 쓰면 이런 일이 생긴다.

<figure class="fig">
<div class="cards n3">
<div class="card"><h4>회원 정보를 화면에 보내면</h4><p>Entity에는 비밀번호도 있다. 통째로 넘기면 <b>보여 주면 안 되는 값</b>까지 나간다.</p></div>
<div class="card"><h4>화면에서 값을 바꾸면</h4><p>Entity는 JPA가 지켜본다. 무심코 바꾼 값이 <b>DB까지</b> 저장될 수 있다.</p></div>
<div class="card"><h4>화면에 칸이 하나 늘면</h4><p>"비밀번호 확인" 칸을 넣으려고 Entity를 고치면 <b>테이블</b>까지 바뀐다.</p></div>
</div>
</figure>

<figure class="fig">
<div class="flow"><span class="node">화면</span><i class="ar">→</i><span class="node">Controller</span><i class="ar">→</i><span class="node key">Service <small>여기서 바꾼다</small></span><i class="ar">→</i><span class="node">Repository</span><i class="ar">→</i><span class="node">DB</span></div>
<figcaption>왼쪽은 DTO, 오른쪽은 Entity가 오간다.</figcaption>
</figure>

| | DTO | Entity |
|---|---|---|
| 하는 일 | 값을 **옮긴다** | 테이블과 **이어져 있다** |
| 값을 바꾸면 | 아무 일도 없다 | DB에 저장될 수 있다 |
| 모양을 정하는 것 | 화면이 필요로 하는 값 | 테이블의 열 |

## @Transactional 한 줄이 무엇을 대신할까?

회원을 등록하면서 이력도 남긴다. 회원은 저장됐는데 이력에서 실패하면 반쪽만 남는다. 그래서 하나로 묶는다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>직접 쓰면</small><div class="flow down"><span class="node">begin</span><i class="ar">↓</i><span class="node">회원 저장 + 이력 저장</span><i class="ar">↓</i><span class="node">commit 또는 rollback</span></div><span class="big bad">메서드 10개면 10번 쓴다</span></div>
<div class="pane good"><small>@Transactional</small><div class="flow"><span class="node key">회원 저장 + 이력 저장</span></div><span class="big ok">앞뒤는 Spring이 한다</span></div>
</div>
</figure>

<p class="code-file"><b>MemberService.java</b> <span>회원 등록</span></p>

```java
@Transactional
public void registMember(MemberRegistDTO dto) {
    Member member = new Member(dto.getMemberId(), dto.getMemberPwd() /* 생략 */);   // DTO → Entity
    memberRepository.save(member);
}
```

메서드 앞뒤에 끼어들어 대신 일하는 것은 [AOP]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-advice-pointcut %})와 같은 원리다.

**왜 Service에 붙일까?** Repository는 저장 하나만 안다. 여러 저장을 묶어 "회원 등록"이라는 한 가지 일을 만드는 곳이 Service다. 묶는 곳에서 함께 취소해야 한다.

### 예외가 났는데 왜 저장돼 있을까?

"예외가 나면 무조건 취소"가 아니다. **예외의 종류**에 따라 다르다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>RuntimeException 종류</small><div class="flow down"><span class="node">NullPointerException</span><span class="node">IllegalArgumentException</span><i class="ar">↓</i><span class="node key">rollback</span></div><span class="big ok">예상하지 못한 실수로 본다</span></div>
<div class="pane"><small>그 밖의 Exception</small><div class="flow down"><span class="node">IOException</span><span class="node">SQLException</span><i class="ar">↓</i><span class="node off">commit</span></div><span class="big bad">대비할 수 있는 일로 보고 <b>저장해 버린다</b></span></div>
</div>
</figure>

뒤쪽 예외도 취소하고 싶으면 이렇게 적는다.

<p class="code-file"><b>MemberService.java</b> <span>모든 예외에서 취소</span></p>

```java
@Transactional(rollbackFor = Exception.class)
```

<div class="note"><b>Transactional이 두 개 나온다</b><p>자동 완성에 <code>jakarta.transaction</code>과 <code>org.springframework.transaction.annotation</code> 두 개가 뜬다. <code>rollbackFor</code>와 <code>readOnly</code>를 쓰려면 <b><code>org.springframework</code></b> 쪽을 고른다.</p></div>

<div class="choose"><b>언제 어떻게 붙일까</b><ul>
<li><span>등록, 수정, 삭제</span><b><code>@Transactional</code></b></li>
<li><span>조회만 할 때</span><b><code>@Transactional(readOnly = true)</code></b></li>
<li><span><code>IOException</code> 같은 예외에서도 취소해야 할 때</span><b><code>rollbackFor = Exception.class</code></b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>테이블은 <b>클래스를 따라오고</b>, 트랜잭션은 <b>한 줄로 맡긴다</b>.</p>
<ol>
<li><span>테이블과 클래스를 따로 고친다</span><b><code>@Entity</code>와 <code>ddl-auto</code>로 클래스에 맞춘다</b></li>
<li><span>회원 번호를 직접 정해야 한다</span><b><code>@GeneratedValue</code>로 DB에 맡긴다</b></li>
<li><span>권한에 아무 글자나 들어온다</span><b>enum으로 정해진 값만 받는다</b></li>
<li><span>저장 두 개 중 하나만 성공한다</span><b>Service 메서드에 <code>@Transactional</code>을 붙인다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>실습 회원을 넣고 다시 실행했더니 모두 사라졌다. 어디를 볼까?</span></summary><p><code>ddl-auto</code>가 <code>create</code>인지 본다. 켤 때마다 테이블을 지우고 새로 만든다.</p></details>
<details><summary><span><code>@Transactional</code> 메서드에서 <code>IOException</code>이 났다. 저장은 취소될까?</span></summary><p>기본으로는 취소되지 않는다. <code>rollbackFor = Exception.class</code>를 적어야 한다.</p></details>
<details><summary><span>Entity를 화면까지 그대로 보내면 뭐가 문제일까?</span></summary><p>비밀번호 같은 값이 함께 나가고, 바뀐 값이 DB에 저장될 수 있다. DTO에 필요한 값만 담아 보낸다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>트랜잭션 전파(propagation)</b>: <code>@Transactional</code> 메서드가 다른 <code>@Transactional</code> 메서드를 부를 때, 트랜잭션을 하나로 합칠지 새로 만들지를 정한다. Service가 여러 기능을 조합하기 시작하면 꼭 부딪힌다.</li>
<li><b>스프링 AOP와 프록시</b>: <code>@Transactional</code>은 프록시가 메서드 앞뒤를 감싸는 방식으로 동작한다. 같은 클래스 안에서 메서드끼리 부르면 프록시를 거치지 않는 경우가 있어서, 원리를 알아야 "왜 rollback이 안 되지?"를 풀 수 있다.</li>
<li><b>@Enumerated와 enum 저장 방식</b>: <code>MemberRole</code> 같은 enum을 DB에 숫자(순서)로 저장할지, 이름 문자열로 저장할지 정하는 어노테이션이다. 잘못 고르면 enum 순서를 바꿨을 때 데이터 뜻이 달라진다.</li>
<li><b>Spring Data JPA의 Repository 인터페이스(<code>JpaRepository</code>)</b>: 지금은 <code>MemberRepository</code>에 <code>find</code>, <code>save</code>를 직접 만들고 있다. 의존성으로 추가한 Spring Data JPA는 이런 메서드를 인터페이스만으로 만들어 준다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html">Spring Framework — Rolling Back a Declarative Transaction</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative.html">Spring Framework — Declarative Transaction Management</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html">Spring Framework — Classpath Scanning and Managed Components</a></li>
<li><a href="https://docs.spring.io/spring-boot/reference/using/using-the-springbootapplication-annotation.html">Spring Boot — Using the @SpringBootApplication Annotation</a></li>
<li><a href="https://docs.spring.io/spring-boot/how-to/data-initialization.html">Spring Boot — Database Initialization (ddl-auto)</a></li>
<li><a href="https://jakarta.ee/specifications/persistence/3.1/apidocs/jakarta.persistence/jakarta/persistence/GeneratedValue.html">Jakarta Persistence API — GeneratedValue</a></li>
</ul>
</section>
