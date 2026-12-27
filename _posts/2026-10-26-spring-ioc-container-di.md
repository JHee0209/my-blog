---
layout: post
title: "IoC 컨테이너와 의존성 주입, 결제 예제로 이해하기"
date: 2026-10-26 20:00:00 +0900
categories: [개념]
area: spring
tags: [Spring, IoC, DI]
snippet: |
  @Bean("single")
  @Scope("singleton")
  public PaymentService paymentService() {
    return new PaymentService(
        naverPayGateway());
  }
look: new
---

결제사 하나 바꾸는데 왜 코드를 여러 군데 고쳐야 할까? 이 불편을 하나씩 풀다 보면 Spring이 왜 필요한지 알게 된다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>쓰는 객체를 <code>new</code>로 직접 만들면, 부품을 바꿀 때마다 <b>내 코드도 고쳐야</b> 한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>클래스에 <code>@Component</code>나 <code>@Service</code>를 붙여 Spring에 맡기고, 필요한 객체는 <b>생성자</b>로 받는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>필드, setter, 생성자는 객체를 <b>언제 채우느냐</b>가 다르다. 생성자만 비어 있는 순간이 없다.</dd></div>
</dl>

[JDBC 글]({{ site.baseurl }}{% post_url 2026-10-15-java-jdbc-basics %})까지는 필요한 객체를 모두 `new`로 직접 만들었다. 이번에는 그 일을 Spring에게 맡긴다. 앞에서 남은 문제를 다음 단계가 푸는 순서로 이어진다.

## 결제사를 바꾸는데 왜 여러 군데를 고칠까?

네이버페이로 결제하는 코드다.

<p class="code-file"><b>PaymentService.java</b> <span>처음 코드</span></p>

```java
public class PaymentService {
    private NaverPayGateway naverPayGateway;

    public PaymentService() {
        this.naverPayGateway = new NaverPayGateway();   // 직접 만든다
    }

    public boolean processPay(String orderId, int amount) {
        return naverPayGateway.pay(orderId, amount);
    }
}
```

"카카오페이로 바꿔 주세요"라는 요청이 오면 필드, 생성자, 호출하는 줄까지 **세 군데**를 고쳐야 한다. 결제사마다 메서드 이름이나 매개변수가 다르면 고칠 곳이 더 늘어난다.

이런 코드는 **개방-폐쇄 원칙(OCP)** 을 어긴 것이다. 새 기능은 쉽게 붙이고, 원래 있던 코드는 건드리지 않아야 한다는 원칙이다. 콘센트에 새 가전제품을 꽂을 때 벽을 뜯지 않는 것과 같다.

### 먼저 메서드 모양을 맞춘다

**인터페이스**는 "이 기능은 이 모양으로 만들자"는 약속이다.

<p class="code-file"><b>PaymentInterface.java</b> <span>결제 약속과 결제사들</span></p>

```java
public interface PaymentInterface {
    boolean processPay(String orderId, int amount);
}

public class NaverPayGateway implements PaymentInterface { /* 네이버페이 결제 */ }
public class KaKaoPayGateway implements PaymentInterface { /* 카카오페이 결제 */ }
```

이제 어느 결제사든 `processPay`로 부르면 된다. `PaymentService`도 특정 결제사 대신 약속(인터페이스)을 받는다.

<p class="code-file"><b>PaymentService.java</b> <span>인터페이스를 넣은 코드</span></p>

```java
public class PaymentService {
    private final PaymentInterface paymentInterface;

    public PaymentService(PaymentInterface paymentInterface) {
        this.paymentInterface = paymentInterface;       // 밖에서 받는다
    }

    public boolean processPay(String orderId, int amount) {
        return paymentInterface.processPay(orderId, amount);
    }
}
```

<figure class="fig">
<div class="duo">
<div class="pane"><small>처음 코드</small><div class="flow down"><span class="node">PaymentService</span><i class="ar x">직접 new ↓</i><span class="node">네이버페이</span></div><span class="big bad">바꾸려면 세 군데 수정</span></div>
<div class="pane good"><small>인터페이스를 넣은 코드</small><div class="flow down"><span class="node">PaymentService</span><i class="ar">↓</i><span class="node key">PaymentInterface <small>결제는 이 모양으로</small></span><i class="ar">↓</i><span class="flow"><span class="node">네이버페이</span><span class="node">카카오페이</span></span></div><span class="big ok">PaymentService는 그대로</span></div>
</div>
</figure>

`PaymentService` 안에서 `new`가 사라졌다. 그럼 결제사 객체는 **누가 만들어서 넣어 줄까?**


## 객체는 누가 만들어 줄까? — IoC 컨테이너와 Bean

식당에서 요리사는 시장에 직접 가지 않는다. 재료 담당 직원이 가져다주면 요리만 한다. Spring이 이 직원 역할을 한다.

<figure class="fig">
<div class="flow">
<span class="node soft">AppConfig <small>무엇을 만들지 적은 주문서</small></span><i class="ar">→</i>
<div class="tray"><small>IoC 컨테이너</small><div class="flow"><span class="node key">PaymentService</span><span class="node key">네이버페이</span><span class="node key">카카오페이</span></div></div>
<i class="ar">→</i><span class="node soft">Application <small>꺼내 쓰기만 한다</small></span>
</div>
<figcaption>상자 안에 담긴 객체 하나하나를 <b>Bean</b>이라고 부른다.</figcaption>
</figure>

이렇게 객체를 만들고 연결하는 일을 내 코드 대신 Spring이 맡는 것을 **IoC(제어의 역전)** 라고 한다. 객체를 담아 두는 상자가 **IoC 컨테이너**다.

직접 `new`를 하면 두 클래스가 단단히 묶인다. 이렇게 묶인 정도를 **결합도**라고 한다. Spring에게 맡기면 결합도가 낮아져서 한쪽을 바꿔도 다른 쪽을 고치지 않는다.

다만 Spring은 직원처럼 눈치껏 고르지 못한다. 무엇을 만들지 **설정 클래스**로 알려 줘야 한다.

<p class="code-file"><b>AppConfig.java</b> <span>Bean을 등록하는 설정 클래스</span></p>

```java
@Configuration                  // Bean 설정을 모아 둔 클래스
public class AppConfig {

    @Bean                       // 돌려주는 객체를 Bean으로 등록
    public NaverPayGateway naverPayGateway() {
        return new NaverPayGateway();
    }

    @Bean
    public KaKaoPayGateway kaKaoPayGateway() {
        return new KaKaoPayGateway();
    }

    @Bean
    public PaymentService paymentService() {
        return new PaymentService(naverPayGateway());   // 결제사는 여기만 바꾼다
    }
}
```

쓰는 쪽은 컨테이너를 만들고 Bean을 꺼낸다.

<p class="code-file"><b>Application.java</b> <span>Bean을 꺼내 쓰는 곳</span></p>

```java
ApplicationContext context = new AnnotationConfigApplicationContext(AppConfig.class);

PaymentService paymentService = context.getBean("paymentService", PaymentService.class);
paymentService.processPay("order-001", 3);
```

`@Bean`으로 등록한 Bean의 이름은 **메서드 이름**이다. 그래서 `"paymentService"`로 꺼낸다.

카카오페이로 바꾸려면 `AppConfig`의 한 줄만 고치면 된다. 1번에서 막힌 문제가 풀렸다.

<div class="note"><b>컨테이너를 부르는 이름이 여러 개다</b><p><code>BeanFactory</code>는 Bean을 관리하는 기본 기능이고, <code>ApplicationContext</code>는 여기에 기능을 더한 것이다. 보통 IoC 컨테이너라고 하면 <code>ApplicationContext</code>를 말한다.</p><p>쓰려면 <code>build.gradle</code>에 <code>spring-context</code>를 추가해야 한다.</p></div>


## 두 번 꺼내면 같은 객체일까? — 스코프

**스코프**는 Bean을 몇 개 만들지 정하는 범위다.

| 스코프 | 비유 | 동작 |
|---|---|---|
| `singleton` (기본값) | 정수기 한 대 | 몇 번을 꺼내도 **같은 객체** |
| `prototype` | 종이컵 | 꺼낼 때마다 **새 객체** |

같은 `PaymentService`를 스코프만 다르게 등록해서 확인했다.

<p class="code-file"><b>AppConfig.java</b> <span>같은 클래스를 스코프만 다르게 등록</span></p>

```java
@Bean("single")                 // 괄호에 적으면 그 이름으로 등록
@Scope("singleton")
public PaymentService paymentService() {
    return new PaymentService(naverPayGateway());
}

@Bean("proto")
@Scope("prototype")
public PaymentService paymentService2() {
    return new PaymentService(naverPayGateway());
}
```

실험하려고 `PaymentService`에 주문 번호를 저장하는 `orderId` 필드를 넣었다. 각각 두 번 꺼내서 **첫 번째 것만** 결제했다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>singleton</small><div class="flow"><span class="node">single <small>결제함</small></span><span class="node">single2 <small>결제 안 함</small></span></div><i class="ar">↘ &nbsp; ↙</i><div class="flow"><span class="node key">객체 하나 <small>order-001</small></span></div><span class="big">둘 다 order-001이 보인다</span></div>
<div class="pane"><small>prototype</small><div class="flow"><span class="node">proto <small>결제함</small></span><span class="node">proto2 <small>결제 안 함</small></span></div><i class="ar">↓ &nbsp; &nbsp; &nbsp; &nbsp; ↓</i><div class="flow"><span class="node key">객체 1 <small>order-002</small></span><span class="node off">객체 2 <small>null</small></span></div><span class="big">proto2는 비어 있다</span></div>
</div>
<figcaption>결제하지 않은 <b>single2</b>에서도 주문 번호가 나왔다. 같은 객체라는 증거다.</figcaption>
</figure>

### 그래서 조심할 점

싱글톤은 객체 하나를 돌려 쓰니 메모리를 아낀다. 대신 **모든 요청이 같은 필드를 본다.** 손님 A가 결제하는 중에 손님 B가 결제하면, A의 주문 번호가 B의 것으로 바뀔 수 있다.

- 필드에 둬도 되는 것: `PaymentInterface`처럼 **기능**을 맡은 객체
- 필드에 두면 안 되는 것: 주문 번호처럼 **요청마다 달라지는 값**. 이런 값은 DTO(데이터를 담아 옮기는 객체)에 담아 넘긴다.


## Bean이 100개면 100번 적어야 할까? — 컴포넌트 스캔

`@Bean` 메서드를 100개 적는 대신, 클래스에 이름표를 달아 두면 Spring이 찾아서 등록한다. 이것이 **컴포넌트 스캔**이다.

<p class="code-file"><b>AppConfig.java와 이름표를 붙인 클래스들</b></p>

```java
@Configuration
@ComponentScan(basePackages = "com.wanted.di.section01")   // 여기부터 찾는다
public class AppConfig { }

@Component
public class NaverPayGateway implements PaymentInterface { /* 생략 */ }

@Service
public class PaymentService { /* 생략 */ }
```

- `@Service`, `@Repository`, `@Controller`는 모두 `@Component`의 한 종류다. 맡은 일에 맞는 이름표를 고른다.
- Bean 이름은 **클래스 이름의 첫 글자를 소문자로** 바꾼 것이다. `PaymentService`는 `"paymentService"`가 된다.

<div class="note stuck"><b>같은 타입이 두 개면 멈춘다</b><p>네이버페이와 카카오페이에 모두 <code>@Component</code>를 붙였더니 에러가 났다.</p><p><code>NoUniqueBeanDefinitionException: expected single matching bean but found 2</code></p><p><code>PaymentInterface</code> 하나를 넣어야 하는데 후보가 둘이라 Spring이 고르지 못한 것이다. 수업에서는 카카오페이 클래스를 지워서 후보를 하나로 만들었다. <code>@Component</code>만 떼어도 된다.</p></div>

### 어디까지 찾을까?

`basePackages`를 적지 않으면 `@ComponentScan`이 붙은 클래스의 패키지와 **그 아래**만 찾는다. 실습에서는 `AppConfig`가 `config` 패키지에 있어서, 옆에 있는 `service`와 `gateway`를 찾지 못했다. 그래서 범위를 직접 적었다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>범위를 안 적으면</small><div class="flow"><span class="node key">config <small>AppConfig</small></span><span class="node off">service</span><span class="node off">gateway</span></div><span class="big bad">옆 폴더는 못 찾는다</span></div>
<div class="pane good"><small>basePackages = "…section01"</small><div class="flow"><span class="node key">config</span><span class="node key">service</span><span class="node key">gateway</span></div><span class="big ok">section01 아래를 모두 찾는다</span></div>
</div>
</figure>

빼고 싶은 클래스는 `excludeFilters`로 고른다.

| 방법 | 무엇으로 빼나 |
|---|---|
| `ASSIGNABLE_TYPE` | 클래스 하나를 콕 집어서 |
| `ANNOTATION` | 붙어 있는 어노테이션으로 |
| `REGEX` | 패키지와 클래스 이름의 글자 패턴으로 |


## 필요한 객체는 어디로 받을까? — 의존성 주입

`PaymentService`는 `PaymentInterface`가 있어야 일할 수 있다. 이런 관계를 **의존**이라고 한다. 필요한 객체를 직접 만들지 않고 컨테이너가 넣어 주는 것이 **의존성 주입(DI)** 이다. IoC를 실제로 하는 방법이라고 보면 된다.

받는 자리는 세 군데다. 셋 다 동작은 한다. 다른 점은 **객체가 언제 채워지느냐**다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>필드 · setter: 먼저 만들고 나중에 채운다</small><div class="flow down"><span class="node">PaymentService를 만든다 <small>결제사 칸: 비어 있음</small></span><i class="ar">↓</i><span class="node off">아직 결제사가 없는 순간 <small>이때 쓰면 에러</small></span><i class="ar">↓</i><span class="node">Spring이 채워 준다 <small>결제사 칸: 네이버페이</small></span></div><span class="big bad">채우는 걸 빠뜨리면 빈 채로 남는다</span></div>
<div class="pane"><small>생성자: 받아야만 만들어진다</small><div class="flow down"><span class="node">네이버페이를 건넨다</span><i class="ar">↓</i><span class="node key">PaymentService가 만들어진다 <small>처음부터 들어 있음</small></span></div><span class="big ok">비어 있는 순간이 없다</span></div>
</div>
<figcaption>카드 단말기를 받아야 문을 여는 가게와, 문부터 열고 단말기를 나중에 받는 가게의 차이다. 나중에 받는 가게는 단말기가 오기 전에 손님이 오면 결제를 못 한다.</figcaption>
</figure>

### 1) 필드 주입: 칸에 바로 넣는다

<p class="code-file"><b>PaymentServiceField.java</b> <span>필드 주입</span></p>

```java
@Autowired                      // 알맞은 Bean을 찾아 넣어 줘
private PaymentInterface paymentInterface;
```

가장 짧지만 **Spring이 있을 때만** 채워진다. 테스트하려고 직접 `new PaymentService()`로 만들면 결제사 칸이 비어 있고, 밖에서 넣어 줄 방법도 없다. 이 상태로 결제하면 `NullPointerException`이 난다.

### 2) setter 주입: 메서드로 나중에 넣는다

<p class="code-file"><b>PaymentServiceSetter.java</b> <span>setter 주입</span></p>

```java
private PaymentInterface paymentInterface;

@Autowired
public void setPaymentInterface(PaymentInterface paymentInterface) {
    this.paymentInterface = paymentInterface;
}
```

밖에서 넣을 방법은 생겼다. 대신 두 가지가 걱정이다. 이 메서드를 부르는 걸 **잊으면** 비어 있고, 아무 때나 **또 불러서** 다른 결제사로 바꿀 수 있다.

### 3) 생성자 주입: 만들 때 받는다

<p class="code-file"><b>PaymentServiceConstructor.java</b> <span>생성자 주입</span></p>

```java
private final PaymentInterface paymentInterface;

public PaymentService(PaymentInterface paymentInterface) {
    this.paymentInterface = paymentInterface;
}
```

결제사를 안 주면 `new PaymentService()`에서 바로 **컴파일 에러**가 난다. 실행하기 전에 실수를 알 수 있다.

`final`은 "한 번 넣으면 못 바꾼다"는 표시다. 그런데 `final` 칸은 객체가 **만들어질 때** 채워야 한다. 필드와 setter는 만든 뒤에 채우니 `final`을 붙일 수 없고, 생성자는 붙일 수 있다.

| 이런 일이 생기면 | 필드 | setter | 생성자 |
|---|---|---|---|
| 결제사를 안 넣었다 | 실행하다가 에러 | 실행하다가 에러 | **만들 때 바로 알려 준다** |
| 누가 결제사를 바꾸려 한다 | 막지 못한다 | 막지 못한다 | **`final`이 막아 준다** |

### setter는 그럼 언제 쓸까?

**없어도 일할 수 있는 것**을 받을 때 쓴다. 결제 서비스로 생각해 보자.

<figure class="fig">
<div class="cards n2">
<div class="card"><h4>결제사</h4><p>없으면 결제를 <b>아예 못 한다</b>. 꼭 필요하니 <b>생성자</b>로 받는다.</p></div>
<div class="card"><h4>결제 알림 문자</h4><p>없어도 결제는 된다. 문자만 안 갈 뿐이다. 이런 것은 <b>setter</b>로 받아도 된다.</p></div>
</div>
</figure>

아래는 이해를 돕기 위한 예시 코드다. `required = false`는 "없으면 그냥 넘어가라"는 뜻이다.

<p class="code-file"><b>예시 코드</b> <span>없어도 되는 객체를 setter로 받기</span></p>

```java
@Autowired(required = false)
public void setSmsSender(SmsSender smsSender) {
    this.smsSender = smsSender;
}

// 쓸 때: 있을 때만 보낸다
if (smsSender != null) {
    smsSender.send("결제가 끝났습니다");
}
```

<div class="choose"><b>세 가지 중 무엇을 쓸까</b><ul>
<li><span>없으면 일을 못 하는 객체를 받을 때 (거의 대부분)</span><b>생성자</b></li>
<li><span>없어도 일은 할 수 있는 객체를 받을 때</span><b>setter</b></li>
<li><span>짧게 쓰고 싶을 때</span><b>그래도 필드 대신 생성자</b></li>
</ul></div>

<div class="note"><b>@Autowired가 없는데 왜 들어올까?</b><p>생성자가 하나뿐이면 Spring이 그 생성자를 쓴다. 여러 개면 어느 것을 쓸지 <code>@Autowired</code>로 골라 줘야 한다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>객체를 <b>직접 만들지 않고 받아서 쓰면</b>, 부품이 바뀌어도 내 코드는 그대로다.</p>
<ol>
<li><span>결제사마다 부르는 방법이 다르다</span><b>인터페이스로 모양을 맞춘다</b></li>
<li><span>그래도 어딘가에 <code>new</code>가 남는다</span><b>IoC 컨테이너가 Bean으로 만들어 둔다</b></li>
<li><span>Bean 하나를 모두가 같이 쓴다</span><b>요청마다 달라지는 값은 필드에 두지 않는다</b></li>
<li><span>Bean이 많아져 등록하기 힘들다</span><b><code>@Component</code>를 붙이고 스캔에 맡긴다</b></li>
<li><span>만든 Bean을 받아야 한다</span><b>생성자로 받는다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>결제사를 카카오페이로 바꾸려면 어디를 고칠까?</span></summary><p><code>AppConfig</code>에서 <code>PaymentService</code>에 넣어 주는 한 줄만 고친다. <code>PaymentService</code>는 건드리지 않는다.</p></details>
<details><summary><span>Service에 <code>orderId</code> 필드를 두면 왜 위험할까?</span></summary><p>Bean은 기본이 싱글톤이라 모든 요청이 같은 필드를 본다. 다른 손님의 주문 번호로 바뀔 수 있다.</p></details>
<details><summary><span>생성자 주입을 기본으로 쓰는 이유는?</span></summary><p>결제사를 안 주면 객체가 만들어지지 않아서 실수를 바로 안다. <code>final</code>을 붙일 수 있어 나중에 바뀌지도 않는다.</p></details>
</div>

### 다음은 웹으로

지금까지는 `main`에서 Bean을 직접 꺼냈다. 웹에서는 요청이 오면 서블릿을 지나 `컨트롤러 → 서비스 → DAO` 순서로 Bean이 일한다. 주소와 메서드를 연결하는 방법은 [요청 매핑 글]({{ site.baseurl }}{% post_url 2026-10-28-spring-boot-request-mapping-handler-method %})에서 이어진다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b><code>@Primary</code>와 <code>@Qualifier</code></b>: 같은 타입 Bean을 둘 다 남겨 두고 어느 것을 쓸지 알려 준다. 4번 에러를 클래스를 지우지 않고 풀 수 있다.</li>
<li><b>AOP</b>: 여러 클래스에 반복되는 코드를 한곳에 모은다. <a href="{{ site.baseurl }}{% post_url 2026-10-27-spring-aop-advice-pointcut %}">AOP 글</a>에서 다룬다.</li>
<li><b>PSA</b>: 바탕 기술이 바뀌어도 내 코드를 덜 고치게 해 준다. IoC/DI, AOP와 함께 Spring을 받치는 세 가지로 배웠다.</li>
<li><b>Bean 생명주기</b>: Bean이 언제 만들어지고 없어지는지에 관한 내용이다. 프로토타입 Bean은 Spring이 끝까지 관리하지 않는다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-framework/reference/core/beans/introduction.html">Spring 공식 문서: IoC 컨테이너와 Bean</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html">Spring 공식 문서: Bean 스코프</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html">Spring 공식 문서: 컴포넌트 스캔</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html">Spring 공식 문서: 의존성 주입</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired.html">Spring 공식 문서: @Autowired</a></li>
</ul>
</section>
