---
layout: post
title: "ViewResolver부터 예외 처리, 인터셉터까지 — 요청이 화면이 되는 길"
date: 2026-10-29 20:00:00 +0900
categories: [개념]
area: spring
tags: [Spring, SpringMVC, Thymeleaf]
snippet: |
  @GetMapping("/string")
  public String stringView(Model model) {
      return "result";
  }

  return "redirect:/";
  mv.setViewName("result");
  @ExceptionHandler(Exception.class)
look: new
---

컨트롤러는 `"result"`라는 글자만 돌려줬는데 화면이 나온다. 에러가 나면 영어로 된 흰 화면이 나온다. 이 사이에서 누가 무슨 일을 하는 걸까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>화면 찾기, 에러 처리, 시간 재기는 <b>모든 컨트롤러에 똑같이</b> 필요하다. 컨트롤러마다 쓰면 반복이 된다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>에러는 <code>@ControllerAdvice</code> 클래스에 모으고, 앞뒤 작업은 인터셉터를 만들어 <code>WebConfig</code>에 <b>등록</b>한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>필터는 <b>Spring에 들어오기 전</b>, 인터셉터는 <b>컨트롤러 바로 앞뒤</b>에서 일한다.</dd></div>
</dl>

## 이름만 돌려줬는데 화면은 누가 찾을까?

**ViewResolver**가 찾는다. 컨트롤러가 돌려준 이름의 앞뒤를 채워서 파일을 찾는다.

<figure class="fig">
<div class="flow"><span class="node">컨트롤러 <small>return "result"</small></span><i class="ar">→</i><span class="node key">ViewResolver <small>앞에 templates/ 뒤에 .html</small></span><i class="ar">→</i><span class="node">templates/result.html</span><i class="ar">→</i><span class="node">브라우저</span></div>
</figure>

파일을 찾은 뒤에는 `Model`에 담긴 값을 채워서 보낸다. 내 코드에는 ViewResolver가 한 줄도 나오지 않는다. Spring이 이미 만들어 두었기 때문이다.

<div class="note stuck"><b>main.html을 만들었는데 404가 났다</b><p><code>localhost:8080</code>으로 들어가면 <code>main.html</code>이 나올 줄 알았다. 자동으로 첫 화면이 되는 것은 <b>이름이 <code>index</code>인 파일</b>뿐이다.</p><p>다른 이름은 컨트롤러에서 주소를 이어 줘야 한다. <code>@RequestMapping({"/", "/main"})</code>이라고 적으면 두 주소를 한 메서드가 받는다.</p></div>

| 폴더 | 비유 | 언제 쓰나 |
|---|---|---|
| `static` | 인쇄된 전단지 | 누가 봐도 똑같은 파일 |
| `templates` | 빈칸이 있는 양식 | 서버가 값을 채워서 보낼 화면 |

### 화면을 정하는 방법 세 가지

<p class="code-file"><b>ResolverController.java</b> <span>화면을 고르는 여러 방법</span></p>

```java
@GetMapping("/string")
public String stringView(Model model) {
    model.addAttribute("forwardMessage", "문자열로 View 반환");
    return "result";                      // 이름만 돌려준다
}

@GetMapping("/modelAndView")
public ModelAndView modelAndView(ModelAndView mv) {
    mv.addObject("forwardMessage", "값과 화면을 함께");
    mv.setViewName("result");             // 값과 이름을 한 객체에 담는다
    return mv;
}
```

나머지 하나는 `void`다. 돌려주는 이름이 없으니 요청 주소가 화면 이름이 된다. 세 가지는 **적는 방법만 다르고** 결과는 같다.

## redirect하면 값이 사라지는데 어떻게 넘길까?

`"redirect:/"`를 돌려주면 브라우저가 그 주소로 **새로 요청**한다. 회원가입처럼 DB를 바꾼 뒤에 쓰면 새로고침해도 가입이 두 번 되지 않는다. ([forward와 redirect]({{ site.baseurl }}{% post_url 2026-10-22-servlet-response-forward-redirect %}))

문제는 `Model`이 **요청 한 번 동안만** 산다는 것이다. "가입이 끝났습니다"를 담아도 다음 요청에는 없다.

<p class="code-file"><b>ResolverController.java</b> <span>redirect하면서 값 한 번 넘기기</span></p>

```java
@GetMapping("/string-redirect-attr")
public String redirect(RedirectAttributes rttr) {
    rttr.addFlashAttribute("flashMessage", "가입이 끝났습니다");
    return "redirect:/";
}
```

| 담는 곳 | 언제까지 남나 | 이럴 때 |
|---|---|---|
| `Model` | 이번 요청 한 번 | 바로 화면을 보여 줄 때 |
| `addFlashAttribute` | redirect한 다음 요청 **한 번** | 끝난 뒤 알림 문구 |
| 세션 | 접속해 있는 동안 | 로그인한 사람 |

## 에러 화면은 어떻게 바꿀까?

처리하지 않은 에러가 나면 사용자는 "Whitelabel Error Page"라는 영어 화면을 본다. 무슨 일인지 알 수 없고, 돌아갈 방법도 없다.

`@ExceptionHandler`를 붙인 메서드는 **그 에러가 났을 때 대신 실행**된다.

<p class="code-file"><b>ExceptionTestController.java</b> <span>이 컨트롤러에서 난 에러 처리</span></p>

```java
@ExceptionHandler(NullPointerException.class)
public String nullHandler(Model model, NullPointerException e) {
    model.addAttribute("key", e.getMessage());
    return "error/nullPointer";        // templates/error/nullPointer.html
}
```

<div class="note stuck"><b>다른 컨트롤러에서는 왜 안 될까?</b><p>똑같은 에러를 <code>GlobalTestController</code>에서 냈더니 다시 영어 화면이 나왔다. <code>@ExceptionHandler</code>는 <b>자기 클래스 안에서 난 에러만</b> 받는다.</p></div>

컨트롤러가 10개면 같은 메서드를 10번 넣어야 한다. 그래서 한 클래스에 모으고 `@ControllerAdvice`를 붙인다. 그러면 **모든 컨트롤러**에 적용된다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>@ExceptionHandler만</small><div class="flow"><span class="node">컨트롤러 A <small>처리 메서드 있음</small></span></div><div class="flow"><span class="node off">컨트롤러 B <small>영어 에러 화면</small></span></div><span class="big bad">클래스마다 넣어야 한다</span></div>
<div class="pane good"><small>@ControllerAdvice에 모으면</small><div class="flow down"><span class="node">컨트롤러 A</span><span class="node">컨트롤러 B</span><i class="ar">↓</i><span class="node key">GlobalExceptionHandler <small>모두 여기서 처리</small></span></div><span class="big ok">한 번만 만든다</span></div>
</div>
<figcaption>둘 다 있으면 같은 클래스 안에 있는 것이 먼저다. 반마다 담임 선생님이 있고, 학교에 보건실이 하나 있는 것과 같다.</figcaption>
</figure>

<p class="code-file"><b>GlobalExceptionHandler.java</b> <span>모든 컨트롤러의 에러를 받는 곳</span></p>

```java
@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(NullPointerException.class)      // 따로 보여 줄 에러
    public String nullHandler(Model model, NullPointerException e) { /* 생략 */ }

    @ExceptionHandler(Exception.class)                 // 나머지 전부
    public String defaultException(Model model, Exception e) {
        model.addAttribute("class", e.getClass());
        return "error/default";
    }
}
```

에러 종류마다 메서드를 만들 수는 없다. 따로 안내할 것만 만들고, 나머지는 부모인 `Exception`으로 받는다. 둘 다 맞으면 **더 구체적인 쪽**이 받는다.

"회원을 찾을 수 없다"처럼 우리 서비스만의 에러는 클래스를 직접 만들고 `throw`로 낸다. 이때 `Exception`이나 `RuntimeException`을 물려받아야 위의 `Exception.class`에도 걸린다. 수업에서는 `Throwable`을 물려받았는데, 그러면 걸리지 않는다.

## 인터셉터는 왜 필요할까?

메서드마다 걸린 시간을 재고 싶다. 메서드 안에 직접 넣으면 시작 시간과 끝 시간을 재는 코드가 모든 메서드에 들어간다. **인터셉터**는 컨트롤러 메서드의 앞뒤에 끼어들어 이 일을 대신한다.

### 필터도 앞뒤에서 일하는데 뭐가 다를까?

<figure class="fig">
<div class="flow"><span class="node">브라우저</span><i class="ar">→</i><span class="node key">필터 <small>Spring 밖</small></span><i class="ar">→</i><span class="node">DispatcherServlet</span><i class="ar">→</i><span class="node key">인터셉터 <small>Spring 안</small></span><i class="ar">→</i><span class="node">컨트롤러</span></div>
<figcaption>필터는 건물 정문, 인터셉터는 사무실 문 앞이다.</figcaption>
</figure>

| | 필터 | 인터셉터 |
|---|---|---|
| 서 있는 곳 | Spring에 들어오기 전 | 컨트롤러 바로 앞뒤 |
| 누가 관리하나 | 톰캣(서블릿) | Spring |
| 어떤 메서드가 실행될지 아나 | 모른다 | **안다** (`handler`로 받는다) |
| 화면에 값을 넣을 수 있나 | 못 넣는다 | `ModelAndView`에 **넣을 수 있다** |

<div class="choose"><b>필터와 인터셉터, 언제 무엇을 쓸까</b><ul>
<li><span>한글 인코딩처럼 모든 요청에 똑같이 할 일</span><b>필터</b></li>
<li><span>컨트롤러 메서드 앞뒤에서 할 일, 화면에 값을 더할 일</span><b>인터셉터</b></li>
<li><span>메서드가 걸린 시간만 재고 싶을 때</span><b>인터셉터</b></li>
</ul></div>

필터로 시간을 재면 `DispatcherServlet`이 일한 시간까지 들어간다. 인터셉터는 컨트롤러 바로 앞뒤라 메서드가 걸린 시간에 더 가깝다.

## 인터셉터는 어떻게 만들까?

<ol class="steps">
<li><b><code>HandlerInterceptor</code>를 구현한다</b><span><code>preHandle</code>은 메서드 <b>전</b>, <code>postHandle</code>은 <b>후</b>, <code>afterCompletion</code>은 화면까지 <b>모두 끝난 뒤</b>에 불린다.</span></li>
<li><b><code>@Component</code>로 Bean을 만든다</b><span>Spring이 관리하는 객체가 된다.</span></li>
<li><b><code>WebConfig</code>에 등록한다</b><span>어느 주소에 끼울지 정한다. <b>이걸 빠뜨리면 아무 일도 안 일어난다.</b></span></li>
</ol>

<p class="code-file"><b>TimerInterceptor.java</b> <span>걸린 시간을 재는 인터셉터</span></p>

```java
@Component
public class TimerInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        request.setAttribute("startTime", System.currentTimeMillis());
        return true;       // false면 컨트롤러로 보내지 않는다
    }

    @Override
    public void postHandle(HttpServletRequest request, HttpServletResponse response,
                           Object handler, ModelAndView modelAndView) {
        long startTime = (long) request.getAttribute("startTime");
        modelAndView.addObject("interval", System.currentTimeMillis() - startTime);
    }
}
```

시작 시간을 변수에 두지 않고 `request`에 담은 이유가 있다. 두 메서드는 서로의 변수를 볼 수 없다. 필드에 두면 여러 사람의 요청이 [같은 필드를 함께 쓰게 된다]({{ site.baseurl }}{% post_url 2026-10-26-spring-ioc-container-di %}). `request`는 요청마다 따로라서 안전하다.

<p class="code-file"><b>WebConfig.java</b> <span>인터셉터를 등록하는 설정 클래스</span></p>

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final TimerInterceptor timerInterceptor;

    public WebConfig(TimerInterceptor timerInterceptor) {
        this.timerInterceptor = timerInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(timerInterceptor)
                .addPathPatterns("/**")                       // 끼울 주소
                .excludePathPatterns("/css/**", "/js/**");    // 뺄 주소
    }
}
```

<div class="note"><b>/*와 /**는 다르다</b><p><code>/*</code>는 <b>한 칸</b>만 맞는다. <code>/stopwatch</code>에는 걸리지만 <code>/admin/stopwatch</code>에는 안 걸린다. 모든 주소에 걸려면 <code>/**</code>를 쓴다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>모든 컨트롤러에 필요한 일은 <b>컨트롤러 밖 한곳</b>에 모은다.</p>
<ol>
<li><span>돌려준 이름으로 화면을 찾아야 한다</span><b>ViewResolver가 앞뒤를 채워 찾는다</b></li>
<li><span>redirect하면 <code>Model</code> 값이 사라진다</span><b><code>addFlashAttribute</code>로 한 번 넘긴다</b></li>
<li><span>에러 처리가 컨트롤러마다 필요하다</span><b><code>@ControllerAdvice</code>에 모은다</b></li>
<li><span>메서드 앞뒤에서 할 일이 반복된다</span><b>인터셉터를 만들고 등록한다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>@ExceptionHandler</code>를 만들었는데 다른 컨트롤러에서는 동작하지 않는다. 왜일까?</span></summary><p>자기 클래스 안에서 난 에러만 받기 때문이다. <code>@ControllerAdvice</code>를 붙인 클래스로 옮기면 모두 적용된다.</p></details>
<details><summary><span>인터셉터 클래스를 만들었는데 아무 일도 안 일어난다면?</span></summary><p><code>WebConfig</code>의 <code>addInterceptors</code>에서 등록했는지 확인한다.</p></details>
<details><summary><span>한글 인코딩은 필터와 인터셉터 중 어디가 어울릴까?</span></summary><p>필터다. 어떤 컨트롤러로 가든 모든 요청에 똑같이 해야 하는 일이기 때문이다.</p></details>
</div>

필터와 인터셉터는 **요청**의 앞뒤에 끼어든다. 서비스 메서드처럼 요청과 상관없는 곳의 앞뒤에 끼어들려면 [AOP]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-advice-pointcut %})를 쓴다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>PRG 패턴(Post-Redirect-Get)</b>: 4절에서 redirect를 쓰면 회원가입 로그가 한 번만 찍혔다. 데이터를 바꾸는 요청 뒤에 redirect를 하는 이 방식에는 이름이 있다. 중복 등록을 막는 이유를 더 정확히 알 수 있다.</li>
<li><b><code>@ResponseBody</code>와 <code>@RestController</code></b>: 이 글은 모두 HTML 화면을 돌려줬다. 2절의 "데이터 기반 응답(HttpMessageConverter)"은 JSON을 돌려줄 때 쓰인다. 화면 없이 데이터만 주고받는 API를 만들려면 필요하다.</li>
<li><b><code>ResponseEntity</code>와 HTTP 상태 코드</b>: 예외가 났을 때 화면 대신 404, 500 같은 상태 코드와 메시지를 직접 정해 보내는 방법이다. API에서 예외 처리를 할 때 쓴다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet.html">Spring Framework Reference — DispatcherServlet</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/viewresolver.html">Spring Framework Reference — View Resolution</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/return-types.html">Spring Framework Reference — Return Values</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/flash-attributes.html">Spring Framework Reference — Flash Attributes</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-exceptionhandler.html">Spring Framework Reference — Exceptions (@ExceptionHandler)</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-advice.html">Spring Framework Reference — Controller Advice</a></li>
</ul>
</section>
