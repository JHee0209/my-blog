---
layout: post
title: "Spring Boot로 파일 업로드하기, 그리고 타임리프 프래그먼트"
date: 2026-10-30 20:00:00 +0900
categories: [개념]
area: spring
tags: [Spring, SpringBoot, Thymeleaf]
snippet: |
  @Value("${file.upload-dir}")
  private String uploadDir;

  String savedName =
      UUID.randomUUID().toString() + ext;
  dir.mkdirs();
look: new
---

지금까지 폼으로는 이름이나 아이디 같은 **글자**만 보냈다. 프로필 사진은 어떻게 보내고, 어디에 두고, 어떻게 다시 보여 줄까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>사진은 글자가 아니라서 평소 폼으로는 <b>보낼 수 없다</b>. 받은 뒤에도 이름이 겹치거나 화면에 안 뜨는 문제가 생긴다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>폼에 <code>enctype</code>을 적고, <code>MultipartFile</code>로 받고, <b>새 이름으로</b> 폴더에 저장한 뒤 주소와 폴더를 이어 준다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>th:text</code>는 태그를 <b>글자로</b> 보여 주고 <code>th:utext</code>는 <b>적용한다</b>. <code>th:insert</code>는 태그 <b>안에</b> 넣고 <code>th:replace</code>는 태그를 <b>바꾼다</b>.</dd></div>
</dl>

## 사진 한 장이 화면에 다시 뜨기까지

<figure class="fig">
<div class="flow"><span class="node">1 보내기 <small>form</small></span><i class="ar">→</i><span class="node">2 받기 <small>MultipartFile</small></span><i class="ar">→</i><span class="node">3 저장 <small>uploads 폴더</small></span><i class="ar">→</i><span class="node key">4 주소 잇기 <small>WebConfig</small></span><i class="ar">→</i><span class="node">5 보여 주기 <small>img</small></span></div>
<figcaption>3번까지만 하면 파일은 저장되는데 화면에는 깨진 그림이 뜬다. 4번을 빼먹기 쉽다.</figcaption>
</figure>

## 1. 폼에 무엇을 더 적어야 할까?

<p class="code-file"><b>main.html</b> <span>파일을 보내는 폼</span></p>

```html
<form action="single-file" method="post" enctype="multipart/form-data">
    파일 : <input type="file" name="singleFile"> <br>
    파일 설명 : <input type="text" name="description"><br>
    <input type="submit">
</form>
```

달라진 것은 `enctype="multipart/form-data"`다. **보낼 때 어떻게 포장할지** 정하는 속성이다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>안 적으면</small><div class="flow"><span class="node">singleFile=cat.jpg&description=고양이</span></div><span class="big bad">한 줄짜리 글자로 보낸다. 파일은 <b>이름만</b> 가고 내용은 안 간다</span></div>
<div class="pane good"><small>multipart/form-data</small><div class="flow"><span class="node">파일 칸 <small>사진 내용</small></span><span class="node">글자 칸 <small>고양이</small></span></div><span class="big ok">상자에 칸막이를 넣어 따로 담는다</span></div>
</div>
</figure>

파일은 주소 뒤에 붙일 수 없으니 `method="post"`도 함께 적는다.

## 2. 컨트롤러는 파일을 어떻게 받을까?

글자는 `String`으로, 파일은 **`MultipartFile`** 로 받는다. 이름, 크기, 내용을 꺼낼 수 있는 상자다.

<p class="code-file"><b>FileController.java</b> <span>파일을 받는 컨트롤러</span></p>

```java
@PostMapping("single-file")
public ModelAndView single(@RequestParam MultipartFile singleFile,
                           @RequestParam String description,
                           ModelAndView mv) {
    try {
        String savedName = save(singleFile);                 // 저장하고 새 이름을 받는다
        mv.addObject("message", "파일 업로드 성공");
        mv.addObject("files", "/uploads/" + savedName);      // 화면에서 쓸 주소
    } catch (IOException e) {
        mv.addObject("message", "파일 업로드 실패. " + e.getMessage());
    }
    mv.setViewName("result");
    return mv;
}
```

파일이 여러 개면 입력칸에 `multiple`을 붙이고 `List<MultipartFile>`로 받는다. 나머지는 반복문으로 똑같이 저장하면 된다.

## 3. 왜 원래 이름으로 저장하지 않을까?

두 사람이 모두 `test.jpg`를 올리면 나중 사진이 먼저 것을 **덮어쓴다**. 그래서 거의 겹치지 않는 긴 무작위 이름(UUID)을 만들어 저장한다.

<p class="code-file"><b>FileController.java</b> <span>저장하는 부분</span></p>

```java
@Value("${file.upload-dir}")          // application.yaml에 적은 값을 가져온다
private String uploadDir;

private String save(MultipartFile file) throws IOException {
    String originName = file.getOriginalFilename();                                  // test.PNG
    String ext = originName.substring(originName.lastIndexOf(".")).toLowerCase();    // .png
    String savedName = UUID.randomUUID().toString() + ext;                           // a8f3b29d-….png

    File dir = new File(uploadDir).getAbsoluteFile();
    dir.mkdirs();                                      // 폴더가 없으면 만든다
    file.transferTo(new File(dir, savedName));         // 실제로 저장
    return savedName;
}
```

<p class="code-file"><b>application.yaml</b> <span>크기 제한과 저장 폴더를 적는 설정 파일</span></p>

```yaml
spring:
  servlet:
    multipart:
      max-file-size: 100MB       # 파일 하나 (안 적으면 1MB)
      max-request-size: 200MB    # 한 번에 보내는 전체 (안 적으면 10MB)
file:
  upload-dir: ./uploads          # 내가 이름 지은 설정
```

폴더를 코드에 바로 적지 않은 것은 바꿀 때마다 자바 코드를 고치지 않기 위해서다.

<div class="note"><b>수업 코드에서 두 숫자가 뒤집혀 있었다</b><p>수업에서는 파일 하나를 200MB, 전체를 100MB로 적었다. 파일은 전체 안에 들어가니 전체가 100MB면 200MB 파일은 어차피 못 보낸다. <b>전체를 더 크게</b> 잡아야 해서 위에는 바꿔 적었다.</p></div>

<div class="choose"><b>사진에 관한 정보, 어디에 둘까</b><ul>
<li><span>사진 파일 자체</span><b>서버의 폴더</b></li>
<li><span>원래 이름, 새 이름, 폴더 위치</span><b><code>FileDTO</code>에 담아 DB에</b></li>
</ul></div>

DB에 사진을 통째로 넣으면 DB가 금방 커진다. 그래서 파일은 폴더에 두고 DB에는 **어디 있는지**만 적는다. 원래 이름도 적어 두어야 나중에 `test.jpg`라고 보여 줄 수 있다.

## 4. 저장했는데 왜 화면에 안 뜰까?

`<img src="/uploads/abc.png">`를 만나면 브라우저는 그 주소로 사진을 달라고 **한 번 더 요청**한다. 그런데 Spring은 `/uploads`가 어느 폴더인지 모른다. 기본으로 찾는 곳은 `static` 같은 폴더다.

그래서 주소와 폴더를 이어 준다.

<p class="code-file"><b>WebConfig.java</b> <span>주소와 폴더를 잇는 설정 클래스</span></p>

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")                   // 이 주소로 오면
                .addResourceLocations("file:" + uploadDir + "/");    // 이 폴더에서 찾는다
    }
}
```

`file:`은 프로젝트 안이 아니라 **컴퓨터의 폴더**라는 표시다. 인터셉터를 등록할 때 쓴 [`WebMvcConfigurer`]({{ site.baseurl }}{% post_url 2026-10-29-spring-view-resolver-exception-interceptor %})와 같은 것이다.

<p class="code-file"><b>result.html</b> <span>올린 사진을 보여 주는 화면</span></p>

```html
<h3 th:text="${message}"></h3>
<div th:each="file : ${files}">
    <img th:src="${file}" width="300">
</div>
```

`th:each`는 자바의 `for`문이다. 값이 하나뿐이면 한 번만 돈다. 그래서 한 장이든 여러 장이든 같은 화면을 쓴다.

<div class="note stuck"><b>다섯 장 중 한 장만 실패하면?</b><p>앞의 네 장은 이미 폴더에 저장됐는데 사용자는 "실패"를 본다. 아무도 안 쓰는 파일이 남는다. 그래서 실패하면 저장해 둔 것을 <b>직접 지운다</b>. <a href="{{ site.baseurl }}{% post_url 2026-10-12-mysql-select-view-index-transaction %}">DB의 롤백</a>처럼 "모두 성공 아니면 모두 취소"를 흉내 내는 것이다.</p></div>

폴더에 직접 쌓는 방식은 서버의 저장 공간을 계속 쓴다. 그래서 실제 서비스에서는 파일만 맡아 주는 저장소를 따로 두는 경우가 많다고 배웠다.

## th:text와 th:utext는 뭐가 다를까?

`msg`에 `<b>안녕</b>`이 들어 있을 때다.

<figure class="fig">
<div class="duo">
<div class="pane good"><small>th:text</small><div class="flow"><span class="node"><code>&lt;b&gt;안녕&lt;/b&gt;</code> <small>적힌 그대로 보인다</small></span></div><span class="big ok">태그가 실행되지 않아 안전하다</span></div>
<div class="pane"><small>th:utext</small><div class="flow"><span class="node key">안녕 <small>굵은 글씨로 보인다</small></span></div><span class="big bad">누가 <code>&lt;script&gt;</code>를 적어 넣으면 그것도 실행된다</span></div>
</div>
</figure>

사용자가 적은 글은 `th:text`로 보여 준다. 남이 적은 코드가 다른 사람 브라우저에서 실행되는 공격을 **XSS**라고 부른다. `th:utext`는 내가 직접 만든 HTML처럼 **믿을 수 있는 값**에만 쓴다.

## 모든 화면에 들어가는 메뉴는 어떻게 할까?

페이지가 20개면 메뉴도 20번 복사해야 한다. 한 번만 만들어 두고 불러오는 HTML 조각을 **프래그먼트**라고 부른다.

<p class="code-file"><b>common/footer.html</b> <span>한 번만 만들어 두는 조각</span></p>

```html
<footer class="footer" th:fragment="footer"><h1>footer</h1></footer>
```

<p class="code-file"><b>main.html</b> <span>조각을 불러오는 화면</span></p>

```html
<div th:insert="~{common/footer :: footer}"></div>
<div th:replace="~{common/footer :: footer}"></div>
```

<figure class="fig">
<div class="duo">
<div class="pane"><small>th:insert</small><div class="flow down"><span class="node">div <small>바깥 태그가 남는다</small></span><i class="ar">↓</i><span class="node">footer</span></div><ul class="chk"><li class="y">태그 <b>안에</b> 넣는다</li></ul></div>
<div class="pane good"><small>th:replace</small><div class="flow"><span class="node key">footer <small>div는 사라진다</small></span></div><ul class="chk"><li class="y">태그 <b>자리에</b> 바꿔 넣는다</li></ul></div>
</div>
<figcaption>태그가 겹치는 것이 싫으면 <code>th:replace</code>를 쓴다.</figcaption>
</figure>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>파일은 <b>따로 포장해 보내고, 새 이름으로 저장하고, 주소를 이어</b> 보여 준다.</p>
<ol>
<li><span>폼으로 보냈는데 파일 내용이 안 온다</span><b><code>enctype="multipart/form-data"</code>를 적는다</b></li>
<li><span>같은 이름이 서로 덮어쓴다</span><b>UUID로 새 이름을 만든다</b></li>
<li><span>저장했는데 그림이 깨진다</span><b><code>WebConfig</code>에서 주소와 폴더를 잇는다</b></li>
<li><span>메뉴를 페이지마다 복사한다</span><b>프래그먼트로 한 번만 만든다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>uploads</code> 폴더에 사진이 있는데 화면에는 깨진 그림이 뜬다. 어디를 볼까?</span></summary><p><code>addResourceHandlers</code>에서 <code>/uploads/**</code> 주소를 그 폴더에 이어 줬는지 본다.</p></details>
<details><summary><span>UUID로 이름을 바꿨는데 원래 이름은 왜 또 저장할까?</span></summary><p>나중에 사용자에게 자기가 올린 이름으로 보여 주기 위해서다.</p></details>
<details><summary><span>게시판 글 내용은 <code>th:text</code>와 <code>th:utext</code> 중 무엇으로 보여 줄까?</span></summary><p><code>th:text</code>다. 누가 <code>&lt;script&gt;</code>를 적어도 글자로만 보인다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>인터셉터(Interceptor)와 필터(Filter) 직접 만들어 보기</b>: 2절 표로 차이만 봤다. <code>WebMvcConfigurer</code>의 <code>addInterceptors</code>로 직접 등록해 보면 "디스패처 서블릿 바로 뒤"라는 위치가 실감 난다.</li>
<li><b>Spring AOP의 <code>@Aspect</code>, <code>@Around</code></b>: 이번에는 개념만 배웠다. 실행 시간 측정 같은 공통 코드를 실제로 메서드 앞뒤에 끼워 보면 AOP가 왜 코드를 깔끔하게 하는지 알 수 있다.</li>
<li><b>파일 다운로드와 원본 이름 돌려주기</b>: 원본 파일명을 DB에 저장하는 이유 중 하나가 다운로드였다. 저장 이름(UUID)으로 찾아서 원본 이름으로 내려 주는 과정을 해 보면 세 가지 이름의 역할이 완성된다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet.html">Spring Framework — DispatcherServlet</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/aop.html">Spring Framework — Aspect Oriented Programming with Spring</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/form">MDN — form 요소의 enctype 속성</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/multipart-forms.html">Spring Framework — Multipart (List&lt;MultipartFile&gt;)</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestparam.html">Spring Framework — @RequestParam</a></li>
<li><a href="https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/multipart/MultipartFile.html">Spring Framework Javadoc — MultipartFile</a></li>
</ul>
</section>
