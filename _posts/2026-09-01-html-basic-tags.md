---
layout: post
title: "HTML 태그, 언제 무엇을 쓸까? 목록부터 링크까지"
date: 2026-09-01 20:00:00 +0900
categories: [개념]
area: css
tags: [HTML, table, link]
snippet: |
  <ul>
      <li><a href="#index1">목차 1</a></li>
  </ul>
  <h4 id="index1">목차 1번 영역</h4>
look: new
---

메모장에 쓴 글을 그대로 브라우저에 띄우면 어떻게 될까? 줄도 안 바뀌고, 어디가 제목이고 어디가 목록인지도 모른다. 브라우저에게 **"이건 목록이야, 이건 표야"** 하고 알려 줘야 한다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>브라우저는 글자만 보고는 무엇인지 모른다. <b>태그</b>로 하나하나 이름표를 붙여 준다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>&lt;li&gt;HTML&lt;/li&gt;</code>처럼 여는 태그와 닫는 태그로 감싼다. 자세한 설정은 여는 태그 안에 <b>속성</b>으로 적는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>HTML은 <b>무엇인지</b>를 적고, 색과 자리 같은 <b>모양</b>은 CSS가 맡는다.</dd></div>
</dl>

<figure class="fig">
<div class="flow"><span class="node">태그 이름 <small>a</small></span><span class="node key">속성 <small>href="menu.html"</small></span><span class="node">내용 <small>메뉴 보기</small></span><span class="node">닫는 태그 <small>/a</small></span></div>
<p style="text-align:center"><code>&lt;a href="menu.html"&gt;메뉴 보기&lt;/a&gt;</code></p>
<figcaption>속성은 <code>이름="값"</code> 모양이다. 태그에게 건네는 쪽지라고 생각하면 쉽다.</figcaption>
</figure>

## 여러 개를 늘어놓으려면?

장바구니에 담을 것은 순서가 바뀌어도 된다. 라면 끓이는 법은 순서가 바뀌면 안 된다. 그래서 목록 태그도 둘이다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>ul: 순서가 없다</small><ul style="width:fit-content;margin:0 auto;text-align:left"><li>HTML</li><li>CSS</li><li>JS</li></ul></div>
<div class="pane"><small>ol: 순서가 있다</small><ol style="width:fit-content;margin:0 auto;padding-left:1.4rem;text-align:left"><li>HTML</li><li>CSS</li><li>JS</li></ol></div>
</div>
<figcaption>한 줄 한 줄은 둘 다 <code>li</code>에 적는다.</figcaption>
</figure>

<p class="code-file"><b>02_목록관련태그.html</b> <span>목록 만들기</span></p>

```html
<ul>
    <li>HTML</li>
    <li>CSS</li>
</ul>

<ol type="A">       <!-- A, B, C로 센다. a, I도 된다 -->
    <li>HTML</li>
    <li>CSS</li>
</ol>
```

<div class="note"><b>번호를 직접 "1. 2. 3."으로 쓰면 안 될까?</b><p>화면에는 비슷하게 보인다. 하지만 중간에 하나를 끼워 넣으면 뒤의 번호를 모두 고쳐야 한다. <code>ol</code>은 번호를 <b>알아서 다시 센다</b>.</p></div>

## 줄과 칸이 있으면?

메뉴 이름, 가격, 판매 상태처럼 **가로세로로 맞춰 읽는** 내용은 표로 만든다.

| 태그 | 하는 일 |
|---|---|
| `table` | 표 전체 |
| `caption` | 표의 제목 |
| `tr` | 가로 **한 줄** |
| `th` | 무슨 칸인지 알려 주는 **제목 칸**. 굵게 나온다 |
| `td` | 내용이 들어가는 칸 |

<p class="code-file"><b>03_표관련태그.html</b> <span>메뉴판</span></p>

```html
<table border="2">
    <tr>
        <th>메뉴 이름</th>
        <th>메뉴 가격</th>
    </tr>
    <tr>
        <td>떡볶이</td>
        <td>7000원</td>
    </tr>
</table>
```

`table` 안에 바로 칸을 넣지 않는다. **줄(`tr`)을 먼저 만들고, 그 줄 안에** 칸을 넣는다.

### 칸을 합치려면?

이력서를 떠올려 보자. 사진 칸은 두 줄을 차지하고, 주소 칸은 옆으로 길다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>colspan: 옆 칸과 합친다</small><div style="display:grid;grid-template-columns:1fr 1fr;gap:5px"><b style="grid-column:span 2;background:#bfe3f2;padding:.45rem 0">colspan="2"</b><b style="background:#f1f0f5;padding:.45rem 0">1</b><b style="background:#f1f0f5;padding:.45rem 0">2</b></div><span class="big">가로로 길어진다</span></div>
<div class="pane"><small>rowspan: 아래 칸과 합친다</small><div style="display:grid;grid-template-columns:1fr 1fr;gap:5px"><b style="grid-row:span 2;display:grid;place-items:center;background:#f6cfd9">rowspan="2"</b><b style="background:#f1f0f5;padding:.45rem 0">1</b><b style="background:#f1f0f5;padding:.45rem 0">2</b></div><span class="big">세로로 길어진다</span></div>
</div>
</figure>

<p class="code-file"><b>예시 코드</b> <span>이력서를 짧게 줄였다</span></p>

```html
<table border="2">
    <caption>회원 이력서</caption>
    <tr>
        <td rowspan="2">사진</td>      <!-- 아래 줄까지 차지한다 -->
        <td>이름</td>
    </tr>
    <tr>
        <td>연락처</td>                <!-- 사진 칸은 다시 적지 않는다 -->
    </tr>
    <tr>
        <td colspan="2">주소</td>      <!-- 옆 칸까지 차지한다 -->
    </tr>
</table>
```

합친 만큼 다른 칸은 **적지 않는다**. 사진이 둘째 줄까지 내려왔으니 둘째 줄에는 연락처만 적는다. 그대로 두 칸을 적으면 표가 옆으로 삐져나온다.

<div class="note stuck"><b>colspan과 rowspan을 반대로 적어 두었다</b><p>수업 때 주석에 <code>colspan</code>을 "세로 합치기", <code>rowspan</code>을 "가로 합치기"라고 적었다. 거꾸로다.</p><p>column(열)은 세로로 선 줄이라 "세로"라고 생각하기 쉽다. 그런데 열을 <b>여러 개</b> 합치면 칸은 <b>옆으로</b> 길어진다. 이름 말고 <b>어느 쪽으로 길어지는지</b>로 기억하면 덜 헷갈린다.</p></div>

## 여러 개를 한꺼번에 묶으려면?

글 세 개에 똑같이 테두리를 두르고 싶다. 하나하나 꾸미는 대신 상자에 담고 **상자를** 꾸민다. 그 상자가 `div`와 `span`이다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>div</small><div style="display:grid;gap:5px"><b style="background:#f6cfd9;padding:.35rem 0">첫 번째 영역</b><b style="background:#cfe8c9;padding:.35rem 0">두 번째 영역</b></div><span class="big">줄을 바꿔 쌓인다</span></div>
<div class="pane"><small>span</small><div><b style="background:#f6cfd9;padding:.35rem .5rem">첫 번째 영역</b> <b style="background:#cfe8c9;padding:.35rem .5rem">두 번째 영역</b></div><span class="big">옆에 붙는다</span></div>
</div>
</figure>

`div`는 큰 상자, `span`은 문장 속 형광펜이다. 둘 다 "묶는다"는 뜻뿐이라 화면에는 아무 표시도 안 난다. 꾸며야 보인다. 왜 하나는 쌓이고 하나는 붙는지는 [block과 inline]({{ site.baseurl }}{% post_url 2026-09-06-css-block-inline-width %})에 적었다.

## 사진과 소리는 어떻게 넣을까?

사진은 글처럼 태그 사이에 넣을 수 없다. **어디에 있는지**를 적으면 브라우저가 가져온다. 그래서 `img`는 닫는 태그가 없다.

<p class="code-file"><b>05_이미지관련태그.html</b> <span>사진 넣기</span></p>

```html
<img src="sample/image/city1.PNG" alt="도시" width="200">
```

| 속성 | 하는 일 | 없으면 |
|---|---|---|
| `src` | 사진이 있는 곳 | 아무것도 안 나온다 |
| `alt` | 사진 대신 읽을 글 | 사진이 안 뜰 때 무슨 사진인지 모른다 |
| `width`, `height` | 크기(픽셀) | 원래 크기로 나온다 |

`alt`는 사진이 깨졌을 때만 쓰는 것이 아니다. 화면을 볼 수 없는 사람에게 **읽어 주는 글**이기도 하다. 꾸미기만 하는 사진이면 `alt=""`로 비워 둔다.

<div class="note"><b>200px과 20%는 뭐가 다를까?</b><p><code>200px</code>은 화면이 줄어도 그대로다. <code>20%</code>는 <b>담긴 상자의 20%</b>라서 화면이 줄면 같이 작아진다.</p><p>수업에서는 <code>width="20%"</code>처럼 태그에 바로 적었다. 공식 문서에서는 태그의 <code>width</code>에 단위 없는 숫자만 적으라고 한다. 퍼센트는 CSS에 <code>width: 20%</code>로 적는 것이 맞다.</p></div>

소리와 영상도 `src`를 적는 것은 같다. 다른 점은 **재생 버튼**이다.

<p class="code-file"><b>06_미디어관련태그.html</b> <span>소리와 영상</span></p>

```html
<audio src="sample/audio/major.mp3" controls loop></audio>
<video src="sample/video/video1.mp4" controls></video>
```

`controls`를 적어야 재생 버튼이 나온다. 빼면 화면에 아무 버튼도 없어서 눌러서 켤 수 없다. `loop`는 끝나면 처음부터 다시 튼다. 이런 속성은 **적으면 켜지고, 빼면 꺼진다**. 그래서 값을 적지 않아도 된다.

## 다른 곳으로 보내려면?

웹이 책과 다른 점은 **눌러서 이동한다**는 것이다. `a` 태그의 `href`에 갈 곳을 적는다. 어디로 가느냐에 따라 적는 법이 셋이다.

<figure class="fig">
<div class="cards n3">
<div class="card"><h4>내 다른 페이지</h4><p><code>href="03_표관련태그.html"</code></p><p>파일이 있는 곳을 적는다</p></div>
<div class="card"><h4>다른 사이트</h4><p><code>href="https://naver.com"</code></p><p><code>https://</code>부터 모두 적는다</p></div>
<div class="card pick"><h4>같은 페이지 안</h4><p><code>href="#index1"</code></p><p><code>#</code> 뒤에 <code>id</code>를 적는다</p></div>
</div>
</figure>

세 번째가 목차다. 가고 싶은 곳에 `id`로 이름을 붙이고, `#이름`으로 부른다.

<p class="code-file"><b>07_하이퍼링크관련태그.html</b> <span>목차와 맨 위로 가기</span></p>

```html
<h1 id="title">하이퍼 링크 관련 태그</h1>
<ul>
    <li><a href="#index1">목차 1</a></li>
    <li><a href="#index2">목차 2</a></li>
</ul>

<h4 id="index1">목차 1번 영역</h4>
<h4 id="index2">목차 2번 영역</h4>

<a href="#title">맨 위로</a>
```

`id`는 한 페이지에 **하나뿐인 이름**이다. 같은 이름이 둘이면 앞에 있는 쪽으로만 간다.

<div class="note"><b>https://를 빼면 왜 안 열릴까?</b><p><code>href="naver.com"</code>이라고 적으면 브라우저는 내 폴더에서 <b>naver.com이라는 파일</b>을 찾는다. 다른 사이트는 <code>https://</code>까지 적어야 한다.</p></div>

글자만 누를 수 있는 것은 아니다. `a`로 **감싼 것은 무엇이든** 눌린다. 사진을 감싸면 사진이 링크가 된다.

<p class="code-file"><b>07_하이퍼링크관련태그.html</b> <span>사진을 누르면 새 탭으로</span></p>

```html
<a href="https://www.naver.com" target="_blank">
    <img src="sample/image/flower2.PNG" alt="네이버로 가기">
</a>
```

`target="_blank"`는 **새 탭**에서 연다. 적지 않으면 지금 탭에서 열린다(`_self`).

<div class="choose"><b>무엇을 쓸까</b><ul>
<li><span>순서가 상관없는 것을 늘어놓는다</span><b><code>ul</code></b></li>
<li><span>순서대로 따라 해야 한다</span><b><code>ol</code></b></li>
<li><span>줄과 칸을 맞춰 비교한다</span><b><code>table</code></b></li>
<li><span>함께 꾸미거나 옮기려고 묶는다</span><b><code>div</code></b></li>
<li><span>문장 속 몇 글자만 꾸민다</span><b><code>span</code></b></li>
<li><span>눌러서 이동한다</span><b><code>a</code></b></li>
</ul></div>

<div class="note"><b>태그를 하나씩 다 쳐야 할까?</b><p>VS Code에서 <code>ul&gt;li*3</code>을 쓰고 <code>Tab</code>을 누르면 <code>ul</code> 안에 <code>li</code> 세 개가 생긴다. <code>tr*3&gt;td*3</code>은 세 줄 세 칸이다. <code>&gt;</code>는 <b>안에</b>, <code>*</code>는 <b>몇 개</b>라는 뜻이다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>HTML은 <b>이것이 무엇인지</b> 이름표를 붙이는 일이다.</p>
<ol>
<li><span>칸을 옆으로 합치고 싶다</span><b><code>colspan</code></b></li>
<li><span>칸을 아래로 합치고 싶다</span><b><code>rowspan</code></b></li>
<li><span>사진이 안 뜨면 무슨 사진인지 모른다</span><b><code>alt</code>를 적는다</b></li>
<li><span>재생 버튼이 없다</span><b><code>controls</code>를 적는다</b></li>
<li><span>긴 페이지에서 바로 찾아가고 싶다</span><b><code>id</code>와 <code>href="#이름"</code></b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>세 칸짜리 표의 마지막 줄을 "합계" 한 칸으로 채우려면?</span></summary><p><code>&lt;td colspan="3"&gt;</code>이다. 옆으로 세 칸을 합친다.</p></details>
<details><summary><span>목차를 눌렀는데 아무 일도 안 일어난다. 어디를 볼까?</span></summary><p><code>href</code>의 <code>#</code> 뒤 이름과 가려는 곳의 <code>id</code>가 똑같은지 본다. 대문자와 소문자도 구분한다.</p></details>
<details><summary><span>글자를 크게 하려고 <code>h1</code>을 써도 될까?</span></summary><p>권하지 않는다. <code>h1</code>은 "크다"가 아니라 "제목이다"라는 이름표다. 크기는 CSS로 바꾼다.</p></details>
</div>

이름표는 다 붙였다. 그런데 `div`는 왜 자꾸 아래로 쌓일까? [block과 inline]({{ site.baseurl }}{% post_url 2026-09-06-css-block-inline-width %})에서 이어진다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>시맨틱 태그</b>(<code>header</code>, <code>nav</code>, <code>main</code>): <code>div</code>만 쓰면 어디가 메뉴이고 어디가 본문인지 알 수 없다. 뜻이 있는 상자를 쓰는 방법이다.</li>
<li><b>form과 input</b>: 지금까지는 보여 주기만 했다. 로그인이나 검색처럼 값을 받으려면 필요하다.</li>
<li><b>CSS 선택자</b>: 태그에 붙여 둔 <code>id</code>와 <code>class</code>로 원하는 것만 골라 꾸민다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/td">MDN: td (colspan, rowspan)</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img">MDN: img</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/audio">MDN: audio</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a">MDN: a</a></li>
</ul>
</section>
