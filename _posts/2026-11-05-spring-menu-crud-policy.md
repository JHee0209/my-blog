---
layout: post
title: "메뉴 등록·수정·삭제로 배운 책임 나누기"
date: 2026-11-05 20:00:00 +0900
categories: [개념]
area: spring
tags: [Spring, JPA, Validation]
snippet: |
  Menu menu = Menu.create(
          registMenu.getMenuName(),
          registMenu.getMenuPrice(),
          registMenu.getCategoryCode()
  );
  menuRepository.save(menu);
look: new
---

"이름이 같은 메뉴는 등록하지 않는다", "판매 중인 메뉴는 지울 수 없다". 이런 규칙은 어디에 적어야 할까? 서비스에 모두 `if`로 넣었더니 정작 할 일 세 줄이 안 보였다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>규칙을 서비스에 <code>if</code>로 쌓으면 <b>하는 일이 묻히고</b>, 같은 규칙이 등록과 수정에 복사된다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>DB 없이 아는 것은 <code>@Valid</code>, 자기 상태로 아는 것은 엔티티, DB를 봐야 아는 것은 정책 클래스에 둔다. 서비스는 <b>순서만</b> 정한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd>형식 검사는 "이름이 비었나", 정책은 "같은 이름이 <b>이미 있나</b>"를 본다. 저장 뒤에는 forward가 아니라 redirect다.</dd></div>
</dl>

## 서비스에 다 넣으면 무슨 일이 생길까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>다 넣었을 때</small><div class="flow down"><span class="node">이름 중복 if</span><i class="ar">↓</i><span class="node">카테고리 확인</span><i class="ar">↓</i><span class="node">하위 분류 if</span><i class="ar">↓</i><span class="node">생성 · 저장</span></div><span class="big bad">할 일은 맨 아래 한 칸뿐이다</span><span class="big bad">이름 수정에도 중복 if를 복사한다</span></div>
<div class="pane good"><small>나눴을 때</small><div class="flow down"><span class="node key">정책에게 묻는다</span><i class="ar">↓</i><span class="node key">생성</span><i class="ar">↓</i><span class="node key">저장</span></div><span class="big ok">무엇을 하는 메서드인지 바로 보인다</span></div>
</div>
</figure>

<p class="code-file"><b>MenuService.java</b> <span>메뉴 등록</span></p>

```java
@Transactional
public int registNewMenu(MenuDTO dto) {
    menuNamePolicy.validateNewName(dto.getMenuName());                 // 같은 이름이 있나?
    menuCategoryPolicy.validateRegistrable(dto.getCategoryCode());     // 등록할 수 있는 분류인가?

    Menu menu = Menu.create(dto.getMenuName(), dto.getMenuPrice(), dto.getCategoryCode());
    menuRepository.save(menu);
    return menu.getMenuCode();
}
```

## 이 규칙은 어디에 둬야 할까?

처음에는 다 비슷해 보였다. **무엇을 봐야 답할 수 있는지**로 나누니 정리됐다.

<figure class="fig">
<div class="cards n3">
<div class="card"><h4>들어온 값만 보면 안다</h4><p>이름이 비었나? 30자를 넘나? → <b>DTO</b>에 적고 <code>@Valid</code>로 검사</p></div>
<div class="card"><h4>자기 상태를 보면 안다</h4><p>나는 판매 중인가? 나는 하위 분류인가? → <b>엔티티</b>의 메서드</p></div>
<div class="card pick"><h4>DB를 봐야 안다</h4><p>같은 이름이 있나? 주문된 적이 있나? → <b>정책</b> 클래스</p></div>
</div>
</figure>

### 1) 들어온 값만 보는 규칙

<p class="code-file"><b>MenuDTO.java</b> <span>검사 기준을 적어 둔다</span></p>

```java
@NotBlank(message = "메뉴 이름은 필수입니다!")
@Size(max = 30, message = "메뉴 이름은 30자 이하입니다!")
private String menuName;

@Min(value = 0, message = "메뉴 가격은 0원 이상 입력!")
private int menuPrice;

@Positive(message = "카테고리를 선택 해주세요!")     // 안 고르면 0이 온다. 0은 양수가 아니다
private int categoryCode;
```

<div class="note stuck"><b>규칙을 적었는데 검사를 안 한다</b><p>DTO에 적은 것은 채점 기준표일 뿐이다. 컨트롤러에서 <b><code>@Valid</code></b> 를 붙여야 채점을 시작한다.</p><p><code>registMenu(@Valid @ModelAttribute MenuDTO registMenu, …)</code></p></div>

### 2) 자기 상태로 답하는 규칙

<p class="code-file"><b>Menu.java</b> <span>메뉴가 스스로 지키는 규칙</span></p>

```java
private static final String ON_SALE = "Y";

public static Menu create(String menuName, int menuPrice, int categoryCode) {
    return new Menu(0, menuName, menuPrice, categoryCode, ON_SALE);   // 새 메뉴는 항상 판매 중
}

public void changeMenuName(String newMenuName) {
    this.menuName = newMenuName;
}

public void validateDeletable() {
    if (this.orderableStatus.equals(ON_SALE)) {
        throw new BusinessException(ErrorCode.ON_SALE_MENU_CANNOT_DELETE);
    }
}
```

서비스가 `"Y"`인지 직접 보면 **`"Y"`가 판매 중이라는 뜻**까지 서비스가 알아야 한다. 메뉴에게 "지워도 돼?"라고 물으면, 값이 바뀌어도 메뉴 클래스만 고치면 된다.

<div class="note"><b>왜 new와 setter를 막았을까?</b><p><code>new Menu(...)</code>를 아무 데서나 쓰면 판매 상태를 <code>"N"</code>이나 <code>"y"</code>로 넣는 곳이 생긴다. 생성자를 <code>private</code>으로 막고 <code>create</code>만 열어 두면 새 메뉴는 항상 판매 중으로 시작한다.</p><p><code>setMenuName</code>이 열려 있으면 어디서 바꿨는지 찾기 어렵다. <code>changeMenuName</code>은 <b>왜 바꾸는지</b>가 이름에 드러난다.</p></div>

### 3) DB를 봐야 아는 규칙

<p class="code-file"><b>MenuNamePolicy.java</b> <span>이름에 관한 규칙</span></p>

```java
@Component
@RequiredArgsConstructor
public class MenuNamePolicy {
    private final MenuRepository menuRepository;

    public void validateNewName(String menuName) {
        if (menuRepository.existsByMenuName(menuName)) {
            throw new BusinessException(ErrorCode.DUPLICATE_MENU_NAME);
        }
    }
}
```

이름을 수정할 때도 같은 정책을 부르면 된다. 규칙이 한 곳에만 있다.

<div class="note stuck"><b>왜 true/false가 아니라 예외를 던질까?</b><p>처음에는 이유를 몰랐다. <code>false</code>를 돌려주면 서비스가 받아서 또 <code>if</code>로 판단해야 한다. 그러면 처음으로 돌아간다.</p><p>예외를 던지면 세 가지가 한꺼번에 된다. <b>뒤의 저장이 실행되지 않고</b>, <a href="{{ site.baseurl }}{% post_url 2026-11-03-jpa-entity-mapping-transactional %}">트랜잭션이 취소되고</a>, <code>@ControllerAdvice</code>가 에러 화면을 보여 준다.</p></div>

<div class="note"><b>동시에 두 명이 등록하면?</b><p>둘 다 "아직 없음"을 확인한 뒤 둘 다 저장할 수 있다. 확인과 저장 사이에 아주 짧은 틈이 있기 때문이다. 완전히 막으려면 DB의 이름 열에 <code>UNIQUE</code>까지 걸어야 한다.</p></div>

## 등록이 끝나면 왜 redirect일까?

처음에는 `mv.setViewName("/menu/37")`이라고 썼다가 500 에러가 났다. `/menu/37`을 **화면 파일 이름**으로 읽어서 `menu/37.html`을 찾은 것이다. 주소로 보내려면 앞에 `redirect:`를 붙인다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>forward</small><div class="flow"><span class="node">주소는 그대로 /menu/regist</span></div><span class="big bad">새로고침하면 <b>또 등록</b>된다</span></div>
<div class="pane good"><small>redirect</small><div class="flow"><span class="node key">주소가 /menu/37로 바뀐다</span></div><span class="big ok">새로고침해도 <b>조회만</b> 다시 한다</span></div>
</div>
<figcaption>데이터를 바꾼 뒤에는 redirect를 쓴다. 등록, 수정, 삭제 모두 같다.</figcaption>
</figure>

## 수정에는 왜 save가 없을까?

<p class="code-file"><b>MenuService.java</b> <span>메뉴 이름 수정</span></p>

```java
@Transactional
public void modifyMenuName(int menuCode, String menuName) {
    Menu foundMenu = menuRepository.findById(menuCode)
            .orElseThrow(() -> new BusinessException(ErrorCode.MENU_NOT_FOUND));
    foundMenu.changeMenuName(menuName);     // 이게 끝이다
}
```

JPA는 꺼낼 때의 모습을 기억해 두었다가 메서드가 끝날 때 비교한다. 달라졌으면 UPDATE를 보낸다. [변경 감지]({{ site.baseurl }}{% post_url 2026-11-02-jpa-entity-persistence-context %})다. `@Transactional`이 없으면 비교할 때가 없어서 저장되지 않는다.

## 다른 팀의 데이터가 필요하면?

"주문된 적 있는 메뉴는 지울 수 없다"를 지키려면 **주문 팀**의 데이터를 봐야 한다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>주문 팀 코드를 바로 쓰면</small><div class="flow"><span class="node">메뉴 정책</span><i class="ar">→</i><span class="node">OrderRepository</span></div><span class="big bad">주문 팀이 바꾸면 우리 코드가 깨진다</span></div>
<div class="pane good"><small>인터페이스를 사이에 두면</small><div class="flow"><span class="node">메뉴 정책 <small>묻는다</small></span><i class="ar">→</i><span class="node key">질문만 적은 인터페이스</span><i class="ar">→</i><span class="node">주문 팀 코드 <small>답한다</small></span></div><span class="big ok">주문 팀이 안을 바꿔도 상관없다</span></div>
</div>
</figure>

<p class="code-file"><b>MenuOrderHistoryChecker.java</b> <span>메뉴 팀이 묻고 싶은 것</span></p>

```java
public interface MenuOrderHistoryChecker {
    boolean hasOrdered(int menuCode);      // 이 메뉴, 주문된 적 있어?
}
```

메뉴 팀은 질문만 정하고, 어떻게 찾을지는 주문 팀이 정한다. 주문 팀 코드가 아직 없어도 가짜 답(1, 2, 3번은 주문된 적 있음)을 주는 클래스를 넣어 먼저 개발할 수 있었다. 나중에 진짜로 바꿔 끼우면 된다. [느슨하게 연결하는]({{ site.baseurl }}{% post_url 2026-10-26-spring-ioc-container-di %}) 이유가 여기서 드러난다.

<p class="code-file"><b>MenuService.java</b> <span>메뉴 삭제</span></p>

```java
@Transactional
public void deleteMenu(int menuCode) {
    Menu found = menuRepository.findById(menuCode)
            .orElseThrow(() -> new BusinessException(ErrorCode.MENU_NOT_FOUND));
    found.validateDeletable();                          // 메뉴에게 묻는다
    menuDeletionPolicy.validateDeletable(menuCode);     // 정책에게 묻는다
    menuRepository.delete(found);
}
```

<div class="choose"><b>규칙을 새로 만들 때, 어디에 둘까</b><ul>
<li><span>비었는지, 길이가 맞는지</span><b>DTO + <code>@Valid</code></b></li>
<li><span>자기 필드만 보면 아는 것</span><b>엔티티 메서드</b></li>
<li><span>DB나 다른 팀에 물어야 하는 것</span><b>정책 클래스</b></li>
<li><span>그 규칙들을 부르는 순서</span><b>서비스</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>규칙은 <b>답을 아는 쪽</b>이 갖고, 서비스는 <b>순서만</b> 정한다.</p>
<ol>
<li><span>서비스에 <code>if</code>가 쌓인다</span><b>DTO, 엔티티, 정책으로 나눈다</b></li>
<li><span>새로고침하면 또 등록된다</span><b><code>redirect:</code>로 조회 화면에 보낸다</b></li>
<li><span>아무 데서나 값을 바꾼다</span><b>setter 대신 뜻이 있는 메서드를 연다</b></li>
<li><span>다른 팀이 고치면 내 코드가 깨진다</span><b>인터페이스로 묻는다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>"가격은 0원 이상"과 "같은 이름은 안 됨"은 왜 다른 곳에 둘까?</span></summary><p>가격은 들어온 값만 보면 안다. 이름 중복은 DB를 봐야 안다.</p></details>
<details><summary><span><code>@NotBlank</code>를 적었는데 빈 이름이 들어왔다. 어디를 볼까?</span></summary><p>컨트롤러 매개변수에 <code>@Valid</code>가 붙어 있는지 본다.</p></details>
<details><summary><span>서비스에서 <code>getOrderableStatus().equals("Y")</code>라고 쓰면 뭐가 아쉬울까?</span></summary><p><code>"Y"</code>의 뜻을 서비스까지 알아야 한다. 값이 바뀌면 그 비교를 쓴 곳을 모두 고쳐야 한다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>DB의 unique 제약조건</b>: "동시에 두 명이 같은 이름을 등록하는" 한계를 막는 방법이다. 코드의 검사와 DB의 제약을 함께 쓰는 이유를 알 수 있다.</li>
<li><b>단위 테스트와 가짜 객체(Fake)</b>: 정책을 클래스로 나누고 인터페이스를 쓰면, 서비스 전체 없이 규칙 하나만 테스트할 수 있다. Before 코드의 문제점 4번이 이것이다.</li>
<li><b>포트와 어댑터(헥사고날 아키텍처)</b>: 다른 팀에 인터페이스로 묻는 구조에 붙는 이름이다. 왜 바깥과는 인터페이스로만 연결하는지 더 큰 그림으로 볼 수 있다.</li>
<li><b><code>@Transactional</code>의 롤백 규칙</b>: 어떤 예외에서 롤백되고 어떤 예외에서 안 되는지, <code>rollbackFor</code> 같은 설정은 무엇인지 알아야 예외를 설계할 수 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://jakarta.ee/specifications/bean-validation/3.0/apidocs/jakarta/validation/constraints/NotBlank.html">Jakarta Bean Validation 3.0: NotBlank</a></li>
<li><a href="https://jakarta.ee/specifications/bean-validation/3.0/apidocs/jakarta/validation/constraints/Size.html">Jakarta Bean Validation 3.0: Size</a></li>
<li><a href="https://jakarta.ee/specifications/bean-validation/3.0/apidocs/jakarta/validation/constraints/Min.html">Jakarta Bean Validation 3.0: Min</a></li>
<li><a href="https://jakarta.ee/specifications/bean-validation/3.0/apidocs/jakarta/validation/constraints/Positive.html">Jakarta Bean Validation 3.0: Positive</a></li>
<li><a href="https://docs.spring.io/spring-data/jpa/reference/repositories/query-keywords-reference.html">Spring Data JPA: Repository query keywords</a></li>
<li><a href="https://docs.spring.io/spring-data/commons/docs/current/api/org/springframework/data/repository/CrudRepository.html">Spring Data Commons: CrudRepository (API)</a></li>
</ul>
</section>
