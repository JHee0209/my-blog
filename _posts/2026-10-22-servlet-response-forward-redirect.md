---
layout: post
title: "서블릿으로 응답하기, 그리고 forward와 redirect는 뭐가 다를까"
date: 2026-10-22 20:00:00 +0900
categories: [개념]
area: web
tags: [Java, Servlet, Tomcat]
snippet: |
  out.print(response);
  resp.sendError(404, "페이지가 없습니다!");
  rd.forward(req, resp);
  resp.sendRedirect("/redirect");
look: new
---

회원가입을 끝낸 화면에서 새로고침을 눌렀더니 가입이 한 번 더 됐다. 화면을 넘기는 방법을 잘못 고르면 생기는 일이다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>서블릿 하나가 처리도 하고 화면도 만들면 일이 너무 많다. 다음 일을 <b>다른 곳에 넘겨야</b> 한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>서버 안에서 넘기면 <code>forward</code>, 브라우저에게 다시 오라고 하면 <code>sendRedirect</code>를 쓴다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>forward는 요청이 <b>한 번</b>이고 값이 이어진다. redirect는 요청이 <b>두 번</b>이고 앞의 값은 사라진다.</dd></div>
</dl>

[앞 글]({{ site.baseurl }}{% post_url 2026-10-21-java-web-server-tomcat-servlet %})의 서블릿은 콘솔에만 글자를 찍었다. 이번에는 브라우저에 화면을 돌려주는 것부터 시작한다.

## 서블릿은 화면을 어떻게 돌려줄까?

### 브라우저가 받는 것은 사실 글자다

브라우저는 화면 그림을 통째로 받지 않는다. **HTML이라는 글자**를 받아서, 그 글자를 읽고 화면을 그린다. `<h1>안녕</h1>`이라는 글자가 오면 큰 글씨로 "안녕"을 그리는 식이다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>index.html을 열 때</small><div class="flow down"><span class="node">웹 서버</span><i class="ar">파일에 적힌 글자를 보낸다 ↓</i><span class="node">브라우저 <small>글자를 읽고 화면을 그린다</small></span></div><span class="big">미리 써 둔 글자</span></div>
<div class="pane good"><small>서블릿 주소를 열 때</small><div class="flow down"><span class="node key">서블릿</span><i class="ar">지금 만든 글자를 보낸다 ↓</i><span class="node">브라우저 <small>글자를 읽고 화면을 그린다</small></span></div><span class="big ok">방금 만든 글자</span></div>
</div>
<figcaption>브라우저가 하는 일은 똑같다. 글자를 <b>미리 써 두었는지, 지금 만드는지</b>만 다르다.</figcaption>
</figure>

그래서 서블릿이 화면을 돌려준다는 말은 **HTML 글자를 만들어서 브라우저로 보낸다**는 뜻이다.

### 왜 getWriter()로 보낼까?

자바에서 글자를 내보낼 때는 `System.out.println`을 썼다. 그런데 이건 **서버 컴퓨터의 콘솔**에 찍힌다. 브라우저를 쓰는 사람에게는 가지 않는다.

`resp.getWriter()`는 **브라우저와 이어진 통로**를 준다. 여기에 `print`를 하면 글자가 브라우저로 간다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>System.out.println("안녕")</small><div class="flow"><span class="node">서블릿</span><i class="ar">→</i><span class="node off">서버 콘솔 <small>개발자만 본다</small></span></div><span class="big bad">브라우저에는 빈 화면</span></div>
<div class="pane good"><small>resp.getWriter().print("안녕")</small><div class="flow"><span class="node">서블릿</span><i class="ar">→</i><span class="node key">브라우저 <small>사용자가 본다</small></span></div><span class="big ok">화면에 "안녕"이 나온다</span></div>
</div>
</figure>

<div class="note"><b>그냥 return으로 돌려주면 안 될까?</b><p><code>doGet</code>은 <code>void</code>라서 돌려줄 수 있는 값이 없다. 대신 Tomcat이 빈 응답 상자(<code>resp</code>)를 하나 준다. 거기에 내용을 채워 두면 Tomcat이 브라우저로 보낸다.</p></div>

### 전체 코드

<p class="code-file"><b>ResponseServlet.java</b> <span>HTML을 만들어 돌려주는 서블릿</span></p>

```java
@WebServlet("/response")
public class ResponseServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {

        resp.setContentType("text/html; charset=UTF-8");   // 1

        PrintWriter out = resp.getWriter();                // 2
        out.print("<h1>Servlet의 응답 결과!</h1>");          // 3

        out.flush();                                       // 4
        out.close();
    }
}
```

| 번호 | 하는 일 | 없으면 |
|---|---|---|
| 1 | "이 글자는 HTML이고, 한글이 들어 있다"고 알려 준다 | 한글이 깨질 수 있다 |
| 2 | 브라우저와 이어진 통로를 꺼낸다 | 보낼 길이 없다 |
| 3 | 만든 HTML 글자를 통로에 넣는다 | 빈 화면이 나온다 |
| 4 | 통로에 남은 글자를 마저 보내고 닫는다 | 수업에서는 직접 마무리했다 |

<div class="note stuck"><b>1번과 2번의 순서를 바꾸면 한글이 깨진다</b><p>통로는 꺼내는 순간 <b>어떤 글자 방식으로 보낼지</b> 정해진다. 그 전에 UTF-8이라고 말해 주지 않으면, 한글을 담지 못하는 ISO-8859-1이 쓰인다. 그래서 <code>setContentType</code>이 항상 먼저다.</p></div>

<div class="note"><b>화면을 늘 이렇게 만들어야 할까?</b><p>HTML이 길어지면 자바 글자 안에 태그를 다 써야 해서 힘들다. 그래서 화면은 <a href="{{ site.baseurl }}{% post_url 2026-10-23-servlet-cookie-session-filter %}">JSP</a>나 Spring의 Thymeleaf에 맡긴다. 이 도구들도 <b>안에서는 똑같이 HTML 글자를 만들어 보낸다.</b> 여기서는 그 원리를 직접 해 본 것이다.</p></div>

`req`와 `resp`는 방향이 반대다. `req`에서는 브라우저가 보낸 값을 **읽고**, `resp`에는 돌려줄 결과를 **채운다**.

## 에러 화면도 내가 만들 수 있을까?

없는 주소로 들어오면 Tomcat이 투박한 기본 화면을 보여 준다. 이걸 내 화면으로 바꿀 수 있다.

<figure class="fig">
<div class="cards n2">
<div class="card"><h4>404</h4><p>요청한 페이지를 <b>찾을 수 없다</b>. 400번대는 요청 쪽 문제다.</p></div>
<div class="card"><h4>500</h4><p><b>서버 안에서</b> 문제가 났다. 500번대는 개발자가 고쳐야 한다.</p></div>
</div>
</figure>

<ol class="steps">
<li><b>에러를 알린다</b><span><code>resp.sendError(404, "페이지가 없습니다!")</code></span></li>
<li><b><code>web.xml</code>에 갈 곳을 적는다</b><span>"404가 나면 <code>/showerrorpage</code>로 보내라"고 등록한다.</span></li>
<li><b>그 주소를 맡을 서블릿을 만든다</b><span>요청에 붙어 온 상태 코드와 메시지를 꺼내 화면을 만든다.</span></li>
</ol>

<p class="code-file"><b>web.xml</b> <span>웹 프로그램 설정 파일</span></p>

```xml
<error-page>
    <error-code>404</error-code>
    <location>/showerrorpage</location>
</error-page>
```

<p class="code-file"><b>ExceptionServlet.java</b> <span>에러 화면을 만드는 서블릿</span></p>

```java
int statusCode = (int) req.getAttribute("jakarta.servlet.error.status_code");
String msg = req.getAttribute("jakarta.servlet.error.message").toString();
```

`getAttribute`는 요청에 붙은 **메모**를 꺼낸다. 에러가 나면 Tomcat이 에러 정보를 메모로 붙여 준다.

그런데 화면은 `/showerrorpage`가 만들었는데 주소창은 `/show500` 그대로였다. Tomcat이 서버 안에서 일을 넘겼기 때문이다. 이것이 **forward**다.

## forward와 redirect는 뭐가 다를까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>forward</small><div class="flow down"><span class="node">브라우저</span><i class="ar">요청 1번 ↓</i><span class="node key">서블릿 A</span><i class="ar">서버 안에서 넘김 ↓</i><span class="node key">서블릿 B</span><i class="ar">↓</i><span class="node">브라우저</span></div><span class="big">전화를 끊지 않고 옆 담당자에게 넘긴다</span></div>
<div class="pane"><small>redirect</small><div class="flow down"><span class="node">브라우저</span><i class="ar">요청 1번 ↓</i><span class="node">서블릿 A</span><i class="ar">302, 저쪽으로 가세요 ↓</i><span class="node">브라우저</span><i class="ar">요청 2번 ↓</i><span class="node key">서블릿 B</span></div><span class="big">3번 창구로 가서 다시 접수한다</span></div>
</div>
</figure>

| | forward | redirect |
|---|---|---|
| 요청 횟수 | 1번 | **2번** |
| 주소창 | 그대로 | **새 주소로 바뀐다** |
| 앞에서 붙인 값(`req`) | **이어진다** | 사라진다 |
| 넘긴 뒤 요청 방식 | 처음 방식 그대로 | GET |
| 새로고침하면 | 처음 요청이 다시 간다 | 결과 화면만 다시 본다 |

### 코드로 비교하면

<p class="code-file"><b>forward와 redirect를 부르는 코드</b></p>

```java
// forward: 메모를 붙여서 서버 안에서 넘긴다
req.setAttribute("userId", id);
RequestDispatcher rd = req.getRequestDispatcher("/print");
rd.forward(req, resp);

// redirect: 새 주소만 알려 준다
resp.sendRedirect("/redirect");
```

forward를 받은 서블릿은 `req.getAttribute("userId")`로 메모를 꺼내 "홍길동님 환영합니다"를 만들 수 있다. redirect를 받은 서블릿은 꺼낼 메모가 없다.

<div class="note stuck"><b>받는 쪽 메서드가 다르다</b><p>forward는 요청을 그대로 넘기니 처음이 POST면 받는 쪽도 <b><code>doPost</code></b> 여야 한다. redirect는 브라우저가 새로 요청하니 <b><code>doGet</code></b> 으로 받는다.</p></div>

<div class="choose"><b>forward와 redirect, 언제 무엇을 쓸까</b><ul>
<li><span>로그인한 아이디처럼 앞에서 만든 값을 화면에 보여 줄 때</span><b>forward</b></li>
<li><span>에러 화면처럼 주소를 바꾸지 않고 보여 줄 때</span><b>forward</b></li>
<li><span>등록, 수정, 삭제처럼 DB를 바꾼 뒤</span><b>redirect</b></li>
</ul></div>

DB를 바꾼 뒤 redirect를 쓰는 이유는 새로고침 때문이다. 새로고침은 **마지막 요청을 다시 보내는 것**이다. forward로 끝냈다면 가입 요청이 다시 가고, redirect로 끝냈다면 결과 화면 요청만 다시 간다.

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>값을 <b>이어서 쓸 거면 forward</b>, 새로고침해도 <b>안전해야 하면 redirect</b>다.</p>
<ol>
<li><span>한 서블릿이 할 일이 많다</span><b>처리와 화면을 나눠서 forward로 넘긴다</b></li>
<li><span>새로고침하면 등록이 또 된다</span><b>DB를 바꾼 뒤에는 redirect한다</b></li>
<li><span>에러 화면이 투박하다</span><b><code>web.xml</code>에 내 화면을 등록한다</b></li>
<li><span>화면을 보내야 한다</span><b><code>getWriter</code>로 브라우저에 HTML 글자를 보낸다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>System.out.println</code>으로 HTML을 찍으면 화면에 나올까?</span></summary><p>안 나온다. 서버 콘솔에만 찍힌다. 브라우저로 보내려면 <code>resp.getWriter()</code>로 꺼낸 통로에 <code>print</code>해야 한다.</p></details>
<details><summary><span>주소창이 바뀌었다면 forward일까, redirect일까?</span></summary><p>redirect다. 브라우저가 새 주소로 다시 요청했기 때문이다.</p></details>
<details><summary><span>게시글을 등록한 뒤 목록을 보여 줄 때는?</span></summary><p>redirect로 목록 주소에 보낸다. 새로고침해도 글이 또 등록되지 않는다.</p></details>
<details><summary><span>redirect한 곳에서 <code>getAttribute</code>로 값을 꺼낼 수 있을까?</span></summary><p>없다. 완전히 새로운 요청이라 앞에서 붙인 메모가 남아 있지 않다.</p></details>
</div>

그럼 redirect를 하면 로그인한 사람이 누구인지도 잊어버릴까? 이 문제는 [쿠키와 세션]({{ site.baseurl }}{% post_url 2026-10-23-servlet-cookie-session-filter %})이 푼다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>쿠키(Cookie)와 세션(Session)</b>: redirect는 앞 요청을 모른다. 로그인한 사람이 누군지 여러 요청에 걸쳐 기억하려면 이 두 개념이 꼭 필요하다. 수업 주석에서도 다음 개념으로 적어 두었다.</li>
<li><b>PRG(Post/Redirect/Get) 패턴</b>: POST로 데이터를 바꾼 뒤 redirect로 결과 화면을 GET하게 만드는 방법이다. 이 글의 회원가입 예시가 이 흐름이다. 실습은 GET으로 했기 때문에, POST로 바꿔 보면 차이를 확실히 느낄 수 있다.</li>
<li><b>HTTP 상태 코드(2xx, 3xx, 4xx, 5xx)</b>: 이 글에서 404, 500, 302를 봤다. 번호대마다 뜻이 정해져 있어서, 알면 에러 메시지를 훨씬 빨리 읽을 수 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://jakarta.ee/specifications/servlet/6.1/jakarta-servlet-spec-6.1.html">Jakarta Servlet Specification 6.1</a>: 9.4 forward, 10.9 에러 처리</li>
<li><a href="https://jakarta.ee/specifications/servlet/6.0/apidocs/jakarta.servlet/jakarta/servlet/http/HttpServletResponse.html">HttpServletResponse (Jakarta Servlet 6.0 API)</a></li>
<li><a href="https://jakarta.ee/specifications/servlet/6.0/apidocs/jakarta.servlet/jakarta/servlet/ServletResponse.html">ServletResponse (Jakarta Servlet 6.0 API)</a></li>
<li><a href="https://jakarta.ee/specifications/servlet/6.0/apidocs/jakarta.servlet/jakarta/servlet/RequestDispatcher.html">RequestDispatcher (Jakarta Servlet 6.0 API)</a></li>
<li><a href="https://jakarta.ee/specifications/servlet/6.0/apidocs/constant-values.html">Constant Field Values (Jakarta Servlet 6.0 API)</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/302">302 Found (MDN)</a></li>
</ul>
</section>
