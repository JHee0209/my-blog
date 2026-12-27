---
layout: post
title: "프론트와 백엔드의 약속, REST API와 ResponseEntity"
date: 2026-12-15 20:00:00 +0900
categories: [개념]
area: spring
tags: [Spring, REST, ResponseEntity]
snippet: |
  GET    /users/1
  PUT    /users/1
  DELETE /users/1
look: new
---

프론트에는 화면이 있는데 **데이터가 없다**. 백엔드에는 데이터가 있는데 **화면이 없다**. 둘이 일을 나누려면 "이 주소로 이렇게 부르면 이런 모양으로 준다"는 약속이 필요하다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>약속이 없으면 주소도, 답의 모양도 만드는 사람마다 다르다. <b>API</b>는 두 서버 사이의 계약서다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>주소에는 <b>무엇을</b>, HTTP 메서드에는 <b>어떻게 할지</b>를 적고, <code>ResponseEntity</code>에 상태 코드와 데이터를 담아 보낸다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>PUT</code>은 <b>통째로</b> 바꾸고 <code>PATCH</code>는 <b>일부만</b> 바꾼다. <code>POST</code>만 두 번 보내면 <b>두 개</b>가 생긴다.</dd></div>
</dl>

## 프론트와 백엔드의 계약서

<figure class="fig">
<div class="flow"><span class="node">React · Next <small>화면 담당</small></span><i class="ar">↔</i><span class="node key">API <small>계약서</small></span><i class="ar">↔</i><span class="node">Spring <small>데이터, 규칙, 로그인 담당</small></span></div>
<figcaption>계약서만 지키면 안을 어떻게 만들든 상관없다. 같은 API를 웹과 앱이 함께 쓸 수도 있다.</figcaption>
</figure>

## 주소에는 무엇을 적을까?

회원을 조회하고, 고치고, 지우는 기능을 만든다고 해 보자.

<figure class="fig">
<div class="duo">
<div class="pane"><small>하는 일을 주소에 적으면</small><div class="flow"><span class="node">/getUser?id=1</span><span class="node">/updateUser</span><span class="node">/user/delete/1</span></div><span class="big bad">만드는 사람마다 이름이 다르다</span></div>
<div class="pane good"><small>REST로 적으면</small><div class="flow down"><span class="node key">/users/1</span><i class="ar">↓</i><span class="node">GET</span><span class="node">PUT</span><span class="node">DELETE</span></div><span class="big ok">주소는 하나, 하는 일은 메서드가 말한다</span></div>
</div>
</figure>

| 메서드 | 하는 일 | 예 | 두 번 보내면 |
|---|---|---|---|
| `GET` | 조회 | `/users`, `/users/1` | 같다 |
| `POST` | 등록 | `/users` | **두 개가 생긴다** |
| `PUT` | 통째로 바꾸기 | `/users/1` | 같다 |
| `PATCH` | 일부만 바꾸기 | `/users/1` | 하기 나름이다 |
| `DELETE` | 삭제 | `/users/1` | 이미 없으니 같다 |

주소가 같아도 메서드가 다르면 다른 일을 한다. 자바에서 이름이 같고 매개변수가 다른 메서드를 만드는 **오버로딩**과 비슷하다.

<div class="note"><b>"두 번 보내면"이 왜 중요할까?</b><p>인터넷이 끊겨 답을 못 받으면 다시 보내야 한다. 조회나 삭제는 또 보내도 결과가 같다. 이런 성질을 <b>멱등성</b>이라고 부른다. <code>POST</code>는 주문이 두 번 들어갈 수 있어서 함부로 다시 보내면 안 된다.</p></div>

### PUT과 PATCH가 헷갈렸다

회원 `{ 이름: 홍길동, 전화: 010 }`에 `{ 전화: 011 }`만 보냈을 때다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>PUT</small><div class="flow down"><span class="node">{ 전화: 011 }</span><i class="ar">↓</i><span class="node off">이름: 없음</span><span class="node key">전화: 011</span></div><span class="big bad">안 보낸 이름이 비워진다</span></div>
<div class="pane good"><small>PATCH</small><div class="flow down"><span class="node">{ 전화: 011 }</span><i class="ar">↓</i><span class="node">이름: 홍길동</span><span class="node key">전화: 011</span></div><span class="big ok">보낸 것만 바뀐다</span></div>
</div>
</figure>

## 잘됐는지는 어떻게 알려 줄까?

글로 "성공"이라고 보내면 프로그램이 알아듣기 어렵다. 그래서 정해진 **번호**를 함께 보낸다.

<figure class="fig">
<div class="cards n3">
<div class="card pick"><h4>2xx 됐다</h4><p><code>200</code> 조회 · <code>201</code> 새로 만들었다 · <code>204</code> 됐고 줄 것은 없다</p></div>
<div class="card"><h4>4xx 보낸 쪽 잘못</h4><p><code>400</code> 값이 이상하다 · <code>401</code> 로그인이 필요하다 · <code>403</code> 권한이 없다 · <code>404</code> 없다 · <code>409</code> 이미 있다</p></div>
<div class="card"><h4>5xx 서버 잘못</h4><p><code>500</code> 서버에서 에러가 났다</p></div>
</div>
</figure>

앞자리만 봐도 **누가 고쳐야 하는지** 안다.

<p class="code-file"><b>ResponseController.java</b> <span>예매 API</span></p>

```java
@RestController
@RequestMapping("/entity")
public class ResponseController {

    @GetMapping("/reservations/{no}")
    public ResponseEntity<ResponseMessage> find(@PathVariable int no) {
        ReservationDTO found = service.find(no);
        return ResponseEntity.ok(                                         // 200
                new ResponseMessage(200, "조회 성공", Map.of("reservation", found)));
    }

    @PostMapping("/reservations")
    public ResponseEntity<Void> reserve(@RequestBody ReservationDTO dto) {
        int no = service.reserve(dto);
        return ResponseEntity.created(URI.create("/entity/reservations/" + no)).build();   // 201
    }

    @DeleteMapping("/reservations/{no}")
    public ResponseEntity<Void> cancel(@PathVariable int no) {
        service.cancel(no);
        return ResponseEntity.noContent().build();                        // 204
    }
}
```

**`ResponseEntity`는 왜 쓸까?** DTO만 돌려주면 늘 200이 나간다. 새로 만들었을 때 201과 **새 주소**(`Location`)를 함께 주려면 상태 코드와 헤더를 정할 수 있는 상자가 필요하다.

**`ResponseMessage`는 왜 만들까?** 답의 모양이 API마다 다르면 프론트가 매번 다르게 꺼내야 한다. 겉모양을 하나로 맞췄다.

<p class="code-file"><b>응답</b> <span>항상 같은 겉모양</span></p>

```json
{
  "httpStatusCode": 200,
  "message": "조회 성공",
  "data": { "reservation": { "no": 5, "seat": "B-7", "name": "홍길동" } }
}
```

<div class="note stuck"><b>보냈는데 값이 null이다</b><p>JSON의 이름과 DTO의 <b>필드 이름이 같아야</b> 한다. <code>seat</code>를 <code>seatNo</code>로 보내면 에러 없이 비어서 온다. <code>@RequestBody</code>를 빠뜨려도 비어 있다. 폼의 값을 받는 <a href="{{ site.baseurl }}{% post_url 2026-10-28-spring-boot-request-mapping-handler-method %}"><code>@ModelAttribute</code></a>로 알아듣기 때문이다.</p></div>

<div class="note"><b>비밀번호는 응답에서 뺀다</b><p>실습에서는 예매 비밀번호까지 함께 나왔다. 실제로는 보낼 값만 담은 <a href="{{ site.baseurl }}{% post_url 2026-11-03-jpa-entity-mapping-transactional %}">응답용 DTO</a>를 따로 만든다.</p></div>

## 화면이 없는데 어떻게 눌러 볼까?

<div class="tools">
<div class="tool"><p class="tool-name"><b>Postman</b><span>설치하는 앱</span></p><dl>
<div><dt>무엇</dt><dd>요청을 손으로 만들어 보내 보는 앱. 주소, 메서드, Body를 적고 <code>Send</code>를 누른다.</dd></div>
<div><dt>왜</dt><dd>브라우저 주소창으로는 <code>GET</code>만 보낼 수 있다. <code>POST</code>나 <code>DELETE</code>를 보낼 방법이 필요하다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>아직 화면이 없는데 <b>내가 만든 API가 되는지</b> 확인할 때.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>Swagger</b><span>라이브러리</span></p><dl>
<div><dt>무엇</dt><dd>코드를 읽어 <b>API 문서 페이지</b>를 만들어 준다. 그 자리에서 바로 실행도 된다.</dd></div>
<div><dt>왜</dt><dd>문서를 따로 쓰면 코드를 고칠 때마다 문서도 고쳐야 한다. 잊으면 틀린 문서가 된다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>프론트 담당자가 "이 API는 뭘 보내야 해요?"라고 물을 때 <b>주소 하나로 답할 때</b>.</dd></div>
</dl></div>
</div>

Postman에서 `POST`를 보낼 때는 `Body` → `raw` → `JSON`을 고른다.

Swagger는 `springdoc-openapi`를 넣으면 `localhost:8080/swagger-ui/index.html`에 생긴다. 코드가 바뀌면 문서도 바뀐다.

<p class="code-file"><b>ResponseController.java</b> <span>문서에 설명 붙이기</span></p>

```java
@Operation(summary = "예매 목록 전체 조회", description = "모든 예매 내역을 조회한다")
@GetMapping("/reservations")
```

<div class="choose"><b>API를 만들 때</b><ul>
<li><span>주소를 정한다</span><b>명사로, 여러 개니까 복수로 <code>/reservations</code></b></li>
<li><span>새로 만들었다</span><b><code>201</code>과 새 주소</b></li>
<li><span>지웠고 돌려줄 것이 없다</span><b><code>204</code></b></li>
<li><span>이미 예매된 자리다</span><b><code>409</code></b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>주소는 <b>무엇을</b>, 메서드는 <b>어떻게</b>, 상태 코드는 <b>어떻게 됐는지</b>.</p>
<ol>
<li><span>주소 이름이 제각각이다</span><b>명사만 적고 하는 일은 메서드에 맡긴다</b></li>
<li><span>고쳤더니 다른 값이 지워졌다</span><b><code>PUT</code> 대신 <code>PATCH</code>를 쓴다</b></li>
<li><span>실패했는데 200이 나간다</span><b><code>ResponseEntity</code>로 상태 코드를 정한다</b></li>
<li><span>프론트가 API를 계속 물어본다</span><b>Swagger 문서를 보여 준다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>GET /reservations/delete/3</code>은 무엇이 문제일까?</span></summary><p>하는 일을 주소에 적었고, 조회용인 <code>GET</code>으로 지운다. <code>DELETE /reservations/3</code>이 맞다.</p></details>
<details><summary><span>없는 예매 번호를 조회했다. 200에 빈 데이터를 줄까, 404를 줄까?</span></summary><p>404다. 프론트가 번호만 보고 "없다"를 알 수 있다.</p></details>
<details><summary><span>로그인했지만 남의 예매를 지우려 했다. 몇 번일까?</span></summary><p>403이다. 누구인지는 알지만 권한이 없다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>HATEOAS</b>: 응답 안에 다음에 할 수 있는 일의 주소까지 넣어 주는 방식.</li>
<li><b>버전 나누기</b>: <code>/v1/users</code>처럼 약속이 바뀔 때를 대비하는 방법.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://developer.mozilla.org/ko/docs/Web/HTTP/Reference/Methods">MDN HTTP 메서드</a></li>
<li><a href="https://developer.mozilla.org/ko/docs/Web/HTTP/Reference/Status">MDN HTTP 상태 코드</a></li>
<li><a href="https://springdoc.org/">springdoc-openapi</a></li>
</ul>
</section>
