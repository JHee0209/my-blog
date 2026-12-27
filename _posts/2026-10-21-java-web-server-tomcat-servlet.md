---
layout: post
title: "웹 서버, Tomcat, 서블릿은 각각 뭘 할까"
date: 2026-10-21 16:30:00 +0900
categories: [개념]
area: web
tags: [Java, Tomcat, Servlet]
snippet: |
  @WebServlet(value="/request-service")
  String httpMethod = req.getMethod();
  super.service(req, resp);
look: new
---

주소는 똑같은데 철수에게는 "철수님 안녕하세요", 영희에게는 "영희님 안녕하세요"가 보인다. 이 화면은 누가, 언제 만드는 걸까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>만들어 둔 파일만으로는 사람마다 다른 화면을 줄 수 없다. 요청이 올 때마다 화면을 <b>새로 만들</b> 프로그램이 필요하다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>HttpServlet</code>을 물려받은 클래스를 만들고, <code>@WebServlet</code>으로 맡을 주소를 적는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>웹 서버는 <b>파일을 그대로</b> 주고, 서블릿은 <b>결과를 만들고</b>, Tomcat은 서블릿을 <b>실행</b>한다.</dd></div>
</dl>

## 웹 서버, 서블릿, Tomcat은 뭐가 다를까?

<div class="tools">
<div class="tool"><p class="tool-name"><b>웹 서버</b><span class="on">서버 · Nginx, Apache</span></p><dl>
<div><dt>무엇</dt><dd>진열대 직원. 만들어 둔 HTML, 이미지를 <b>그대로</b> 건네준다.</dd></div>
<div><dt>왜</dt><dd>누구에게나 같은 파일이라면 프로그램을 돌릴 필요 없이 바로 주는 편이 빠르다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>회사 소개 페이지, 사진, CSS처럼 <b>바뀌지 않는 것</b>을 줄 때.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>서블릿</b><span>자바 클래스</span></p><dl>
<div><dt>무엇</dt><dd>레시피 한 장. 요청을 받아 결과를 만드는 <b>내가 쓰는 코드</b>다. 혼자서는 실행되지 않는다.</dd></div>
<div><dt>왜</dt><dd>파일만으로는 "철수님 안녕하세요"처럼 사람마다 다른 화면을 줄 수 없다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>로그인, 검색 결과처럼 <b>요청마다 답이 달라질 때</b>.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>Tomcat</b><span class="on">서버 8080</span></p><dl>
<div><dt>무엇</dt><dd>주방. 서블릿을 보관하고, 주문이 오면 <b>실행</b>한다. 그래서 서블릿 컨테이너라고 부른다.</dd></div>
<div><dt>왜</dt><dd>연결을 받고, 요청을 읽고, 스레드를 나눠 주는 일을 직접 만들려면 너무 많다. Tomcat이 대신한다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>서블릿이나 Spring으로 만든 웹을 켤 때. <b>Spring Boot에는 이미 들어 있어</b> 따로 설치하지 않는다.</dd></div>
</dl></div>
</div>

파일처럼 늘 같은 것을 **정적 콘텐츠**, 요청마다 달라지는 것을 **동적 콘텐츠**라고 한다. 서블릿은 동적 콘텐츠를 만든다.

<div class="note"><b>Tomcat은 웹 서버일까, 아닐까?</b><p>둘 다 할 수 있다. Tomcat은 서블릿을 실행하면서, 파일을 건네주는 웹 서버로도 동작한다.</p><p>그래서 이름으로 나누기보다 <b>"파일을 그대로 주는 일"과 "프로그램을 실행하는 일"</b> 로 나누면 덜 헷갈린다. Tomcat 같은 서버를 흔히 WAS라고 부른다.</p></div>

## 요청 하나는 어떤 길을 지나갈까?

<figure class="fig">
<div class="flow"><span class="node">브라우저 <small>주소 입력</small></span><i class="ar">→</i><span class="node">Tomcat <small>요청마다 스레드 하나</small></span><i class="ar">→</i><span class="node key">서블릿 <small>service 실행</small></span><i class="ar">→</i><span class="node">Tomcat <small>응답 전달</small></span><i class="ar">→</i><span class="node">브라우저 <small>화면</small></span></div>
<figcaption>서블릿은 브라우저와 직접 이야기하지 않는다. 받고 보내는 일은 Tomcat이 한다.</figcaption>
</figure>

Tomcat은 주소를 보고 맡을 서블릿을 찾는다. 그 서블릿이 아직 없으면 먼저 만든다. 서블릿의 한살이는 세 단계다.

| 단계 | 언제 불리나 |
|---|---|
| `init` | 처음 만들어질 때 **한 번** |
| `service` | 요청이 올 때**마다** |
| `destroy` | 서블릿을 없앨 때 |

## 서블릿은 어떻게 만들까?

<ol class="steps">
<li><b>클래스에 <code>extends HttpServlet</code>을 쓴다</b><span>웹 요청을 받는 뼈대를 물려받는다. <code>@WebServlet</code>을 쓰려면 꼭 필요하다.</span></li>
<li><b><code>@WebServlet</code>에 주소를 적는다</b><span>이 주소로 오는 요청은 이 서블릿이 맡는다는 표시다.</span></li>
<li><b><code>doGet</code>이나 <code>doPost</code>를 채운다</b><span>필요한 칸만 <code>@Override</code>로 덮어쓴다.</span></li>
</ol>

<p class="code-file"><b>QueryStringServlet.java</b> <span>입력값을 받는 서블릿</span></p>

```java
@WebServlet(value="/querystring")
public class QueryStringServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String name = req.getParameter("name");
        int age = Integer.parseInt(req.getParameter("age"));   // 글자를 숫자로
        System.out.println("name = " + name + ", age = " + age);
    }
}
```

`req`는 손님이 낸 **주문서**(요청), `resp`는 내보낼 **쟁반**(응답)이다.

파일을 두는 곳도 나뉜다. 화면 파일(HTML, CSS)은 `webapp`에, 서블릿은 `java` 아래에 둔다. 주소만 입력하면 `webapp/index.html`이 먼저 열린다.

<div class="note"><b>service도 있고 doGet도 있는데, 뭐가 먼저일까?</b><p>요청이 오면 <b><code>service</code>가 먼저</b> 불리고, 요청 방식을 보고 <code>doGet</code>이나 <code>doPost</code>로 나눠 준다. 이 일은 물려받은 <code>HttpServlet</code>이 해 준다.</p><p>그래서 <code>service</code>를 덮어쓰면 나눠 주는 일이 사라져서 <code>doGet</code>이 불리지 않는다. 덮어쓰더라도 나눠 주게 하려면 안에서 <code>super.service(req, resp)</code>를 부른다.</p></div>

## GET과 POST는 뭐가 다를까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>GET</small><div class="flow down"><span class="node">이름, 나이</span><i class="ar">↓</i><span class="node soft">/querystring?name=홍길동&age=20</span></div><span class="big">값이 <b>주소 뒤</b>에 붙는다</span></div>
<div class="pane"><small>POST</small><div class="flow down"><span class="node">이름, 나이</span><i class="ar">↓</i><span class="node soft">요청 본문에 담는다</span></div><span class="big">주소창에는 <b>안 보인다</b></span></div>
</div>
<figcaption>주소 뒤에 붙은 <code>이름=값</code> 부분을 쿼리 스트링이라고 한다. 어느 쪽이든 서블릿은 똑같이 <code>getParameter</code>로 꺼낸다.</figcaption>
</figure>

| | GET | POST |
|---|---|---|
| 뜻 | 정보를 **달라** | 정보를 **보낸다** |
| 보내는 방법 | 주소 입력, 링크, `method="get"` | `method="post"`인 양식 |
| 주소 길이 제한 | 걸릴 수 있다 | 걸리지 않는다 |

<div class="choose"><b>GET과 POST, 언제 무엇을 쓸까</b><ul>
<li><span>검색, 목록 보기처럼 가져오기만 할 때</span><b>GET</b></li>
<li><span>글 등록, 수정처럼 데이터가 바뀔 때</span><b>POST</b></li>
<li><span>비밀번호처럼 주소창에 보이면 안 될 때</span><b>POST</b></li>
</ul></div>

<div class="note"><b>POST로 보내면 안전할까?</b><p>주소창에 안 보일 뿐 암호화되지는 않는다. 내용을 숨기려면 HTTPS를 써야 한다.</p></div>

## 값을 꺼낼 때 조심할 점은?

<div class="note stuck"><b>나이를 숫자로 입력했는데 글자로 온다</b><p>요청에 실려 온 값은 <b>모두 <code>String</code></b> 이다. 숫자로 쓰려면 <code>Integer.parseInt</code>로 바꿔야 한다.</p><p>나이 칸을 비우고 보내면 <code>parseInt</code>가 <code>NumberFormatException</code>을 낸다. 비어 있을 수 있는 값은 바꾸기 전에 먼저 확인한다.</p></div>

| 상황 | 쓰는 메서드 | 없으면 |
|---|---|---|
| 값이 하나 | `getParameter("name")` | `null` |
| 체크박스처럼 여러 개 | `getParameterValues("hobbies")` | `null` |

`getParameter`로 여러 개짜리를 꺼내면 **첫 번째 값만** 온다.

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>파일은 웹 서버가 주고, <b>사람마다 다른 화면은 서블릿</b>이 만든다.</p>
<ol>
<li><span>서블릿은 혼자 실행되지 못한다</span><b>Tomcat이 불러서 실행한다</b></li>
<li><span>주소마다 할 일이 다르다</span><b><code>@WebServlet</code>으로 맡을 주소를 정한다</b></li>
<li><span>가져오기만 할 때와 바꿀 때가 다르다</span><b>GET과 POST로 나눈다</b></li>
<li><span>보낸 값은 모두 글자로 온다</span><b>숫자는 바꿔서 쓴다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>Tomcat과 서블릿의 관계를 식당에 비유하면?</span></summary><p>서블릿은 레시피, Tomcat은 그 레시피대로 요리하는 주방이다. 레시피만으로는 음식이 나오지 않는다.</p></details>
<details><summary><span><code>service</code>를 덮어썼더니 <code>doGet</code>이 안 불린다. 왜일까?</span></summary><p>요청 방식을 보고 <code>doGet</code>으로 나눠 주던 코드까지 덮어썼기 때문이다. <code>super.service(req, resp)</code>를 불러야 한다.</p></details>
</div>

이 글의 서블릿은 콘솔에만 출력했다. 브라우저에 화면을 돌려주는 방법은 [응답 글]({{ site.baseurl }}{% post_url 2026-10-22-servlet-response-forward-redirect %})에서 이어진다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b><code>HttpServletResponse</code>로 화면에 글자 보내기</b>: 지금 코드는 콘솔에만 출력하고 브라우저에는 아무것도 보내지 않는다. 응답을 쓰는 법을 알아야 "동적으로 화면을 만든다"는 말이 실제로 이해된다.</li>
<li><b>프로세스와 스레드</b>: Tomcat이 요청마다 스레드를 쓴다는 것을 이해하려면 스레드가 무엇인지부터 알아야 한다. 다음 글에서 다룬다.</li>
<li><b>서블릿 생명주기(<code>init</code>, <code>service</code>, <code>destroy</code>)를 직접 덮어쓰기</b>: 이 글에서는 표로만 봤다. 직접 <code>init</code>과 <code>destroy</code>를 덮어써서 콘솔에 찍어 보면 서블릿이 언제 만들어지고 없어지는지 눈으로 확인할 수 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://httpd.apache.org/docs/2.4/getting-started.html">Apache HTTP Server: Getting Started</a></li>
<li><a href="https://tomcat.apache.org/">Apache Tomcat</a></li>
<li><a href="https://tomcat.apache.org/tomcat-10.1-doc/config/http.html">Apache Tomcat 10.1: The HTTP Connector</a></li>
<li><a href="https://tomcat.apache.org/whichversion.html">Apache Tomcat: Which Version Do I Want?</a></li>
<li><a href="https://jakarta.ee/specifications/servlet/6.1/jakarta-servlet-spec-6.1">Jakarta Servlet Specification 6.1</a></li>
<li><a href="https://jakarta.ee/learn/jakartaee-tutorial/9.1/web/servlets/servlets.html">Jakarta Servlet Technology (Jakarta EE Tutorial)</a></li>
</ul>
</section>
