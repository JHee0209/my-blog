---
layout: post
title: "서버가 잘 돌고 있는지 어떻게 알까? Actuator와 메트릭"
date: 2026-12-22 20:00:00 +0900
categories: [개념]
area: spring
tags: [Spring, Actuator, Metric]
snippet: |
  registry.counter(
      "enrollment",
      "result", "success"
  ).increment();
look: new
---

기능을 다 만들고 서버를 켰다. 그런데 "지금 잘 돌아가고 있어?"라고 물으면 대답할 수가 없다. 느린지, 에러가 나는지, 메모리가 모자란지 **안을 볼 방법이 없다**.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>만드는 것에서 끝나지 않는다. 서비스를 돌리려면 <b>지금 상태를 숫자로</b> 볼 수 있어야 한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>spring-boot-starter-actuator</code>를 넣고, 보여 줄 것을 <code>application.yaml</code>에 적는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>CPU, 메모리 같은 것은 <b>Actuator가 알아서</b> 세고, "수강 신청이 몇 번 성공했나"는 <b>내가 직접</b> 세야 한다.</dd></div>
</dl>

## 서버의 계기판을 켠다

자동차에 속도계와 연료계가 있듯이, Actuator는 Spring 앱에 **계기판**을 달아 준다.

<div class="tools">
<div class="tool"><p class="tool-name"><b>Actuator</b><span>라이브러리</span></p><dl>
<div><dt>무엇</dt><dd>앱의 상태를 <code>/actuator</code>로 시작하는 주소로 <b>보여 주는</b> 라이브러리. 따로 켜는 서버가 아니다.</dd></div>
<div><dt>왜</dt><dd>로그를 뒤지거나 코드를 고치지 않고도 앱의 상태를 볼 수 있다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>배포한 뒤 제대로 켜졌는지, DB와 연결됐는지 확인할 때.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>Micrometer</b><span>라이브러리</span></p><dl>
<div><dt>무엇</dt><dd>숫자를 실제로 <b>세는</b> 라이브러리. Actuator를 넣으면 함께 들어온다.</dd></div>
<div><dt>왜</dt><dd>숫자를 보는 도구는 여러 가지다. Micrometer로 세어 두면 Prometheus든 다른 도구든 <b>세는 코드는 그대로</b> 쓴다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>"수강 신청 성공 횟수"처럼 우리 서비스만의 숫자를 셀 때.</dd></div>
</dl></div>
</div>

<p class="code-file"><b>build.gradle</b> <span>계기판 라이브러리</span></p>

```groovy
dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-actuator'
}
```

<p class="code-file"><b>application.yaml</b> <span>밖에 무엇을 보여 줄지 정하는 설정 파일</span></p>

```yaml
management:
  endpoints:
    web:
      exposure:
        include: health, metrics
```

| 주소 | 보여 주는 것 |
|---|---|
| `/actuator` | 볼 수 있는 주소 목록 |
| `/actuator/health` | 살아 있나? `{"status":"UP"}` |
| `/actuator/metrics` | 재고 있는 숫자의 이름들 |
| `/actuator/metrics/jvm.memory.used` | 그 숫자의 지금 값 |

이런 숫자를 **메트릭**(지표)이라고 부른다.

<div class="note stuck"><b>/actuator/metrics가 404다</b><p>처음에는 <code>health</code>만 열려 있다. 나머지는 <code>include</code>에 적어야 나온다. 귀찮다고 <code>"*"</code>로 모두 열면 설정값과 내부 정보까지 보인다. <b>필요한 것만</b> 열고, 실제 서비스에서는 밖에서 못 들어오게 막는다.</p></div>

## 알아서 세 주는 것과 내가 세야 하는 것

<figure class="fig">
<div class="duo">
<div class="pane"><small>알아서 센다</small><div class="flow"><span class="node">CPU</span><span class="node">메모리</span><span class="node">요청 수와 걸린 시간</span><span class="node">DB 연결 수</span></div><ul class="chk"><li class="y">어느 서비스나 똑같다</li></ul></div>
<div class="pane good"><small>내가 센다: 커스텀 메트릭</small><div class="flow"><span class="node key">수강 신청 성공</span><span class="node key">정원이 차서 실패</span><span class="node key">결제 실패 이유</span></div><ul class="chk"><li class="y"><b>우리 서비스</b>만 아는 숫자다</li></ul></div>
</div>
</figure>

CPU가 멀쩡해도 수강 신청이 모두 실패하고 있을 수 있다. 그래서 **서비스에서 중요한 일**을 따로 센다.

### 무엇으로 셀까?

아래 세 가지와 코드에 나오는 `MeterRegistry`는 모두 Micrometer 것이다.

<figure class="fig">
<div class="cards n3">
<div class="card"><h4>Counter</h4><p><b>늘기만</b> 한다. 만보기처럼. 신청 몇 번? 실패 몇 번?</p></div>
<div class="card"><h4>Gauge</h4><p><b>오르내린다</b>. 온도계처럼. 지금 접속한 사람은?</p></div>
<div class="card"><h4>Timer</h4><p><b>걸린 시간과 횟수</b>. 스톱워치처럼. 결제에 얼마나 걸리나?</p></div>
</div>
</figure>

<p class="code-file"><b>EnrollmentService.java</b> <span>수강 신청 세기</span></p>

```java
@Service
@RequiredArgsConstructor
public class EnrollmentService {
    private final MeterRegistry registry;          // 숫자를 모아 두는 곳

    public void enroll(Long courseId) {
        try {
            // … 신청 처리 …
            registry.counter("enrollment", "result", "success").increment();
        } catch (CourseFullException e) {
            registry.counter("enrollment", "result", "full").increment();
            throw e;
        }
    }
}
```

`"result", "success"`는 **꼬리표**(태그)다. 이름은 하나로 두고 꼬리표로 나누면, 전체도 보고 성공과 실패를 따로도 볼 수 있다.

<div class="note"><b>꼬리표에 회원 번호를 넣으면 안 된다</b><p>꼬리표 값이 달라질 때마다 새 숫자가 하나씩 생긴다. 회원이 10만 명이면 숫자도 10만 개가 되어 메모리가 찬다. <code>success</code>, <code>full</code>처럼 <b>몇 가지로 정해진 값</b>만 쓴다.</p></div>

## 세는 코드가 서비스를 덮어 버린다면

메서드마다 `increment()`를 넣다 보니 진짜 할 일이 안 보인다. [로그와 시간 재기]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-advice-pointcut %})에서 겪은 문제와 똑같다. 그때처럼 밖으로 뺀다.

<figure class="fig">
<div class="flow"><span class="node">요청</span><i class="ar">→</i><span class="node key">인터셉터 <small>API마다 걸린 시간</small></span><i class="ar">→</i><span class="node">컨트롤러</span><i class="ar">→</i><span class="node key">AOP <small>결제 호출마다</small></span><i class="ar">→</i><span class="node">서비스</span></div>
</figure>

| 파일 | 맡은 일 |
|---|---|
| `ApiMetricsInterceptor` | 모든 API의 횟수와 걸린 시간 |
| `ApiExceptionHandler` | 어떤 에러가 몇 번 났는지 |
| `@ExternalSystem` | "이 메서드는 바깥 시스템을 부른다"는 **내가 만든 표시** |
| `MetricsAspect` | 그 표시가 붙은 메서드만 골라 재는 AOP |

<p class="code-file"><b>MetricsAspect.java</b> <span>표시가 붙은 메서드만 잰다</span></p>

```java
@Aspect
@Component
@RequiredArgsConstructor
public class MetricsAspect {
    private final MeterRegistry registry;

    @Around("@annotation(external)")                     // @ExternalSystem이 붙은 메서드
    public Object measure(ProceedingJoinPoint pjp, ExternalSystem external) throws Throwable {
        Timer.Sample sample = Timer.start(registry);
        String result = "success";
        try {
            return pjp.proceed();
        } catch (Throwable e) {
            result = "fail";
            throw e;
        } finally {
            sample.stop(registry.timer("external.call", "system", external.value(), "result", result));
        }
    }
}
```

서비스에는 `@ExternalSystem("payment")` 한 줄만 남는다. 다른 바깥 시스템이 늘어도 **표시만 붙이면** 된다.

<div class="choose"><b>어디에서 셀까</b><ul>
<li><span>모든 API에 똑같이</span><b>인터셉터</b></li>
<li><span>정해 둔 메서드들에 똑같이</span><b>어노테이션 + AOP</b></li>
<li><span>"정원이 차서 실패"처럼 <b>안의 사정</b>을 알아야 한다</span><b>서비스 안에서 직접</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>만든 뒤에는 <b>지켜볼 수 있어야</b> 한다.</p>
<ol>
<li><span>서버가 살아 있는지 모른다</span><b><code>/actuator/health</code>를 본다</b></li>
<li><span>주소가 404다</span><b><code>exposure.include</code>에 적는다</b></li>
<li><span>서비스가 잘되는지 모른다</span><b>중요한 일을 <code>Counter</code>로 센다</b></li>
<li><span>세는 코드가 흩어진다</span><b>인터셉터와 AOP로 뺀다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>지금 로그인해 있는 사람 수는 무엇으로 셀까?</span></summary><p><code>Gauge</code>다. 늘기도 하고 줄기도 한다.</p></details>
<details><summary><span>서버를 껐다 켜면 <code>Counter</code>는 어떻게 될까?</span></summary><p>0부터 다시 센다. 메모리에만 있기 때문이다.</p></details>
</div>

지금 값은 보이지만 **어제와 비교할 수는 없다**. 숫자를 모아 그래프로 보는 방법은 [Prometheus와 Grafana]({{ site.baseurl }}{% post_url 2026-12-23-prometheus-grafana-dashboard %})에서 이어진다.

<section class="after">
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-boot/reference/actuator/index.html">Spring Boot Actuator</a></li>
<li><a href="https://docs.micrometer.io/micrometer/reference/concepts.html">Micrometer 개념</a></li>
</ul>
</section>
