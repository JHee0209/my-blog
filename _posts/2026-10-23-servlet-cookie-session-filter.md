---
layout: post
title: "쿠키, 세션, 필터 — 서버는 나를 어떻게 기억할까"
date: 2026-10-23 20:00:00 +0900
categories: [개념]
area: web
tags: [Servlet, Cookie, Session]
snippet: |
  cookie.setMaxAge(60 * 60);
  resp.addCookie(cookie);

  req.getSession(true);
  session.setMaxInactiveInterval(30);
  session.invalidate();

  chain.doFilter(request, response);
look: new
---

로그인을 했는데 다음 페이지로 넘어가자 서버가 "누구세요?"라고 묻는다. 웹은 원래 이렇게 만들어져 있다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>서버는 요청이 끝나면 <b>방금 온 사람도 잊는다.</b> 기억할 방법과, 로그인했는지 검사할 곳이 필요하다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>로그인하면 <code>getSession(true)</code>로 세션에 이름을 넣고, 필터에서 <code>getSession(false)</code>로 확인한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>쿠키는 <b>브라우저</b>에, 세션은 <b>서버</b>에 저장한다. 필터는 저장이 아니라 <b>검사</b>를 맡는다.</dd></div>
</dl>

## 서버는 왜 나를 기억하지 못할까?

브라우저와 서버는 HTTP라는 약속으로 이야기한다. HTTP는 요청 하나하나를 **따로** 처리한다. 앞 요청과 다음 요청이 같은 사람인지 서버는 모른다. 이 성질을 **무상태(stateless)** 라고 한다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>기억할 방법이 없으면</small><div class="flow down"><span class="node">로그인 <small>저 홍길동이에요</small></span><i class="ar">↓</i><span class="node">서버 <small>확인했어요</small></span><i class="ar">↓</i><span class="node">내 정보 보기</span><i class="ar">↓</i><span class="node off">서버 <small>누구세요?</small></span></div><span class="big bad">페이지마다 다시 로그인해야 한다</span></div>
<div class="pane good"><small>표시를 들고 다니면</small><div class="flow down"><span class="node">로그인 <small>저 홍길동이에요</small></span><i class="ar">↓</i><span class="node">서버 <small>이 표를 갖고 다니세요</small></span><i class="ar">↓</i><span class="node">내 정보 보기 <small>+ 표</small></span><i class="ar">↓</i><span class="node key">서버 <small>홍길동님이네요</small></span></div><span class="big ok">한 번만 로그인하면 된다</span></div>
</div>
</figure>

이 "표"를 만드는 방법이 **쿠키**와 **세션**이다.

## 쿠키와 세션은 뭐가 다를까?

옷 보관소를 떠올려 보자. 외투를 직접 들고 다닐 수도 있고, 맡기고 번호표만 들고 다닐 수도 있다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>쿠키: 직접 들고 다닌다</small><div class="flow"><span class="node key">브라우저 <small>아이디 = 홍길동</small></span><i class="ar">↔</i><span class="node">서버 <small>저장한 것 없음</small></span></div><span class="big">내용이 브라우저에 있어서 사용자가 보고 <b>고칠 수 있다</b></span></div>
<div class="pane good"><small>세션: 맡기고 번호표만 든다</small><div class="flow"><span class="node">브라우저 <small>번호표 A1</small></span><i class="ar">↔</i><span class="node key">서버 <small>A1 = 홍길동</small></span></div><span class="big">진짜 정보는 서버에 있다</span></div>
</div>
<figcaption>세션의 번호표(세션 ID)도 <code>JSESSIONID</code>라는 쿠키에 담겨 오간다. 그래서 세션은 쿠키 없이 혼자 일하는 것이 아니다.</figcaption>
</figure>

### 그럼 왜 로그인은 세션으로 할까?

로그인한 사람을 쿠키에 `loginUser=홍길동`이라고 적어 두었다고 해 보자. 쿠키는 내 브라우저에 있으니 값을 `관리자`로 고칠 수 있다. 서버는 쿠키에 적힌 대로 믿어서 **나를 관리자로 착각한다.**

세션은 브라우저에 번호표만 준다. 번호를 고쳐도 서버에 그 번호의 보관함이 없으면 아무 일도 생기지 않는다.

<div class="choose"><b>쿠키와 세션, 언제 무엇을 쓸까</b><ul>
<li><span>"오늘 하루 이 창 열지 않기", 아이디 저장처럼 남이 봐도 괜찮은 것</span><b>쿠키</b></li>
<li><span>로그인한 사람, 권한처럼 고치면 큰일 나는 것</span><b>세션</b></li>
</ul></div>

<div class="note"><b>세션은 완전히 안전할까?</b><p>번호표를 훔쳐 가면 내 행세를 할 수 있다. 정보를 통째로 쿠키에 넣는 것보다 낫지만 완벽하지는 않다. 실습에서는 확인하려고 비밀번호도 세션에 넣었는데, 로그인 여부를 기억하는 데는 아이디면 충분하다.</p></div>

## 쿠키와 세션은 어떻게 쓸까?

<p class="code-file"><b>CookieServlet.java</b> <span>쿠키를 만들고 읽는 서블릿</span></p>

```java
// 쿠키: 만들어서 응답에 싣는다
Cookie cookie = new Cookie("userValue", cookieValue);
cookie.setMaxAge(60 * 60);          // 1시간 (초 단위)
resp.addCookie(cookie);

// 쿠키 읽기: 브라우저가 보낸 것을 요청에서 꺼낸다
Cookie[] cookies = req.getCookies();   // 하나도 없으면 null
```

<p class="code-file"><b>SessionServlet.java · ExpireServlet.java</b> <span>로그인, 로그아웃</span></p>

```java
// 로그인할 때: 세션을 만들고 이름을 넣는다
HttpSession session = req.getSession(true);
session.setAttribute("loggedInUser", userId);
session.setMaxInactiveInterval(30);  // 30초 동안 요청이 없으면 끝

// 확인할 때: 있는 세션만 가져온다
HttpSession session = req.getSession(false);   // 없으면 null

// 로그아웃할 때: 보관함을 비운다
session.invalidate();
```

`getSession`의 괄호가 중요하다. `true`는 **없으면 새로 만들고**, `false`는 **없으면 `null`** 을 준다. 확인만 하려는데 `true`를 쓰면 로그인하지 않은 사람에게도 빈 세션이 생긴다.

<div class="note stuck"><b>세션에서 꺼냈더니 NullPointerException이 났다</b><p><code>session.getAttribute("loggedInUser").toString()</code>이라고 썼다. 처음 로그인하는 사람은 아직 값이 없어서 <code>null</code>이 나오고, 없는 것에 <code>.toString()</code>을 부르니 에러가 난 것이다.</p><p><code>(String) session.getAttribute("loggedInUser")</code>로 바꿨다. 형변환은 <code>null</code>이면 <code>null</code>을 그대로 담아 준다. 그다음 <code>null</code>인지 확인하면 된다.</p></div>

<div class="note stuck"><b>방금 넣은 쿠키가 바로 안 읽힌다</b><p>쿠키를 응답에 실은 직후에 <code>req.getCookies()</code>로 읽었더니 없었다. <code>req</code>는 <b>이번에 브라우저가 보낸 것</b>이고, 새 쿠키는 아직 브라우저에 도착하지 않았다. 다음 요청부터 읽힌다.</p></div>

## 필터는 왜 써야 할까?

로그인한 사람만 볼 수 있는 페이지가 있다. 서블릿 안에서 이렇게 검사할 수 있다.

<p class="code-file"><b>필터가 없을 때</b> <span>서블릿마다 넣어야 하는 코드</span></p>

```java
HttpSession session = req.getSession(false);
if (session == null || session.getAttribute("loggedInUser") == null) {
    resp.sendRedirect("/login.jsp");
    return;
}
```

페이지가 하나면 괜찮다. 그런데 `/mypage`, `/order`, `/admin`처럼 20개로 늘어나면 어떻게 될까?

- 이 코드를 **20번 복사**해야 한다.
- 한 곳이라도 **빠뜨리면** 그 페이지는 로그인 없이 열린다.
- 검사 방법을 바꾸려면 **20군데**를 고쳐야 한다.

그래서 검사를 서블릿 **앞의 한 곳**으로 옮긴다. 사무실마다 출입증을 검사하는 대신 건물 입구에서 한 번만 검사하는 것과 같다. 이 입구가 **필터**다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>필터가 없으면</small><div class="flow"><span class="node">마이페이지 <small>검사 + 할 일</small></span></div><div class="flow"><span class="node">주문 <small>검사 + 할 일</small></span></div><div class="flow"><span class="node off">관리자 <small>검사를 빠뜨림!</small></span></div><span class="big bad">페이지마다 검사 코드가 있다</span></div>
<div class="pane good"><small>필터가 있으면</small><div class="flow down"><span class="node key">로그인 필터 <small>검사는 여기서 한 번</small></span><i class="ar">↓</i><span class="node">마이페이지 <small>할 일만</small></span><span class="node">주문 <small>할 일만</small></span><span class="node">관리자 <small>할 일만</small></span></div><span class="big ok">서블릿은 자기 일만 한다</span></div>
</div>
</figure>

## 필터는 어떻게 쓸까?

<ol class="steps">
<li><b><code>Filter</code>를 구현한다</b><span>꼭 채워야 하는 것은 <code>doFilter</code> 하나다.</span></li>
<li><b><code>@WebFilter</code>에 주소를 적는다</b><span><code>"/auth/*"</code>는 <code>/auth</code>로 시작하는 주소, <code>"/*"</code>는 모든 주소다.</span></li>
<li><b>통과시킬지 정한다</b><span>통과면 <code>chain.doFilter()</code>를 부르고, 아니면 다른 곳으로 보낸다.</span></li>
</ol>

<p class="code-file"><b>LoginFilter.java</b> <span>로그인했는지 검사하는 필터</span></p>

```java
@WebFilter("/auth/*")
public class LoginFilter implements Filter {

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest req = (HttpServletRequest) request;     // 세션은 HTTP 전용이라 바꿔 준다
        HttpServletResponse resp = (HttpServletResponse) response;

        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("loggedInUser") == null) {
            resp.sendRedirect("/h_cookie_session/cookie.html");    // 못 들어간다
        } else {
            chain.doFilter(req, resp);                             // 통과
        }
    }
}
```

<div class="note"><b>chain.doFilter()를 빼면 어떻게 될까?</b><p>이 줄은 "다음으로 보내라"는 뜻이다. 빼면 서블릿까지 가지 못해서 <b>흰 화면</b>만 나온다. 로그인하지 않은 사람을 막을 때는 일부러 부르지 않는다.</p></div>

### 필터는 두 번 지나간다

필터는 들어갈 때뿐 아니라 **나올 때도** 지나간다. `chain.doFilter()`의 앞은 들어갈 때, 뒤는 나올 때다. 그래서 앞뒤로 시간을 재면 처리하는 데 걸린 시간을 알 수 있다.

<p class="code-file"><b>Performance.java</b> <span>시간을 재는 필터</span></p>

```java
long startTime = System.currentTimeMillis();
chain.doFilter(request, response);            // 서블릿이 일하고 돌아온다
long endTime = System.currentTimeMillis();
```

### 필터에는 뭐가 있을까?

수업에서 만든 필터 세 개다. 모두 "여러 서블릿에 똑같이 들어갈 일"이다.

| 필터 | 하는 일 | 언제 일하나 |
|---|---|---|
| 로그인 필터 | 로그인 안 한 사람을 돌려보낸다 | 들어갈 때 |
| 성능 측정 필터 | 걸린 시간을 잰다 | 들어갈 때와 나올 때 |
| 인코딩 필터 | 한글이 깨지지 않게 글자 형식을 정한다 | 들어갈 때 |

등록하는 방법은 두 가지다. 클래스 위에 `@WebFilter`를 붙이거나, `web.xml`에 적는다. `web.xml`에 적으면 설정값도 함께 넘겨줄 수 있고, 필터는 `init`에서 그 값을 읽는다.

## 화면은 왜 JSP로 만들까?

서블릿으로 화면을 만들면 HTML을 자바 글자로 한 줄씩 이어 붙여야 한다. **JSP**는 반대로 HTML 안에 값만 끼워 넣는다.

| | 서블릿 | JSP |
|---|---|---|
| 생김새 | 자바 안에 HTML | HTML 안에 자바 |
| 잘하는 일 | 로그인 처리, 계산 | 결과를 화면으로 보여 주기 |

`${savedValue}`라고 쓰면 서블릿이 `setAttribute`로 넣은 값이 그 자리에 나온다. JSP도 실행될 때는 Tomcat이 서블릿으로 바꿔서 실행한다. 그래서 서블릿이 처리하고, 결과를 JSP에 [forward]({{ site.baseurl }}{% post_url 2026-10-22-servlet-response-forward-redirect %})로 넘긴다.

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>서버는 나를 잊는다. <b>세션으로 기억하고, 필터로 검사</b>한다.</p>
<ol>
<li><span>요청이 끝나면 누구인지 잊는다</span><b>쿠키나 세션으로 표시를 남긴다</b></li>
<li><span>쿠키 내용은 사용자가 고칠 수 있다</span><b>로그인 정보는 세션에 둔다</b></li>
<li><span>로그인 검사 코드가 페이지마다 반복된다</span><b>필터 한 곳으로 모은다</b></li>
<li><span>HTML을 자바로 쓰기 힘들다</span><b>화면은 JSP에 맡긴다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>로그인 정보를 쿠키에 그대로 넣으면 왜 위험할까?</span></summary><p>쿠키는 브라우저에 있어서 사용자가 값을 고칠 수 있다. 이름을 관리자로 바꾸면 서버가 속는다.</p></details>
<details><summary><span>로그인했는지 확인할 때 <code>getSession(true)</code>를 쓰면?</span></summary><p>세션이 없을 때 새로 만들어 버린다. 확인만 할 때는 <code>getSession(false)</code>를 쓰고 <code>null</code>인지 본다.</p></details>
<details><summary><span>필터를 쓰지 않아도 로그인 검사는 할 수 있다. 그래도 쓰는 이유는?</span></summary><p>같은 코드를 페이지마다 복사하지 않아도 되고, 빠뜨리는 페이지가 생기지 않기 때문이다.</p></details>
</div>

여러 곳에 반복되는 코드를 한곳에 모으는 생각은 [AOP]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-advice-pointcut %})와 [인터셉터]({{ site.baseurl }}{% post_url 2026-10-29-spring-view-resolver-exception-interceptor %})에서도 다시 나온다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>쿠키 보안 속성(HttpOnly, Secure, SameSite)</b>: 세션 ID 쿠키를 훔치면 남인 척할 수 있다. MDN은 세션 쿠키에 자바스크립트가 읽지 못하게 하는 <code>HttpOnly</code>를 붙이라고 권한다. 세션을 "안정적"으로 쓰려면 이 속성들이 무엇을 막는지 알아야 한다.</li>
<li><b>세션 고정 공격과 세션 ID 다시 발급하기</b>: MDN은 사용자가 로그인할 때마다 세션 ID를 새로 발급하라고 한다. 서블릿에서는 <code>req.changeSessionId()</code>라는 메서드가 있다. 이번 실습의 로그인은 세션을 새로 만들지 않고 그대로 썼기 때문에, 이 차이를 알아 둘 필요가 있다.</li>
<li><b>비밀번호 해시(hash)</b>: 실습에서는 비밀번호를 그대로 세션에 넣고 화면에 찍었다. 실제 로그인은 비밀번호를 그대로 보관하지 않는다. DB에 비밀번호를 어떻게 저장하고 비교하는지 알아야 로그인을 제대로 만들 수 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://jakarta.ee/specifications/servlet/6.0/jakarta-servlet-spec-6.0.pdf">Jakarta Servlet Specification 6.0</a></li>
<li><a href="https://jakarta.ee/specifications/servlet/6.0/apidocs/jakarta.servlet/jakarta/servlet/http/Cookie.html">Cookie (Jakarta Servlet 6.0 API)</a></li>
<li><a href="https://jakarta.ee/specifications/servlet/6.0/apidocs/jakarta.servlet/jakarta/servlet/http/HttpServletRequest.html">HttpServletRequest (Jakarta Servlet 6.0 API)</a></li>
<li><a href="https://jakarta.ee/specifications/servlet/6.0/apidocs/jakarta.servlet/jakarta/servlet/http/HttpServletResponse.html">HttpServletResponse (Jakarta Servlet 6.0 API)</a></li>
<li><a href="https://jakarta.ee/specifications/servlet/6.0/apidocs/jakarta.servlet/jakarta/servlet/http/HttpSession.html">HttpSession (Jakarta Servlet 6.0 API)</a></li>
<li><a href="https://jakarta.ee/specifications/servlet/6.0/apidocs/jakarta.servlet/jakarta/servlet/RequestDispatcher.html">RequestDispatcher (Jakarta Servlet 6.0 API)</a></li>
</ul>
</section>
