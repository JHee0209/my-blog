---
layout: post
title: "메뉴 미니 프로젝트로 배운 Spring 조회 기능"
date: 2026-11-04 14:00:00 +0900
categories: [개념]
area: spring
tags: [Spring, JPA, ResponseBody]
snippet: |
  @GetMapping(value = {"/", "/main"})
  @ResponseBody
  public String mainPage() {
      return "main/main";
  }
look: new
---

주소 받기, DB에서 꺼내기, 에러 처리하기. 하나씩은 배웠는데 막상 프로젝트를 열어 보니 어떤 코드가 어디에 있어야 하는지 헷갈렸다. 메뉴 조회 하나를 처음부터 끝까지 따라가 봤다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>요청을 받고, 규칙을 판단하고, DB에 다녀오는 코드가 한곳에 섞이면 <b>하나를 고칠 때 전부</b> 읽어야 한다. 그래서 층을 나눈다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>Controller</code> → <code>Service</code> → <code>Repository</code> 순서로 부르고, <code>JpaRepository</code>를 물려받아 기본 조회를 얻는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>@Controller</code>의 반환값은 <b>화면 이름</b>, <code>@ResponseBody</code>를 붙이면 <b>데이터</b>다. 조회는 메서드 이름 → JPQL → Native Query 순으로 고른다.</dd></div>
</dl>

## 7번 메뉴를 보여 줘

`/menu/7`로 들어왔을 때 일어나는 일이다.

<figure class="fig">
<div class="flow"><span class="node">Controller <small>홀 직원</small></span><i class="ar">→</i><span class="node">Service <small>주방장</small></span><i class="ar">→</i><span class="node">Repository <small>창고 관리인</small></span><i class="ar">→</i><span class="node">DB <small>창고</small></span></div>
<figcaption>홀 직원은 창고에 직접 가지 않는다. 바로 옆 사람에게만 부탁한다.</figcaption>
</figure>

| 층 | 맡은 일 | 하지 않는 일 |
|---|---|---|
| `Controller` | 요청을 받고 화면을 고른다 | DB에 가지 않는다 |
| `Service` | 순서를 정하고 판단한다 | 화면을 모른다 |
| `Repository` | DB에서 꺼내고 넣는다 | 판단하지 않는다 |

<p class="code-file"><b>MenuController.java</b> <span>요청을 받는 곳</span></p>

```java
@Controller
@RequiredArgsConstructor
@RequestMapping("/menu")
public class MenuController {
    private final MenuService menuService;

    @GetMapping("/{menuCode}")
    public ModelAndView findMenu(@PathVariable int menuCode, ModelAndView mv) {
        mv.addObject("result", menuService.findMenuByMenuCode(menuCode));
        mv.setViewName("menu/detail");
        return mv;
    }
}
```

<div class="note"><b>생성자가 없는데 어떻게 주입될까?</b><p><code>final</code> 필드는 만들 때 꼭 값을 채워야 한다. 그런데 채우는 생성자가 안 보인다. <b><code>@RequiredArgsConstructor</code></b> 가 <code>final</code> 필드를 받는 생성자를 대신 만들어 준다. 그 생성자에 Spring이 <a href="{{ site.baseurl }}{% post_url 2026-10-26-spring-ioc-container-di %}">Bean을 넣어 준다</a>.</p></div>

### 없는 번호를 찾으면?

<p class="code-file"><b>MenuService.java</b> <span>메뉴 하나 조회</span></p>

```java
public MenuDTO findMenuByMenuCode(int menuCode) {
    Menu foundMenu = menuRepository.findById(menuCode)
            .orElseThrow(() -> new BusinessException(ErrorCode.MENU_NOT_FOUND));
    return MenuDTO.from(foundMenu);
}
```

`findById`는 `Menu`가 아니라 **`Optional<Menu>`** 를 돌려준다. 비어 있을 수도 있는 상자다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>7번이 있으면</small><div class="flow down"><span class="node">Optional <small>메뉴가 들어 있다</small></span><i class="ar">orElseThrow ↓</i><span class="node key">Menu를 꺼낸다</span></div></div>
<div class="pane"><small>없으면</small><div class="flow down"><span class="node off">Optional <small>비어 있다</small></span><i class="ar">orElseThrow ↓</i><span class="node key">예외를 던진다</span></div></div>
</div>
<figcaption>그냥 <code>null</code>을 받으면 확인을 잊기 쉽다. 상자에 담아 주면 "없을 때 어떻게 할지"를 정해야 꺼낼 수 있다.</figcaption>
</figure>

던진 예외는 [`@ControllerAdvice`]({{ site.baseurl }}{% post_url 2026-10-29-spring-view-resolver-exception-interceptor %}) 클래스가 받아서 에러 화면을 보여 준다. 그래서 조회 코드에 `if (menu == null)`이 없다.

`MenuDTO.from()`은 Entity를 DTO로 바꾸는 메서드다. 조회, 목록, 검색에서 모두 쓰니 **한곳에** 두었다. 칸이 늘면 여기만 고친다.

## SQL을 안 썼는데 어떻게 조회될까?

<p class="code-file"><b>MenuRepository.java</b> <span>DB에 다녀오는 곳</span></p>

```java
public interface MenuRepository extends JpaRepository<Menu, Integer> {   // 다룰 엔티티, 기본키 타입
    List<Menu> findByMenuPriceGreaterThanEqualOrderByMenuPrice(int menuPrice);
}
```

`JpaRepository`를 물려받으면 `findById`, `findAll`, `save`, `delete`가 따라온다. 만들지 않은 메서드를 쓸 수 있는 이유다.

두 번째 줄은 **메서드 이름이 곧 SQL**이다. Spring이 이름을 잘라 읽는다.

<figure class="fig">
<div class="flow"><span class="node">findBy <small>찾아라</small></span><span class="node">MenuPrice <small>가격이</small></span><span class="node key">GreaterThanEqual <small>이상인 것을</small></span><span class="node">OrderByMenuPrice <small>가격순으로</small></span></div>
</figure>

<div class="note stuck"><b>"이상"인데 딱 그 가격이 빠졌다</b><p>수업에서는 <code>GreaterThan</code>이라고 썼다. 이것은 <b>초과</b>라서 1000을 넣으면 딱 1000원인 메뉴가 안 나온다. "이상"은 <code>GreaterThanEqual</code>이다.</p></div>

### 이름으로 안 되는 조회는?

조건이 많아지면 이름이 한없이 길어진다. 그때는 `@Query`에 직접 쓴다. 쓰는 말이 두 가지다.

<p class="code-file"><b>CategoryRepository.java</b> <span>직접 쓰는 조회 두 가지</span></p>

```java
// JPQL: 자바 클래스와 필드 이름으로
@Query("select c from Category c where c.refCategoryCode is not null")

// Native Query: 실제 테이블과 열 이름으로
@Query(value = "select * from tbl_category where ref_category_code is not null", nativeQuery = true)
```

<div class="choose"><b>조회, 무엇으로 쓸까</b><ul>
<li><span>번호로 하나, 전체 목록</span><b><code>findById</code>, <code>findAll</code></b></li>
<li><span>조건이 한두 개</span><b>메서드 이름</b></li>
<li><span>조건이 많거나 여러 테이블을 묶을 때</span><b><code>@Query</code> + JPQL</b></li>
<li><span>그 DB에만 있는 기능이 필요할 때</span><b>Native Query</b></li>
</ul></div>

JPQL은 DB를 바꿔도 JPA가 맞춰 준다. Native Query는 바꾼 DB에 맞게 다시 써야 할 수 있다.

## 목록은 어떻게 한 번에 바꿀까?

`List<Menu>`를 `List<MenuDTO>`로 바꿔야 한다. `for`문 대신 `stream`을 썼다.

<p class="code-file"><b>MenuService.java</b> <span>목록을 통째로 바꾸기</span></p>

```java
List<MenuDTO> dtos = menuList.stream()      // 컨베이어 벨트에 올리고
        .map(MenuDTO::from)                 // 지나가는 메뉴를 하나씩 바꾸고
        .toList();                          // 다시 목록으로 모은다
```

`MenuDTO::from`은 `menu -> MenuDTO.from(menu)`를 줄여 쓴 것이다. 메뉴를 받아 그대로 넘기기만 하니 이름만 적었다.

## 가격에 -500을 넣으면?

<p class="code-file"><b>MenuController.java</b> <span>들어온 값 검사</span></p>

```java
@GetMapping("/search")
public ModelAndView findByMenuPrice(
        @RequestParam @Min(value = 0, message = "가격은 0 이상입니다!") int menuPrice, ModelAndView mv) {
```

`@Min`을 어기면 메서드가 실행되기 전에 막힌다.

**화면에서 막으면 되지 않을까?** 화면의 검사는 주소창에 `?menuPrice=-500`을 직접 치면 지나친다. 화면 검사는 사용자를 돕는 것이고, 막는 일은 서버가 해야 한다.

## 화면 말고 데이터만 보내려면?

메인 화면에 메뉴, 주문, 회원 목록을 다 보여 준다고 해 보자. 컨트롤러 하나가 화면을 완성하려면 다른 팀의 서비스까지 전부 불러야 한다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>화면을 완성해서 보내면</small><div class="flow"><span class="node">메인 컨트롤러</span><i class="ar">→</i><span class="node">메뉴 + 주문 + 회원</span></div><span class="big bad">한 컨트롤러가 모두 알아야 한다</span></div>
<div class="pane good"><small>데이터만 보내면</small><div class="flow"><span class="node key">화면</span><i class="ar">→</i><span class="node">메뉴 주소</span><span class="node">주문 주소</span><span class="node">회원 주소</span></div><span class="big ok">화면이 필요한 것을 각각 가져간다</span></div>
</div>
</figure>

`@ResponseBody`를 붙이면 반환값을 화면 이름으로 보지 않고 **그대로 보낸다**.

<p class="code-file"><b>MenuController.java</b> <span>데이터를 보내는 메서드</span></p>

```java
@GetMapping("/category")
@ResponseBody
public List<CategoryDTO> findCategoryList() {
    return menuService.findSubCategories();     // JSON으로 바뀌어 나간다
}
```

| 붙인 것 | `return "main/main"`의 뜻 |
|---|---|
| `@Controller` | `main/main.html` 화면을 보여 준다 |
| `@Controller` + `@ResponseBody` | `main/main`이라는 **글자**를 보낸다 |
| `@RestController` | 모든 메서드에 `@ResponseBody`를 붙인 것과 같다 |

받는 쪽은 자바스크립트의 `fetch`다.

<p class="code-file"><b>regist.html</b> <span>카테고리를 받아 선택 상자를 채운다</span></p>

```javascript
fetch('/menu/category')
    .then(res => res.json())            // 글자를 객체로 바꾼다
    .then(data => {
        for (const category of data) {
            const $option = document.createElement("option");
            $option.value = category.categoryCode;
            $option.textContent = category.categoryName;
            document.getElementById("categoryCode").appendChild($option);
        }
    });
```

`.then`은 카페의 진동벨 같은 것이다. 답이 올 때까지 멈춰 서 있지 않고, **도착하면** 그 안의 코드를 실행한다.

<div class="choose"><b>화면과 데이터, 무엇을 돌려줄까</b><ul>
<li><span>서버가 HTML을 완성해서 보낼 때</span><b><code>@Controller</code></b></li>
<li><span>한 화면이 여러 곳의 데이터를 가져다 쓸 때</span><b><code>@RestController</code></b></li>
<li><span>화면 컨트롤러에서 한 메서드만 데이터를 보낼 때</span><b>그 메서드에 <code>@ResponseBody</code></b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>층마다 <b>맡은 일 하나</b>만 하고, 다음 층에 부탁한다.</p>
<ol>
<li><span>없는 메뉴를 찾으면 <code>null</code>이 온다</span><b><code>Optional</code>에서 <code>orElseThrow</code>로 꺼낸다</b></li>
<li><span>변환 코드가 여기저기 흩어진다</span><b><code>MenuDTO.from</code>에 모은다</b></li>
<li><span>간단한 조회에도 SQL을 쓴다</span><b>메서드 이름으로 만든다</b></li>
<li><span>한 컨트롤러가 모든 데이터를 모은다</span><b>데이터만 보내고 화면이 가져간다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>1000원 이상을 찾는데 딱 1000원인 메뉴가 안 나온다. 왜일까?</span></summary><p><code>GreaterThan</code>은 초과다. <code>GreaterThanEqual</code>로 바꾼다.</p></details>
<details><summary><span><code>@Controller</code>에서 <code>return "성공"</code>이라고 쓰면?</span></summary><p><code>성공.html</code>을 찾다가 에러가 난다. 글자를 그대로 보내려면 <code>@ResponseBody</code>를 붙인다.</p></details>
<details><summary><span>JPQL에서 테이블 이름 <code>tbl_menu</code>를 쓰면 될까?</span></summary><p>안 된다. JPQL은 클래스 이름 <code>Menu</code>와 필드 이름으로 쓴다.</p></details>
</div>

조회는 꺼내서 보여 주면 끝이지만, 등록과 삭제에는 지켜야 할 규칙이 있다. 그 규칙을 어디에 둘지는 [책임 나누기]({{ site.baseurl }}{% post_url 2026-11-05-spring-menu-crud-policy %})에서 이어진다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>쿼리 메서드 키워드 표</b>: <code>GreaterThanEqual</code>, <code>Between</code>, <code>Like</code>, <code>In</code>처럼 이름에 쓸 수 있는 단어가 정해져 있다. 표를 한 번 보면 이번 같은 "초과/이상" 실수를 줄일 수 있다.</li>
<li><b><code>@Valid</code>와 <code>BindException</code></b>: 이번에는 <code>@RequestParam</code> 하나만 검사했다. 메뉴 등록처럼 여러 값을 한꺼번에 받을 때는 DTO 전체를 검사한다. TODO 2로 남은 핸들러를 채우려면 필요하다.</li>
<li><b><code>Optional</code>의 다른 메서드</b>: <code>orElseThrow</code> 말고도 <code>orElse</code>, <code>isPresent</code>, <code>map</code> 등이 있다. 상황에 맞게 상자를 여는 방법을 고를 수 있다.</li>
<li><b>JSON과 Jackson</b>: <code>List&lt;CategoryDTO&gt;</code>가 어떻게 JSON 글자로 바뀌는지 알면, <code>@ResponseBody</code>가 실제로 무엇을 보내는지 더 정확히 이해할 수 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://projectlombok.org/features/constructor">Lombok: @NoArgsConstructor, @RequiredArgsConstructor, @AllArgsConstructor</a></li>
<li><a href="https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired.html">Spring Framework: Using @Autowired</a></li>
<li><a href="https://docs.spring.io/spring-data/commons/docs/current/api/org/springframework/data/repository/CrudRepository.html">Spring Data Commons: CrudRepository (API)</a></li>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html">Optional (Java SE 21 API)</a></li>
<li><a href="https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html">Spring Data JPA: JPA Query Methods</a></li>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html">Stream (Java SE 21 API)</a></li>
</ul>
</section>
