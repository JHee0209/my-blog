---
layout: post
title: "Spring Security 로그인으로 배운 인증·인가·세션"
date: 2026-11-06 20:00:00 +0900
categories: [개념]
area: spring
tags: [Spring, Security, BCrypt, Session, Token]
snippet: |
  if (exception instanceof BadCredentialsException) {
      memberService.incrementLoginFailCount(username);
  } else if (exception instanceof LockedException) {
      errorMessage = "계정이 잠겨있습니다. 관리자에게 문의하세요.";
  }
look: new
---

`build.gradle`에 Security 한 줄을 넣고 실행했더니 첫 화면이 사라지고 로그인 창이 떴다. 고장이 아니라 **모든 문을 잠그고 시작하는 것**이 기본이다. 이제 문을 하나씩 열어 줘야 한다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>컨트롤러마다 "로그인했나? 권한이 있나?"를 <code>if</code>로 넣으면 <b>한 곳만 빠뜨려도</b> 뚫린다. Security는 컨트롤러 앞에서 한 번에 검사한다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>SecurityConfig</code>에 어느 주소를 누구에게 열지 적고, 회원을 찾아 오는 <code>AuthService</code>를 만든다. 비밀번호 비교는 Security가 한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>인증</b>은 "누구인가", <b>인가</b>는 "이걸 해도 되는가"다. <b>세션</b>은 로그인 정보를 서버가, <b>토큰</b>은 사용자가 들고 있다.</dd></div>
</dl>

## 인증과 인가는 뭐가 다를까?

<figure class="fig">
<div class="cards n2">
<div class="card"><h4>인증</h4><p>"당신은 <b>누구</b>인가요?" 공항에서 여권을 확인하는 것. 막히면 <b>로그인 화면</b>으로 간다.</p></div>
<div class="card pick"><h4>인가</h4><p>"여기 <b>들어가도 되는</b> 사람인가요?" 탑승권으로 라운지에 들어갈 수 있는지 보는 것. 막히면 <b>403</b>이 나온다.</p></div>
</div>
</figure>

관리자 화면 `/admin/logs`에 들어가 보면 차이가 보인다.

| 누가 들어왔나 | 결과 | 막은 것 |
|---|---|---|
| 로그인 안 한 사람 | 로그인 화면으로 | 인증 |
| 로그인한 일반 회원 | 403 | 인가 |
| 로그인한 관리자 | 화면이 보인다 | 둘 다 통과 |

누구인지 알아야 권한을 볼 수 있으니 **항상 인증이 먼저**다.

## 세션과 토큰은 뭐가 다를까?

수업 노트에 "두 개 개념 모르겠음"이라고 적어 둔 부분이다. 문제부터 보니 이해가 됐다.

**서버는 기억을 못 한다.** 1초 전에 로그인한 사람이 다시 와도 누군지 모른다. 그래서 "로그인했다"는 사실을 어딘가에 남겨야 한다. **어디에 남기느냐**가 둘의 차이다.

<figure class="fig">
<div class="duo">
<div class="pane good"><small>세션: 서버가 적어 둔다</small><div class="flow"><span class="node">서버의 장부 <small>7번은 김철수</small></span><i class="ar">↔</i><span class="node">브라우저 <small>번호표 7</small></span></div><ul class="chk"><li class="y">번호표에는 이름이 없다</li><li class="y">장부에서 지우면 바로 로그아웃</li></ul></div>
<div class="pane"><small>토큰: 사용자가 들고 다닌다</small><div class="flow"><span class="node">서버 <small>도장이 진짜인지만 본다</small></span><i class="ar">↔</i><span class="node">브라우저 <small>김철수라고 적힌 증명서</small></span></div><ul class="chk"><li class="y">서버는 아무것도 적어 두지 않는다</li><li class="y">유효 기간이 끝날 때까지 쓸 수 있다</li></ul></div>
</div>
</figure>

| | 세션 | 토큰 |
|---|---|---|
| 요청이 오면 | 번호로 장부를 **찾는다** | 도장(서명)을 **확인한다** |
| 강제 로그아웃 | 쉽다 | 어렵다 |
| 서버를 여러 대로 늘리면 | 장부를 나눠 봐야 한다 | 그대로 늘리면 된다 |

<div class="choose"><b>세션과 토큰, 언제 무엇을 쓸까</b><ul>
<li><span>서버가 HTML까지 만들어 주는 사이트(Thymeleaf)</span><b>세션</b></li>
<li><span>화면과 서버가 따로 있거나 앱에서도 쓸 때</span><b>토큰</b></li>
<li><span>문제가 생긴 계정을 바로 내보내야 할 때</span><b>세션</b></li>
</ul></div>

이 프로젝트는 Thymeleaf로 화면까지 만드니 세션을 쓴다. 꼭 그래야 하는 것은 아니고 잘 어울리는 조합이다.

<div class="note"><b>세션을 쓰면 쿠키는 안 쓸까?</b><p>쓴다. <b>번호표를 담아 나르는 것</b>이 <a href="{{ site.baseurl }}{% post_url 2026-10-23-servlet-cookie-session-filter %}">쿠키</a>다. 로그인한 뒤 개발자 도구의 쿠키를 보면 <code>JSESSIONID</code>가 있다. 이것이 번호표다.</p><p>토큰의 내용은 <b>누구나 읽을 수 있다</b>. 도장은 고치지 못하게 막을 뿐 숨겨 주지 않는다. 비밀번호를 넣으면 안 된다.</p></div>

## 어느 문을 누구에게 열까?

<p class="code-file"><b>SecurityConfig.java</b> <span>보안 규칙을 모아 둔 설정 클래스</span></p>

```java
http.authorizeHttpRequests(auth -> {
    auth.requestMatchers("/", "/auth/login", "/user/signup", "/auth/fail").permitAll();   // 누구나
    auth.requestMatchers("/admin/**").hasAnyAuthority("ADMIN");                           // 관리자만
    auth.requestMatchers("/user/**").hasAnyAuthority("USER", "ADMIN");                    // 회원만
    auth.anyRequest().authenticated();                                                    // 나머지는 로그인하면
});
```

**위에서부터 보고 먼저 맞는 규칙**을 쓴다. `/user/signup`은 셋째 줄에도 맞지만 첫 줄에서 이미 열렸다. 순서를 바꾸면 회원가입 화면에 들어가려고 로그인을 해야 한다.

수업 코드는 `/admin/*`였는데 `*` 하나는 **한 칸**만 맞는다. `/admin/logs/1`은 관리자가 아니어도 로그인만 하면 들어간다. 그래서 `/**`로 적었다.

<div class="note stuck"><b>버튼을 숨기는 것은 보안이 아니다</b><p>일반 회원에게 "관리자" 버튼을 안 보여 줄 수 있다(<code>sec:authorize</code>). 하지만 주소를 직접 치면 요청은 간다. 막는 일은 <code>SecurityConfig</code>가 해야 한다.</p></div>

## 비밀번호는 왜 갈아서 저장할까?

그대로 저장하면 DB가 새는 순간 모두의 비밀번호가 드러난다. **BCrypt**는 비밀번호를 믹서에 간다. 다시 되돌릴 수 없다.

<figure class="fig">
<div class="flow"><span class="node">1234</span><span class="node key">솔트 <small>매번 다른 양념</small></span><i class="ar">→</i><span class="node">BCrypt</span><i class="ar">→</i><span class="node">$2a$10$N9qo…</span></div>
<figcaption>같은 1234라도 양념이 달라서 결과가 매번 다르다. 한 사람 것을 알아내도 다른 사람 것은 모른다.</figcaption>
</figure>

<p class="code-file"><b>MemberService.java</b> <span>회원가입</span></p>

```java
User user = User.create(
        signupDTO.getUserId(),
        signupDTO.getUserName(),
        encoder.encode(signupDTO.getUserPass()),     // 갈아서 넣는다
        signupDTO.getRole());
```

**되돌릴 수 없는데 로그인은 어떻게 할까?** 결과 안에 양념이 함께 적혀 있다. 로그인할 때 입력한 값을 같은 양념으로 갈아서 **결과끼리 비교**한다. 이것이 `matches`다.

일부러 느리게 만든 것도 이유가 있다. 한 번 로그인할 때는 티가 안 나지만, 하나씩 다 넣어 보려는 공격은 아주 오래 걸린다.

## 로그인하는 컨트롤러가 왜 없을까?

`POST /auth/login`을 받는 메서드를 한참 찾았는데 없었다. Security의 **필터가 컨트롤러 앞에서** 가로챈다.

<figure class="fig">
<div class="flow"><span class="node">로그인 폼</span><i class="ar">→</i><span class="node key">Security 필터</span><i class="ar">→</i><span class="node">AuthService <small>회원 찾기</small></span><i class="ar">→</i><span class="node key">Security <small>비밀번호 비교</small></span><i class="ar">→</i><span class="node">세션에 저장</span></div>
<figcaption>색칠한 부분은 Security가 한다. 우리가 만드는 것은 회원을 찾아 오는 일뿐이다.</figcaption>
</figure>

<p class="code-file"><b>SecurityConfig.java</b> <span>로그인 폼 설정</span></p>

```java
http.formLogin(login -> {
    login.loginPage("/auth/login");
    login.usernameParameter("user");            // <input name="user">
    login.passwordParameter("pass");            // <input name="pass">
    login.successHandler(authSuccessHandler);   // 성공하면
    login.failureHandler(authFailHandler);      // 실패하면
});
```

<div class="note stuck"><b>이름이 다르면 로그인이 안 된다</b><p>설정에 적은 <code>"user"</code>, <code>"pass"</code>와 화면 <code>input</code>의 <code>name</code>이 <b>같아야</b> 한다. 필터가 그 이름으로 값을 꺼내기 때문이다.</p></div>

### 회원을 찾아 오는 일

<p class="code-file"><b>AuthService.java</b> <span>아이디로 회원 찾기</span></p>

```java
@Service
@RequiredArgsConstructor
public class AuthService implements UserDetailsService {
    private final MemberService memberService;

    @Override
    public UserDetails loadUserByUsername(String username) {
        LoginUserDTO loginUser = memberService.findByUsername(username);
        if (loginUser == null) {
            throw new UsernameNotFoundException("회원정보가 존재하지 않습니다!");
        }
        return new AuthDetails(loginUser);      // 출입증에 담아 돌려준다
    }
}
```

**왜 그냥 회원을 돌려주지 않고 `AuthDetails`에 담을까?** Security는 우리 회원 클래스를 모른다. 대신 `UserDetails`라는 질문지를 정해 두었다. `AuthDetails`는 그 질문에 답하는 **출입증**이다.

| Security가 묻는 것 | 우리가 답하는 것 |
|---|---|
| `getUsername()` | 아이디 |
| `getPassword()` | DB에 있는 갈린 비밀번호 |
| `getAuthorities()` | 권한 목록. 여러 개일 수 있다 |
| `isAccountNonLocked()` | `!잠겼나` |

마지막이 헷갈렸다. 질문이 "**안** 잠겼나요?"라서 DB의 "잠겼나" 값을 뒤집어 답해야 한다. 잠긴 계정이면 `false`다.

이 출입증이 세션에 들어간다. 그래서 다음 요청부터 누구인지, 권한이 무엇인지 알 수 있다.

## 다섯 번 틀리면 잠근다

성공했을 때와 실패했을 때 할 일은 **핸들러**에 적는다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>성공 핸들러</small><div class="flow down"><span class="node">실패 횟수를 0으로</span><i class="ar">↓</i><span class="node">로그 저장</span><i class="ar">↓</i><span class="node">화면 이동</span></div></div>
<div class="pane"><small>실패 핸들러</small><div class="flow down"><span class="node">이유 확인</span><i class="ar">↓</i><span class="node">실패 횟수 +1</span><i class="ar">↓</i><span class="node">로그 저장</span><i class="ar">↓</i><span class="node">안내 화면</span></div></div>
</div>
</figure>

<p class="code-file"><b>User.java</b> <span>잠그는 규칙은 회원이 갖고 있다</span></p>

```java
public void increaseLoginFailCount() {
    this.loginFailCount++;
    if (this.loginFailCount >= 5) {
        this.isAccountLocked = true;
    }
}
```

| 시도 | 넣은 비밀번호 | 결과 |
|---|---|---|
| 1~4번째 | 틀림 | 횟수가 올라간다 |
| 5번째 | 틀림 | 횟수가 5가 되고 **잠긴다** |
| 6번째 | **맞음** | 그래도 막힌다 |

맞게 넣어도 막히는 이유는 Security가 비밀번호보다 **잠겼는지를 먼저** 보기 때문이다.

<div class="note"><b>아이디가 틀렸는지, 비밀번호가 틀렸는지 알려 줘도 될까?</b><p>"없는 아이디입니다"라고 알려 주면 공격하는 사람이 <b>있는 아이디를 골라낼 수 있다</b>. 그래서 Security는 기본으로 두 경우를 같은 예외(<code>BadCredentialsException</code>)로 바꾼다. 안내 문구도 "아이디가 없거나 비밀번호가 다릅니다"로 똑같이 한다.</p></div>

## 로그아웃과 나머지 설정

| 설정 | 하는 일 |
|---|---|
| `logout` | 장부(세션)를 지우고 쿠키도 지운다 |
| `rememberMe` | 브라우저를 껐다 켜도 정한 시간 동안 로그인을 유지한다 |
| `maximumSessions(1)` | 한 계정은 한 곳에서만. 다른 곳에서 로그인하면 먼저 것이 끊긴다 |
| `csrf` | 다른 사이트가 내 로그인 상태를 몰래 쓰지 못하게 막는다 |

<div class="note stuck"><b>csrf는 끄지 않는 편이 맞다</b><p>수업에서는 배우는 동안 <code>csrf</code>를 껐다. 하지만 세션은 브라우저가 번호표를 <b>자동으로</b> 붙여 보낸다. 다른 사이트에 숨겨 둔 버튼을 눌러도 내 번호표가 함께 간다. 그래서 세션을 쓰는 실제 서비스에서는 켜 둔다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>문 앞에서 <b>누구인지(인증)</b> 보고, <b>들어가도 되는지(인가)</b> 본다.</p>
<ol>
<li><span>컨트롤러마다 로그인을 확인한다</span><b><code>SecurityConfig</code>에 주소별로 한 번만 적는다</b></li>
<li><span>서버가 누구인지 기억하지 못한다</span><b>세션에 적고 번호표를 준다</b></li>
<li><span>DB가 새면 비밀번호가 드러난다</span><b>BCrypt로 갈아서 저장한다</b></li>
<li><span>비밀번호를 끝없이 넣어 본다</span><b>실패 횟수를 세고 5번이면 잠근다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>로그인한 회원이 관리자 화면에서 403을 봤다. 인증 문제일까, 인가 문제일까?</span></summary><p>인가 문제다. 누구인지는 확인됐지만 권한이 없다.</p></details>
<details><summary><span><code>POST /auth/login</code>을 받는 컨트롤러가 없는데 로그인이 되는 이유는?</span></summary><p>Security 필터가 컨트롤러에 가기 전에 가로채서 처리한다.</p></details>
<details><summary><span>BCrypt는 되돌릴 수 없는데 비밀번호가 맞는지 어떻게 알까?</span></summary><p>입력한 값을 같은 솔트로 갈아서 저장된 결과와 비교한다.</p></details>
<details><summary><span>세션과 토큰을 한 문장으로 나눈다면?</span></summary><p>로그인 정보를 서버가 들고 있으면 세션, 사용자가 들고 있으면 토큰이다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>Security 필터 체인의 구조</b>: 요청이 어떤 필터들을 어떤 순서로 지나가는지 알면 5절의 <code>SecurityFilterChain</code>이 더 잘 보인다.</li>
<li><b><code>SecurityContext</code>와 <code>SecurityContextHolder</code></b>: 로그인한 사용자 정보가 세션 안 어디에 담기는지, 컨트롤러가 아닌 곳에서 현재 사용자를 어떻게 꺼내는지 알 수 있다.</li>
<li><b>CSRF와 세션 고정 공격(Session Fixation)</b>: 11절에서 끈 CSRF가 정확히 어떻게 막히는지, 로그인 전후로 세션 ID를 바꾸는 이유를 알 수 있다.</li>
<li><b>JWT와 토큰 방식</b>: 3절에서 비교만 해 본 토큰 방식을 직접 구현해 보면 두 방식의 차이가 선명해진다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.spring.io/spring-security/reference/6.0.2/features/integrations/cryptography.html">Spring Security Reference: Spring Security Crypto Module (BCryptPasswordEncoder)</a></li>
<li><a href="https://docs.spring.io/spring-security/site/apidocs/org/springframework/security/authentication/dao/AbstractUserDetailsAuthenticationProvider.html">Spring Security API: AbstractUserDetailsAuthenticationProvider</a></li>
<li><a href="https://docs.spring.io/spring-security/site/apidocs/org/springframework/security/authentication/dao/DaoAuthenticationProvider.html">Spring Security API: DaoAuthenticationProvider</a></li>
<li><a href="https://www.baeldung.com/spring-security-redirect-login">Baeldung: Redirect to the Previously Requested URL after Login</a></li>
<li><a href="https://github.com/spring-projects/spring-security/issues/15036">Spring Security GitHub: SessionRegistryImpl과 equals/hashCode 관련 이슈 #15036</a></li>
</ul>
</section>
