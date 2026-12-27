---
layout: post
title: "로그 코드를 옆에서 끼워 넣는 법, 스프링 AOP"
date: 2026-10-27 20:00:00 +0900
categories: [개념]
area: spring
tags: [Java, Spring, AOP]
snippet: |
  @Component
  @Aspect
  @Order(1)
  public class PerformanceAspect {
    Object result = joinPoint.proceed();
  }
look: new
---

회원가입, 조회, 비밀번호 변경, 탈퇴. 메서드는 네 개인데 "시작했다", "끝났다", "몇 초 걸렸다"를 남기는 코드가 네 군데에 똑같이 들어 있다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>로그나 시간 재기처럼 <b>어디에나 똑같이 들어가는 코드</b>가 진짜 하려는 일을 가린다. 형식을 바꾸려면 모든 메서드를 고쳐야 한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>@Aspect</code> 클래스에 코드를 한 번만 쓰고, <b>언제</b>(<code>@Before</code> 등)와 <b>어디에</b>(<code>execution(...)</code>)를 정한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>필터와 인터셉터는 <b>웹 요청</b>의 앞뒤, AOP는 <b>메서드 하나하나</b>의 앞뒤에 끼어든다.</dd></div>
</dl>

## 똑같은 코드가 왜 문제일까?

회원가입 메서드에서 정말 하고 싶은 일은 가운데 몇 줄뿐이다.

<p class="code-file"><b>MemberService.java</b> <span>AOP를 쓰기 전</span></p>

```java
public void registerMember(MemberDTO member) {
    long startTime = System.currentTimeMillis();                    // 시간 재기
    System.out.println("[로그] 회원 가입 시작");                       // 로그

    memberRepository.put(member.getEmail(), member);                // 진짜 할 일

    System.out.println("[로그] 회원 가입 성공");                       // 로그
    System.out.println(System.currentTimeMillis() - startTime);     // 시간 재기
}
```

조회, 변경, 탈퇴도 가운데만 다르고 위아래는 복사한 코드다. 메서드가 100개인데 로그 앞에 날짜를 넣고 싶어지면 **100군데**를 고쳐야 한다.

**AOP**는 이 위아래 코드를 밖으로 빼서 한 번만 쓰고, 실행할 때 끼워 넣는다. 무대에서 배우는 연기만 하고 조명과 시간은 옆의 스태프가 맡는 것과 같다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>쓰기 전</small><div class="flow"><span class="node">가입 <small>로그 + 시간 + 할 일</small></span></div><div class="flow"><span class="node">조회 <small>로그 + 시간 + 할 일</small></span></div><div class="flow"><span class="node">탈퇴 <small>로그 + 시간 + 할 일</small></span></div><span class="big bad">로그를 바꾸려면 모두 고친다</span></div>
<div class="pane good"><small>쓴 뒤</small><div class="flow down"><span class="node key">로그 담당</span><span class="node key">시간 담당</span><i class="ar">실행할 때 끼어든다 ↓</i><span class="node">가입 <small>할 일만</small></span><span class="node">조회 <small>할 일만</small></span><span class="node">탈퇴 <small>할 일만</small></span></div><span class="big ok">한 곳만 고치면 된다</span></div>
</div>
</figure>

## 코드에 안 썼는데 어떻게 끼어들까?

Spring이 `MemberService` 앞에 **대리인(프록시)** 을 세워 둔다. 우리가 메서드를 부르면 대리인이 먼저 받는다.

<figure class="fig">
<div class="flow"><span class="node">Application <small>registerMember 호출</small></span><i class="ar">→</i><span class="node key">프록시 <small>로그를 먼저 찍는다</small></span><i class="ar">→</i><span class="node">MemberService <small>진짜 할 일</small></span></div>
<figcaption>부르는 쪽은 대리인을 만난 줄도 모른다.</figcaption>
</figure>

<div class="note stuck"><b>new로 만들면 끼어들지 못한다</b><p><code>new MemberService()</code>로 직접 만들면 대리인이 없다. Spring 컨테이너에서 받은 객체여야 AOP가 동작한다. 그래서 <code>MemberService</code>를 <code>@Service</code>로 <a href="{{ site.baseurl }}{% post_url 2026-10-26-spring-ioc-container-di %}">Bean</a>으로 만들고, 컨테이너에서 꺼내 썼다.</p></div>

## AOP는 어떻게 쓸까?

<ol class="steps">
<li><b>라이브러리를 넣고 켠다</b><span><code>aspectjweaver</code>를 추가하고 설정 클래스에 <code>@EnableAspectJAutoProxy</code>를 붙인다.</span></li>
<li><b>끼워 넣을 코드를 모을 클래스를 만든다</b><span><code>@Aspect</code>와 <code>@Component</code>를 <b>둘 다</b> 붙인다.</span></li>
<li><b>언제, 어디에 넣을지 정한다</b><span>언제는 <code>@Before</code> 같은 표시로, 어디에는 괄호 안의 <code>execution(...)</code>으로 적는다.</span></li>
</ol>

<p class="code-file"><b>AppConfig.java</b> <span>AOP를 켜는 설정 클래스</span></p>

```java
@Configuration
@ComponentScan("com.wanted.aop.section02")
@EnableAspectJAutoProxy
public class AppConfig { }
```

<p class="code-file"><b>LoggingAspect.java</b> <span>로그를 맡는 클래스</span></p>

```java
@Component
@Aspect
public class LoggingAspect {

    @Before("execution(* com.wanted.aop.section02.MemberService.*(..))")
    public void logBefore(JoinPoint joinPoint) {
        String methodName = joinPoint.getSignature().getName();   // 지금 실행될 메서드 이름
        Object[] args = joinPoint.getArgs();                      // 그 메서드에 넘어온 값들
        System.out.println("[Before 로그] " + methodName + " 시작");
    }
}
```

`JoinPoint`는 **지금 끼어든 메서드의 정보**다. 로그 메서드 하나가 여러 메서드에 끼어드니, 누구 차례인지 알려 줄 것이 필요하다. 메서드마다 받는 값의 개수와 타입이 달라서 값은 무엇이든 담는 `Object[]`로 받는다.

<div class="note"><b>용어가 한꺼번에 나와서 헷갈렸다</b><p><b>Aspect</b>: 끼워 넣을 코드를 모은 클래스</p><p><b>Advice</b>: <b>언제</b> 끼워 넣을까</p><p><b>Pointcut</b>: <b>어디에</b> 끼워 넣을까</p><p><b>JoinPoint</b>: 지금 끼어든 그 메서드</p></div>

### execution은 이렇게 읽는다

<p class="code-file"><b>어디에 끼울지 적는 법</b></p>

```text
execution( *   com.wanted.aop.section02.MemberService . *   (..) )
          반환     패키지와 클래스                      메서드  매개변수
```

`*`는 "아무거나", `(..)`는 "매개변수가 몇 개든"이다. 그래서 위 식은 **`MemberService`의 모든 메서드**라는 뜻이다.

## 다섯 가지 시점은 뭐가 다를까?

메서드가 **어떻게 끝났느냐**로 갈린다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>정상으로 끝나면</small><div class="flow down"><span class="node">@Before</span><i class="ar">↓</i><span class="node">메서드 실행</span><i class="ar">↓</i><span class="node key">@AfterReturning <small>결과를 볼 수 있다</small></span><i class="ar">↓</i><span class="node">@After</span></div></div>
<div class="pane"><small>예외가 나면</small><div class="flow down"><span class="node">@Before</span><i class="ar">↓</i><span class="node">메서드 실행</span><i class="ar">↓</i><span class="node key">@AfterThrowing <small>예외를 볼 수 있다</small></span><i class="ar">↓</i><span class="node">@After</span></div></div>
</div>
<figcaption><code>@After</code>는 어느 쪽이든 실행된다. 자바의 <code>finally</code>와 같다.</figcaption>
</figure>

| 시점 | 언제 | 이럴 때 |
|---|---|---|
| `@Before` | 시작하기 전 | "시작했다" 로그 |
| `@AfterReturning` | **정상으로** 끝났을 때 | 돌려준 값을 기록 |
| `@AfterThrowing` | **예외가** 났을 때 | 무슨 에러인지 기록 |
| `@After` | 어떻게 끝나든 | 정리, "끝났다" 로그 |
| `@Around` | **앞뒤를 모두** 감싼다 | 시간 재기 |

### 시간은 왜 @Around로 잴까?

시작 시간과 끝 시간을 **한 메서드 안에서** 같이 써야 하기 때문이다. `@Before`와 `@After`는 서로 다른 메서드라 시작 시간을 넘겨줄 수 없다.

<p class="code-file"><b>PerformanceAspect.java</b> <span>시간을 재는 클래스</span></p>

```java
@Around("execution(* com.wanted.aop.section02.MemberService.*(..))")
public Object performance(ProceedingJoinPoint joinPoint) throws Throwable {
    long startTime = System.currentTimeMillis();
    try {
        return joinPoint.proceed();            // 진짜 메서드를 실행하고 결과를 돌려준다
    } finally {
        long endTime = System.currentTimeMillis();
        System.out.println(joinPoint.getSignature().getName() + " : " + (endTime - startTime) + "ms");
    }
}
```

<div class="note stuck"><b>proceed()나 return을 빠뜨리면</b><p><code>@Around</code>는 진짜 메서드를 <b>실행할지 말지까지</b> 정한다. <code>proceed()</code>를 안 부르면 회원가입이 아예 실행되지 않는다. 필터의 <code>chain.doFilter()</code>와 같은 역할이다.</p><p>결과를 <code>return</code>하지 않으면 조회한 회원이 사라지고 <code>null</code>이 돌아간다.</p></div>

힘이 센 만큼 실수하기도 쉽다. 그래서 `@Before`로 되는 일이면 `@Before`를 쓴다.

### 여러 개가 걸리면 누가 먼저일까?

`@Order(1)`처럼 숫자로 정한다. **작을수록 바깥**이다. 양파 껍질처럼 바깥이 먼저 들어가고 가장 늦게 나온다.

<figure class="fig">
<div class="flow"><span class="node key">시간 담당 <small>@Order(1)</small></span><i class="ar">→</i><span class="node">로그 담당</span><i class="ar">→</i><span class="node">메서드 실행</span><i class="ar">→</i><span class="node">로그 담당</span><i class="ar">→</i><span class="node key">시간 담당</span></div>
<figcaption>그래서 시간 담당은 로그를 찍는 시간까지 함께 잰다.</figcaption>
</figure>

## 필터, 인터셉터, AOP는 뭐가 다를까?

셋 다 "반복되는 일을 한곳에 모은다"는 생각은 같다. **끼어드는 자리**가 다르다.

<figure class="fig">
<div class="flow"><span class="node">요청</span><i class="ar">→</i><span class="node key">필터 <small>Spring 앞</small></span><i class="ar">→</i><span class="node key">인터셉터 <small>컨트롤러 앞</small></span><i class="ar">→</i><span class="node">컨트롤러</span><i class="ar">→</i><span class="node key">AOP <small>메서드 앞</small></span><i class="ar">→</i><span class="node">서비스</span></div>
</figure>

| | 필터 | 인터셉터 | AOP |
|---|---|---|---|
| 어디에 거나 | 주소 | 주소 | **클래스와 메서드** |
| 무엇을 다루나 | 요청과 응답 | 요청과 화면 값 | **매개변수와 결과** |
| 웹이 아닌 곳에서도 되나 | 안 된다 | 안 된다 | **된다** |

<div class="choose"><b>셋 중 무엇을 쓸까</b><ul>
<li><span>모든 요청의 글자 인코딩</span><b>필터</b></li>
<li><span>로그인한 사람만 들어오는 주소</span><b>필터나 인터셉터</b></li>
<li><span>서비스 메서드마다 시간 재기, 로그 남기기</span><b>AOP</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>똑같은 코드는 한 번만 쓰고, <b>언제와 어디에</b>만 정해 준다.</p>
<ol>
<li><span>로그와 시간 코드가 메서드마다 반복된다</span><b><code>@Aspect</code> 클래스에 모은다</b></li>
<li><span>어떤 메서드에 넣을지 정해야 한다</span><b><code>execution(...)</code>으로 고른다</b></li>
<li><span>성공과 실패를 다르게 기록하고 싶다</span><b><code>@AfterReturning</code>과 <code>@AfterThrowing</code>으로 나눈다</b></li>
<li><span>앞과 뒤를 함께 다뤄야 한다</span><b><code>@Around</code>로 감싸고 <code>proceed()</code>를 부른다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>@After</code>와 <code>@AfterReturning</code>은 뭐가 다를까?</span></summary><p><code>@After</code>는 예외가 나도 실행된다. <code>@AfterReturning</code>은 정상으로 끝났을 때만 실행되고 돌려준 값을 볼 수 있다.</p></details>
<details><summary><span><code>@Around</code>를 붙였더니 회원가입이 안 된다. 무엇을 확인할까?</span></summary><p><code>proceed()</code>를 불렀는지 본다. 부르지 않으면 진짜 메서드가 실행되지 않는다.</p></details>
<details><summary><span>서비스 메서드의 시간을 재는 데 필터를 쓰면 왜 안 맞을까?</span></summary><p>필터는 요청 전체를 잰다. 어떤 서비스 메서드가 오래 걸렸는지는 알 수 없다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>JDK 동적 프록시와 CGLIB 프록시</b>: 공식 문서에 따르면 스프링 AOP 프록시는 이 두 가지 중 하나다. <code>MemberService</code>처럼 인터페이스가 없는 클래스에 프록시가 어떻게 만들어지는지 알면, AOP가 "옆에서 치고 들어오는" 원리가 보인다.</li>
<li><b>자기 호출(self-invocation) 문제</b>: 프록시 방식이라서, 같은 클래스 안에서 메서드가 자기 메서드를 부르면 어드바이스가 걸리지 않는다. AOP를 쓰다 "왜 로그가 안 찍히지?" 하고 막히는 대표적인 지점이다.</li>
<li><b><code>@Pointcut</code>으로 포인트컷 재사용하기</b>: 이 글에서는 같은 <code>execution(...)</code> 문자열을 다섯 번 반복했다. <code>@Pointcut</code>으로 이름을 붙이고 <code>&amp;&amp;</code>, <code>||</code>, <code>!</code>로 조합하면 포인트컷 자체의 중복도 줄일 수 있다.</li>
<li><b><code>@Transactional</code></b>: 수업 코드에서 의사코드로 남겨 둔 트랜잭션 시작·커밋·롤백을 스프링이 AOP로 대신 해 주는 기능이다. <a href="{{ site.baseurl }}{% post_url 2026-10-12-mysql-select-view-index-transaction %}">MySQL 트랜잭션 글</a>에서 직접 했던 COMMIT과 ROLLBACK이 자바 코드에서 어떻게 자동화되는지 이어진다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-framework/reference/core/aop/introduction-defn.html">Spring Framework Reference — AOP Concepts</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/aop/ataspectj/aspectj-support.html">Spring Framework Reference — Enabling @AspectJ Support</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/aop/ataspectj/at-aspectj.html">Spring Framework Reference — Declaring an Aspect</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/aop/ataspectj/pointcuts.html">Spring Framework Reference — Declaring a Pointcut</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/aop/ataspectj/advice.html">Spring Framework Reference — Declaring Advice</a></li>
<li><a href="https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/Ordered.html">Spring Framework API — Ordered</a></li>
</ul>
</section>
