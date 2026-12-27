---
layout: post
title: "Spring Boot 컨트롤러는 요청을 어떻게 받을까 — 요청 매핑과 핸들러 메서드"
date: 2026-10-28 20:00:00 +0900
categories: [개념]
area: spring
tags: [Java, Spring, SpringBoot]
snippet: |
  @RequestMapping("/order/*")
  @GetMapping("/detail/{orderNo}")
  @PathVariable("orderNo") int no

  @RequestParam("modifyPrice") int price
  @ModelAttribute("menu") MenuDTO menu

  return "request/printResult";
look: new
---

메뉴 등록, 수정, 주문, 주문 상세. 기능이 하나 늘 때마다 서블릿 클래스도 하나씩 늘어난다. 클래스 하나에서 여러 주소를 받을 수는 없을까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>서블릿은 주소마다 클래스를 만들고, 값도 하나씩 <b>꺼내서 바꿔야</b> 한다. Spring은 이 반복을 대신해 준다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>@Controller</code> 클래스에 메서드를 만들고, <code>@GetMapping("/주소")</code>를 붙인다. 보낸 값은 <b>매개변수</b>로 받는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>@PathVariable</code>은 <b>주소 안</b>의 값, <code>@RequestParam</code>은 입력값 <b>하나씩</b>, <code>@ModelAttribute</code>는 입력값을 <b>객체 하나로</b> 받는다.</dd></div>
</dl>

## 서블릿으로 할 때보다 뭐가 편해질까?

메뉴 이름과 가격을 받는 코드를 나란히 놓아 보자.

<figure class="fig">
<div class="duo">
<div class="pane"><small>서블릿</small><div class="flow"><span class="node">주소마다 클래스 하나</span></div><div class="flow"><span class="node">getParameter로 꺼낸다</span></div><div class="flow"><span class="node">parseInt로 숫자로 바꾼다</span></div><span class="big bad">입력칸이 10개면 10번 반복</span></div>
<div class="pane good"><small>Spring 컨트롤러</small><div class="flow"><span class="node key">주소마다 메서드 하나</span></div><div class="flow"><span class="node key">매개변수로 받으면 끝</span></div><span class="big ok">꺼내고 바꾸는 일은 Spring이 한다</span></div>
</div>
</figure>

### 요청은 누가 메서드까지 데려다줄까?

<figure class="fig">
<div class="flow"><span class="node">브라우저</span><i class="ar">→</i><span class="node">톰캣 <small>Spring Boot에 들어 있다</small></span><i class="ar">→</i><span class="node key">DispatcherServlet <small>안내 데스크</small></span><i class="ar">→</i><span class="node">컨트롤러 메서드 <small>담당자</small></span><i class="ar">→</i><span class="node">화면</span></div>
<figcaption>모든 요청은 <code>DispatcherServlet</code> 하나가 먼저 받는다. 주소와 GET/POST를 보고 맞는 메서드에 넘긴다.</figcaption>
</figure>

서블릿이 사라진 것이 아니다. Spring이 만든 서블릿 하나가 앞에서 모두 받아 주니, 우리는 메서드만 만들면 된다. 이렇게 주소를 메서드에 잇는 것을 **요청 매핑**, 요청을 받아 일하는 메서드를 **핸들러 메서드**라고 부른다.

## 프로젝트에는 어떤 파일이 있을까?

| 파일 | 하는 일 |
|---|---|
| `build.gradle` | 가져다 쓸 라이브러리 목록 |
| `application.yaml` | 포트 번호 같은 설정 |
| `resources/static` | 그대로 보여 줄 파일. `index.html`이 첫 화면이 된다 |
| `resources/templates` | 값을 채워서 보여 줄 HTML. 컨트롤러를 거쳐야 열린다 |

<p class="code-file"><b>build.gradle</b> <span>가져다 쓸 라이브러리를 적는 파일</span></p>

```groovy
dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-webmvc'     // 웹 요청 받기
    implementation 'org.springframework.boot:spring-boot-starter-thymeleaf'  // 화면에 값 채우기
    compileOnly 'org.projectlombok:lombok'                                   // 반복 코드 만들기
    annotationProcessor 'org.projectlombok:lombok'
}
```

<p class="code-file"><b>application.yaml</b> <span>서버를 켤 때 읽는 설정 파일</span></p>

```yaml
server:
  port: 7777      # 안 적으면 8080
```

톰캣은 따로 설치하지 않는다. `webmvc`를 넣으면 함께 들어온다.

## 주소와 메서드는 어떻게 이을까?

<p class="code-file"><b>MethodController.java</b> <span>요청을 받는 담당 클래스</span></p>

```java
@Controller
public class MethodController {

    @GetMapping("/menu/modify")
    public String getModifyMenu(Model model) {
        model.addAttribute("message", "GET 방식의 메뉴 수정");   // 화면에 보낼 값
        return "mappingResult";                                // 보여 줄 화면 이름
    }

    @PostMapping("/menu/modify")
    public String postModifyMenu(Model model) {
        model.addAttribute("message", "POST 방식의 메뉴 수정");
        return "mappingResult";
    }
}
```

주소가 같아도 GET과 POST를 다른 메서드가 받는다. 보통 GET은 **입력 화면을 보여 달라**, POST는 **입력한 값을 처리해 달라**는 요청으로 나눈다.

| 어노테이션 | 받는 요청 | 서블릿으로 치면 |
|---|---|---|
| `@RequestMapping` | 방식을 적지 않으면 전부 | `service()` |
| `@GetMapping` | GET만 | `doGet()` |
| `@PostMapping` | POST만 | `doPost()` |

`/order/regist`, `/order/modify`처럼 앞부분이 반복되면 클래스 위에 `@RequestMapping("/order")`를 한 번만 적는다. 안의 메서드에는 `/regist`만 쓰면 된다.

<div class="note"><b>return에 적은 글자가 왜 화면이 될까?</b><p>Spring은 돌려준 글자를 <b>화면 파일 이름</b>으로 읽는다. <code>mappingResult</code>라고 하면 앞에 <code>templates/</code>, 뒤에 <code>.html</code>을 붙여 <code>templates/mappingResult.html</code>을 찾는다.</p><p>그래서 보여 줄 문장을 <code>return</code>하면 안 된다. 그런 이름의 파일을 찾다가 에러가 난다. 문장은 <code>Model</code>에 담고, <code>return</code>에는 화면 이름을 적는다.</p></div>

`Model`은 컨트롤러에서 화면으로 값을 옮기는 가방이다. 서블릿에서 `req.setAttribute`로 하던 일과 같다. 화면에서는 이름표로 꺼낸다.

<p class="code-file"><b>mappingResult.html</b> <span>templates 폴더의 화면</span></p>

```html
<h3 th:text="${message}"></h3>
```

반환 타입이 `void`면 **요청 주소가 그대로 화면 이름**이 된다. `/request/regist`로 오면 `templates/request/regist.html`이 나온다.

## 사용자가 보낸 값은 어떻게 받을까?

방법이 여러 가지라 헷갈렸다. 먼저 **값이 어디에 실려 오는지**를 본다.

<figure class="fig">
<div class="cards n3">
<div class="card"><h4>주소 안에 있다</h4><p><code>/order/detail/3</code>의 <code>3</code>. 어떤 주문인지 <b>콕 집을 때</b> 쓴다. <code>@PathVariable</code>로 받는다.</p></div>
<div class="card"><h4>입력칸 몇 개</h4><p>수정할 이름과 가격. <b>값 하나에 매개변수 하나</b>씩 <code>@RequestParam</code>으로 받는다.</p></div>
<div class="card pick"><h4>입력칸이 많다</h4><p>이름, 가격, 카테고리, 판매 상태. <b>객체 하나에 모아</b> <code>@ModelAttribute</code>로 받는다.</p></div>
</div>
</figure>

### 1) 주소 안의 값: @PathVariable

<p class="code-file"><b>ClassController.java</b> <span>주문 상세</span></p>

```java
@GetMapping("/detail/{orderNo}")
public String pathVariable(Model model, @PathVariable("orderNo") int no) {
    model.addAttribute("message", no + "번 주문 상세조회");
    return "mappingResult";
}
```

이게 없으면 주문이 100개일 때 `/detail/1`부터 `/detail/100`까지 메서드를 100개 만들어야 한다. `{orderNo}`처럼 빈칸을 뚫어 두면 메서드 하나로 된다.

### 2) 입력값 하나씩: @RequestParam

<p class="code-file"><b>RequestController.java</b> <span>메뉴 수정</span></p>

```java
@PostMapping("modify")
public String modifyMenu(@RequestParam String modifyName,
                         @RequestParam int modifyPrice) {
    return "request/printResult";
}
```

`getParameter`도 `parseInt`도 없다. Spring이 꺼내서 `int`로 바꾼 뒤 넣어 준다.

<div class="note stuck"><b>이름이 다르면 400 에러가 난다</b><p>매개변수 이름과 입력칸의 <code>name</code>이 같아야 한다. 다르면 Spring이 값을 못 찾아서 "요청이 잘못됐다"는 <b>400 에러</b>를 낸다.</p><p>다른 이름을 쓰고 싶으면 <code>@RequestParam("modifyPrice") int price</code>처럼 괄호에 입력칸 이름을 적는다.</p></div>

### 3) 객체 하나로: @ModelAttribute

입력칸이 열 개면 `@RequestParam`도 열 줄이 된다. 값을 담을 클래스(DTO)를 만들어 한 번에 받는다.

<p class="code-file"><b>MenuDTO.java</b> <span>입력값을 담는 상자</span></p>

```java
@Getter
@Setter
@NoArgsConstructor
@ToString
public class MenuDTO {
    private String name;
    private int price;
    private int categoryCode;
    private String orderableStatus;
}
```

<p class="code-file"><b>RequestController.java</b> <span>메뉴 검색</span></p>

```java
@PostMapping("search")
public String searchMenu(@ModelAttribute("menu") MenuDTO menu) {
    return "request/searchResult";
}
```

Spring이 입력칸 이름과 **같은 이름의 필드**에 값을 넣는다. 이름이 다르면 에러 없이 그 칸만 비어서 온다. `@Getter`, `@Setter` 같은 것은 Lombok이 반복 코드를 대신 만들어 주는 표시다.

<div class="note"><b>화면에서 꺼내는 이름은 어디서 올까?</b><p><code>@ModelAttribute</code>로 받은 객체는 <code>Model</code>에도 자동으로 담긴다. 이름은 매개변수가 아니라 <b>클래스 이름</b>에서 온다. 그냥 쓰면 <code>${menuDTO}</code>, 괄호에 <code>"menu"</code>를 적으면 <code>${menu}</code>로 꺼낸다.</p></div>

<div class="choose"><b>값을 받는 방법, 언제 무엇을 쓸까</b><ul>
<li><span>3번 주문 상세처럼 무엇을 볼지 주소로 고를 때</span><b><code>@PathVariable</code></b></li>
<li><span>값이 서너 개 이하일 때</span><b><code>@RequestParam</code></b></li>
<li><span>등록 양식처럼 값이 많을 때</span><b><code>@ModelAttribute</code> + DTO</b></li>
</ul></div>

<div class="note"><b>HttpServletRequest는 쓰면 안 될까?</b><p>써도 에러는 나지 않는다. 다만 꺼내고 바꾸는 일을 <b>다시 내가</b> 해야 한다. <code>WebRequest</code>도 마찬가지다. 그 일을 맡기려고 Spring을 쓰니 굳이 쓰지 않는다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>주소는 <b>어노테이션으로 잇고</b>, 값은 <b>매개변수로 받는다</b>.</p>
<ol>
<li><span>주소마다 클래스를 만들어야 한다</span><b>메서드에 <code>@GetMapping</code>을 붙인다</b></li>
<li><span>어떤 화면을 보여 줄지 정해야 한다</span><b>화면 이름을 <code>return</code>한다</b></li>
<li><span>화면에 값을 보내야 한다</span><b><code>Model</code>에 담는다</b></li>
<li><span>입력칸이 많아 매개변수가 길어진다</span><b>DTO 하나로 받는다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>return "등록했습니다!"</code>라고 쓰면 무슨 일이 생길까?</span></summary><p><code>templates/등록했습니다!.html</code>을 찾다가 에러가 난다. 문장은 <code>Model</code>에 담고 화면 이름을 돌려준다.</p></details>
<details><summary><span><code>/product/7</code>의 7을 받으려면?</span></summary><p><code>@GetMapping("/product/{id}")</code>로 빈칸을 만들고 <code>@PathVariable</code>로 받는다.</p></details>
<details><summary><span><code>@RequestParam</code>과 <code>@ModelAttribute</code>에서 이름이 틀리면 각각 어떻게 될까?</span></summary><p><code>@RequestParam</code>은 꼭 있어야 하는 값이라 400 에러가 난다. <code>@ModelAttribute</code>는 그 필드만 비어서 온다.</p></details>
</div>

화면 이름만으로 파일을 어떻게 찾는지, 찾기 전에 끼어들 수는 없는지는 [뷰 리졸버와 인터셉터]({{ site.baseurl }}{% post_url 2026-10-29-spring-view-resolver-exception-interceptor %})에서 이어진다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>DispatcherServlet의 동작 순서</b>: 요청을 받은 서블릿이 어떻게 맞는 컨트롤러 메서드를 찾고, 화면 이름을 HTML 파일로 바꾸는지 알면 이번에 배운 어노테이션이 왜 동작하는지 보인다.</li>
<li><b>Thymeleaf 기본 문법(<code>th:text</code>, <code>th:each</code>)</b>: 이번에는 <code>th:text</code>로 값 하나만 보여 줬다. 목록을 반복해서 보여 주려면 다른 문법이 필요하고, 수업 chap6에서 이어진다.</li>
<li><b>IoC 컨테이너와 의존성 주입(DI)</b>: <code>@Component</code>, <code>@Controller</code>가 붙은 클래스를 Spring이 직접 만들어 보관한다고만 짚고 넘어갔다. 컨트롤러가 서비스나 DB 코드를 쓰려면 이 개념이 꼭 필요하다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html">Spring Framework Reference — Mapping Requests</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestparam.html">Spring Framework Reference — @RequestParam</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/modelattrib-method-args.html">Spring Framework Reference — @ModelAttribute</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/arguments.html">Spring Framework Reference — Method Arguments</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/return-types.html">Spring Framework Reference — Return Values</a></li>
<li><a href="https://docs.spring.io/spring-boot/reference/web/servlet.html">Spring Boot Reference — Servlet Web Applications</a></li>
</ul>
</section>
