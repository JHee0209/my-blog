---
layout: post
title: "기술이 바뀌어도 규칙은 그대로, 클린 아키텍처"
date: 2026-12-28 20:00:00 +0900
categories: [개념]
area: spring
tags: [Architecture, DDD, Spring]
snippet: |
  public interface CourseRepository {
      List<Course> findAll();
      void save(Course course);
  }
look: new
---

저장하는 방법을 바꿨을 뿐인데 서비스 코드까지 줄줄이 고쳐야 한다면 어떨까? "정원이 차면 신청을 막는다"는 규칙은 **하나도 안 바뀌었는데** 말이다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>서비스가 MySQL이나 JPA를 직접 알면, 기술을 바꿀 때 업무 규칙이 든 코드까지 고쳐야 한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>규칙을 가운데(<code>domain</code>)에 두고, 기술은 바깥(<code>infrastructure</code>)에 둔다. 둘 사이는 인터페이스로 잇는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>흔한 3계층은 서비스가 <b>DB 쪽을 바라본다</b>. 클린 아키텍처는 DB 쪽이 <b>규칙을 바라본다</b>.</dd></div>
</dl>

## 서비스가 DB를 직접 알면 무슨 일이 생길까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>직접 의존할 때</small><div class="flow down"><span class="node">Service <small>MySQL 전용 코드를 부른다</small></span><i class="ar">↓</i><span class="node off">MySQL <small>Oracle로 바꾸면?</small></span></div><span class="big bad">Service도 같이 고친다</span></div>
<div class="pane good"><small>인터페이스에 의존할 때</small><div class="flow down"><span class="node key">Service <small>저장해 줘</small></span><i class="ar">↓</i><span class="node key">인터페이스 <small>저장한다는 약속</small></span></div><div class="flow"><span class="node">MySQL 구현 <small>약속을 지킨다</small></span><span class="node">Oracle 구현 <small>약속을 지킨다</small></span></div><span class="big ok">구현만 갈아 끼운다. Service는 그대로다</span></div>
</div>
</figure>

콘센트와 같다. 콘센트 모양만 맞으면 선풍기를 꽂든 충전기를 꽂든 벽은 고치지 않는다. 다만 콘센트는 모양만 정하고, 실제 일은 꽂힌 제품이 한다.

인터페이스만 보고 있으면 뒤에 누가 있는지 모른다. 이것을 **구현체 은닉**이라고 부른다. 서로 덜 알수록 한쪽을 고쳐도 다른 쪽이 덜 흔들린다. 이 얽힌 정도를 **결합도**라고 한다. 목표는 결합도를 낮추는 것이다.

<div class="note"><b>JPA를 쓰면 DB는 원래 쉽게 바뀌지 않나?</b><p>맞다. JPA가 DB마다 다른 SQL을 만들어 주니 MySQL을 Oracle로 바꾸는 일은 많이 줄어든다. 하지만 이제 <b>JPA가 그 자리에</b> 들어온다. 서비스와 규칙이 <code>@Entity</code>, <code>JpaRepository</code>에 묶이면 JPA를 바꾸거나 테이블 모양을 바꿀 때 똑같은 일이 생긴다.</p></div>

## 무엇을 가운데 두고, 무엇을 바깥에 둘까?

잘 안 바뀌는 것은 안쪽, 자주 바뀌는 것은 바깥쪽에 둔다. 강좌를 예로 들면 "정원을 넘기지 않는다"는 안쪽이고, "MySQL에 저장한다"는 바깥쪽이다.

<figure class="fig">
<div class="cards n4">
<div class="card"><h4>presentation</h4><p><b>들어오는 문.</b> HTTP 요청을 받아 안쪽에 부탁한다. <code>CourseController</code></p></div>
<div class="card"><h4>application</h4><p><b>순서와 트랜잭션.</b> 읽고, 규칙을 묻고, 저장한다. <code>CourseCommandService</code></p></div>
<div class="card pick"><h4>domain</h4><p><b>업무 규칙.</b> 정원이 찼나? 순수 Java만 쓴다. <code>Course</code></p></div>
<div class="card"><h4>infrastructure</h4><p><b>나가는 문.</b> DB와 외부 시스템을 만난다. <code>CourseRepositoryAdapter</code></p></div>
</div>
</figure>

여기서 많이들 헷갈린다. **실행하는 순서와 의존하는 방향이 다르다.** 의존한다는 것은 "코드에 그 이름이 적혀 있다"는 뜻이다. 쉽게 말해 `import`한다는 것이다.

<figure class="fig">
<div class="tray"><small>실행 순서: 요청은 가운데를 지나 반대쪽으로 나간다</small><div class="flow"><span class="node">presentation</span><i class="ar">→</i><span class="node">application</span><i class="ar">→</i><span class="node key">domain <small>규칙 확인</small></span><i class="ar">→</i><span class="node">infrastructure <small>DB에 저장</small></span></div></div>
<div class="tray"><small>의존 방향: 들어오는 쪽은 안쪽을 본다</small><div class="flow"><span class="node">presentation</span><i class="ar">→</i><span class="node">application</span><i class="ar">→</i><span class="node key">domain <small>바깥을 모른다</small></span></div></div>
<div class="tray"><small>의존 방향: DB 쪽도 안쪽을 본다</small><div class="flow"><span class="node">infrastructure</span><i class="ar">→</i><span class="node key">domain <small>바깥을 모른다</small></span></div></div>
<figcaption><code>domain</code>에서 밖으로 나가는 의존 화살표는 하나도 없다.</figcaption>
</figure>

## 폴더는 어떻게 생겼을까?

강좌(`course`) 하나를 펼치면 이렇다.

<p class="code-file"><b>course 패키지</b> <span>수업에서 만든 LMS(학습 관리 시스템)</span></p>

```text
course
├─ presentation
│   └─ CourseController            요청을 받는다
├─ application
│   ├─ usecase
│   │   ├─ CourseCommandUseCase    바꾸는 일의 목록 (인터페이스)
│   │   ├─ CourseQueryUseCase      보는 일의 목록 (인터페이스)
│   │   └─ CourseView              밖에 보여 줄 모양
│   └─ service
│       ├─ CourseCommandService    바꾸는 일 (등록 · 수정 · 삭제)
│       └─ CourseQueryService      보는 일 (조회)
├─ domain
│   ├─ model
│   │   └─ Course                  규칙을 가진 순수 Java 객체
│   └─ repository
│       └─ CourseRepository        저장소에 바라는 것 (인터페이스)
└─ infrastructure
    └─ persistence
        ├─ CourseJpaEntity             테이블과 짝인 클래스
        ├─ CourseRepositoryAdapter     약속을 JPA로 지킨다
        └─ SpringDataCourseRepository  Spring Data JPA
```

`persistence`는 **영속성**, 곧 프로그램을 꺼도 데이터가 남게 하는 일이다. 서비스가 둘인 까닭은 바꾸는 일(Command)과 보는 일(Query)이 다르기 때문이다. 조회에는 `@Transactional(readOnly = true)`를 붙이고, 바꾸는 쪽은 잠그고 읽어 정원을 지킨다.

### 안쪽: 규칙만 아는 Course

<p class="code-file"><b>Course.java</b> <span>domain/model. Spring도 JPA도 import하지 않는다</span></p>

```java
public class Course {

    private final int capacity;       // 정원
    private int enrolledCount;        // 신청한 사람 수

    public void reserveSeat() {
        if (enrolledCount >= capacity) {
            throw new DomainRuleViolationException("정원이 찼습니다. (정원 " + capacity + "명)");
        }
        enrolledCount++;
    }
}
```

`@Entity`가 없다. 외부 기술이 묻지 않아서 **DB도 Spring도 켜지 않고** 규칙을 시험할 수 있다.

<p class="code-file"><b>CourseTest.java</b> <span>new로 만들고 바로 부른다</span></p>

```java
@Test
void 정원이_찼으면_막는다() {
    Course course = Course.restore(1L, "JPA 실전", 70000, 2, 2);   // 정원 2, 신청 2

    assertThatThrownBy(course::reserveSeat)
            .isInstanceOf(DomainRuleViolationException.class);
}
```

### 약속: 안쪽이 바라는 것만 적은 인터페이스

<p class="code-file"><b>CourseRepository.java</b> <span>domain/repository</span></p>

```java
public interface CourseRepository {
    List<Course> findAll();
    Optional<Course> findByIdForUpdate(Long courseId);
    void save(Course course);
}
```

이 인터페이스가 **domain에 있다는 것**이 중요하다. DB 쪽에 두면 안쪽이 바깥을 `import`해야 한다. 안쪽에 두면 바깥이 안쪽의 약속에 맞춘다. 그래서 화살표가 뒤집힌다. 이것을 **의존 역전**이라고 부른다.

이렇게 안쪽이 바라는 것을 적은 인터페이스를 **포트(Port)**, 그것을 실제 기술로 만든 클래스를 **어댑터(Adapter)** 라고 한다.

### 바깥쪽: JPA로 약속을 지키는 어댑터

<p class="code-file"><b>CourseRepositoryAdapter.java</b> <span>infrastructure/persistence</span></p>

```java
@Repository
@RequiredArgsConstructor
class CourseRepositoryAdapter implements CourseRepository {

    private final SpringDataCourseRepository repository;   // JPA는 여기서만 안다

    @Override
    public Optional<Course> findByIdForUpdate(Long courseId) {
        return repository.findForUpdateById(courseId).map(this::toDomain);
    }

    private Course toDomain(CourseJpaEntity entity) {
        return Course.restore(entity.getId(), entity.getTitle(), entity.getPrice(),
                entity.getCapacity(), entity.getEnrolledCount());
    }
}
```

어댑터는 **번역만** 한다. 테이블 모양(`CourseJpaEntity`)을 규칙을 가진 객체(`Course`)로 바꾼다. 컬럼 이름이 바뀌면 이 두 파일만 고친다.

| 비교 | `Course` | `CourseJpaEntity` |
|---|---|---|
| 있는 곳 | domain | infrastructure |
| 아는 것 | 정원 규칙 | 테이블과 컬럼 |
| `@Entity` | 없다 | 있다 |
| 바뀌는 때 | 업무 규칙이 바뀔 때 | 테이블이 바뀔 때 |

### 서비스는 순서만 정한다

<p class="code-file"><b>CourseCommandService.java</b> <span>application/service</span></p>

```java
public void reserveSeat(Long courseId) {
    Course course = getCourseForUpdate(courseId);   // ① 읽는다
    course.reserveSeat();                           // ② 규칙은 Course가 판단한다
    courseRepository.save(course);                  // ③ 저장해 달라고 한다
}
```

여기에는 `if`도 JPA도 없다. 규칙을 객체에게 맡기는 것은 [메뉴 등록에서 책임을 나눴던 것]({{ site.baseurl }}{% post_url 2026-11-05-spring-menu-crud-policy %})과 같은 생각이다. 이번에는 **저장 기술까지** 밖으로 밀어냈다.

## 강좌와 수강은 왜 폴더를 나눌까?

`course`(강좌), `enrollment`(수강), `payment`(결제)는 각자 네 계층을 따로 가진다. 같은 "강좌"라도 보는 눈이 다르기 때문이다. 강좌 쪽은 정원과 남은 자리가 중요하고, 수강 쪽은 강좌 번호와 제목, 가격이면 충분하다.

이렇게 **같은 말이 같은 뜻으로 통하는 범위**를 바운디드 컨텍스트(Bounded Context)라고 부른다.

그런데 수강을 신청하려면 강좌의 자리를 잡아야 한다. 이때도 직접 부르지 않고 포트를 둔다.

<figure class="fig">
<div class="flow down"><span class="node">EnrollmentCommandService <small>수강</small></span><i class="ar">↓</i><span class="node key">CoursePort <small>자리 하나 잡아 줘</small></span><i class="ar">↓</i><span class="node">CourseAdapter <small>수강 쪽 어댑터</small></span><i class="ar">↓</i><span class="node">CourseCommandUseCase <small>강좌가 열어 둔 문</small></span></div>
<figcaption>수강의 서비스에는 강좌 클래스 이름이 나오지 않는다. 강좌를 아는 것은 <code>CourseAdapter</code>뿐이다.</figcaption>
</figure>

<p class="code-file"><b>CoursePort.java</b> <span>enrollment/application/port. 수강이 강좌에게 바라는 것</span></p>

```java
public interface CoursePort {
    void reserveSeat(Long courseId);
    void releaseSeat(Long courseId);
}
```

결제와 수강은 **이벤트**로 잇는다. 결제가 "결제 완료됨"을 알리면 수강이 듣고 승인한다. 결제는 누가 듣는지 모른다.

### 그럼 하나가 꺼져도 괜찮을까?

폴더만 나눠서는 아니다. 셋이 **한 프로그램**이면 결제 때문에 프로그램이 꺼질 때 강좌 조회도 같이 멈춘다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>한 프로그램에 다 있을 때</small><div class="flow"><span class="node">course <small>같이 꺼짐</small></span><span class="node off">payment <small>여기서 꺼지면</small></span><span class="node">enrollment <small>같이 꺼짐</small></span></div><span class="big bad">셋 다 멈춘다</span></div>
<div class="pane good"><small>따로 실행할 때</small><div class="flow"><span class="node key">course <small>계속 돈다</small></span><span class="node off">payment <small>꺼짐</small></span><span class="node key">enrollment <small>계속 돈다</small></span></div><span class="big ok">결제만 멈춘다</span></div>
</div>
</figure>

이렇게 기능마다 따로 실행하는 구조를 MSA(MicroService Architecture)라고 한다. 컨텍스트를 미리 나눠 두면 이때 편하다. 강좌가 다른 서버로 나가도 `CourseAdapter`의 속만 HTTP 호출로 바꾸면 된다. 서로 직접 부르고 있었다면 그 코드를 모두 찾아 고쳐야 한다.

<div class="note"><b>컨텍스트를 나누면 곧 MSA일까?</b><p>아니다. 바운디드 컨텍스트는 <b>코드의 경계</b>, MSA는 <b>실행하는 단위</b>다. 한 프로그램 안에서도 경계를 나눌 수 있고, 지금 만든 LMS가 그렇다.</p><p>따로 실행해도 서로 기다리는 일이 있으면 영향을 받는다. 강좌가 꺼지면 자리를 못 잡으니 수강 신청도 안 된다.</p></div>

## 이 약속은 누가 지킬까?

폴더를 나눠도 누군가 `domain`에서 JPA를 `import`하면 그만이다. 컴파일도 잘 된다. 그래서 **테스트가 대신 지켜본다.** ArchUnit은 "누가 누구를 아는지"를 검사하는 테스트 라이브러리다. `build.gradle`에 테스트용으로 넣는다.

<p class="code-file"><b>ArchitectureTest.java</b> <span>어기면 테스트가 실패한다</span></p>

```java
@ArchTest
static final ArchRule 도메인은_Spring_과_JPA_를_모른다 = noClasses()
        .that().resideInAPackage("..domain..")
        .should().dependOnClassesThat()
        .resideInAnyPackage("org.springframework..", "jakarta.persistence..");
```

`Course`에 `@Entity`를 붙이면 이 규칙에 걸린다.

## 늘 이렇게 나눠야 할까?

공짜가 아니다. 강좌 하나에 파일이 **11개**다. 값 하나를 더 보여 주려면 `CourseJpaEntity`, `Course`, `CourseView`와 어댑터의 변환 코드까지 고친다.

<div class="choose"><b>언제 나눌까</b><ul>
<li><span>저장하고 보여 주기만 한다</span><b>3계층(Controller, Service, Repository)</b></li>
<li><span>지켜야 할 업무 규칙이 많다</span><b>도메인을 가운데 둔다</b></li>
<li><span>결제사처럼 밖의 시스템이 바뀔 수 있다</span><b>포트와 어댑터</b></li>
<li><span>기능끼리 자꾸 서로를 고치게 만든다</span><b>바운디드 컨텍스트로 나눈다</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>바뀌기 쉬운 기술이 <b>잘 안 바뀌는 규칙을 바라보게</b> 한다.</p>
<ol>
<li><span>기술을 바꾸면 서비스도 고친다</span><b>인터페이스(포트)에 의존한다</b></li>
<li><span>규칙을 시험하려면 DB가 필요하다</span><b><code>Course</code>를 순수 Java로 만든다</b></li>
<li><span>기능끼리 얽힌다</span><b>컨텍스트를 나누고 포트나 이벤트로 잇는다</b></li>
<li><span>누군가 약속을 어긴다</span><b>ArchUnit 테스트가 막는다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>CourseRepository</code> 인터페이스를 infrastructure에 두면?</span></summary><p>안쪽 코드가 바깥 패키지를 import하게 된다. 화살표가 다시 바깥을 향해 뒤집은 의미가 없다.</p></details>
<details><summary><span><code>Course</code>와 <code>CourseJpaEntity</code>를 하나로 합치면 무엇을 잃을까?</span></summary><p>규칙이 JPA에 묶인다. 테이블이 바뀔 때 규칙이 든 클래스도 고쳐야 한다. 대신 파일은 줄어든다.</p></details>
<details><summary><span>한 프로그램 안에서 패키지만 나눴다. 결제에서 프로그램이 죽으면 강좌 조회는?</span></summary><p>같이 멈춘다. 따로 살아남으려면 따로 실행해야 한다.</p></details>
</div>

이 글에서는 이미 나뉜 폴더를 읽었다. 남은 질문은 "내 프로젝트에서는 **어디를 경계로** 나누지?"다. 그 답을 찾는 방법이 이벤트 스토밍이다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>이벤트 스토밍</b>: "결제 완료됨"처럼 일어난 일을 붙임쪽지로 늘어놓고 경계를 찾는다. 바운디드 컨텍스트를 어디서 나눌지 정할 때 쓴다.</li>
<li><b>애그리거트(Aggregate)</b>: 함께 지켜야 하는 데이터의 묶음이다. <code>Course</code>가 정원과 신청 인원을 같이 갖는 이유다.</li>
<li><b>CQRS</b>: 바꾸는 일과 보는 일을 나누는 방법이다. 서비스를 둘로 나눈 것이 그 첫걸음이다.</li>
<li><b>MSA</b>: 따로 실행하면 서버끼리 통신이 실패하는 경우까지 다뤄야 한다. 얻는 것과 잃는 것을 함께 봐야 한다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html">The Clean Architecture</a></li>
<li><a href="https://alistair.cockburn.us/hexagonal-architecture/">Hexagonal Architecture</a></li>
<li><a href="https://martinfowler.com/bliki/BoundedContext.html">Bounded Context</a></li>
<li><a href="https://www.archunit.org/userguide/html/000_Index.html">ArchUnit 사용 설명서</a></li>
</ul>
</section>
