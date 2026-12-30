---
layout: post
title: "로그를 모아 찾고 알림까지, Loki와 Slack"
date: 2026-12-24 20:00:00 +0900
categories: [개념]
area: spring
tags: [Loki, Grafana, Slack]
snippet: |
  {app="lms", level="ERROR"}
  {app="lms"} | json | userId="user-7"
look: new
---

Grafana 그래프에서 결제 실패가 갑자기 늘었다. 몇 건인지는 보인다. 그런데 **어느 결제가 왜 실패했는지**는 숫자에 없다. 그 답은 로그에 있다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>콘솔 로그는 흘러가 버린다. 수천 줄 속에서 한 사람의 요청만 골라 볼 수도 없다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>Spring 앱이 로그를 JSON으로 Loki에 보내고, Grafana에서 찾는다. 문제가 생기면 Slack으로 알린다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>메트릭</b>은 "얼마나", <b>로그</b>는 "왜, 어느 것"에 답한다. Prometheus는 숫자를 가지러 오고, Loki는 앱이 <b>보내 준</b> 로그를 받는다.</dd></div>
</dl>

## 로그는 왜 따로 모을까?

데이터는 종류마다 보관하는 곳이 다르다. 쓰는 방법이 다르기 때문이다.

<figure class="fig">
<div class="flow"><span class="node">Spring 앱 <small>주문, 회원 같은 업무 데이터</small></span><i class="ar">→</i><span class="node">MySQL <small>3306</small></span></div>
<div class="flow"><span class="node">Spring 앱 <small>요청 수, CPU 같은 숫자</small></span><i class="ar">→</i><span class="node">Prometheus <small>9090</small></span></div>
<div class="flow"><span class="node">Spring 앱 <small>무슨 일이 있었는지 적은 글</small></span><i class="ar">→</i><span class="node key">Loki <small>3100</small></span></div>
<figcaption>화살표는 <b>데이터가 가는 방향</b>이다. 숫자는 Prometheus가 가지러 오고, 로그는 앱이 직접 보낸다.</figcaption>
</figure>

로그를 MySQL 테이블에 넣으면 어떨까? `로그번호`, `로그내용` 두 칸을 만들고 문장을 저장했다고 하자.

<p class="code-file"><b>로그 테이블</b> <span>문장으로 저장했을 때</span></p>

```text
1 | 서비스 호출됨.. 매개변수 : 안녕
2 | 서비스 호출됨.. 매개변수 : 안녕
3 | 서비스 호출됨.. 매개변수 : 안녕하세요
```

"매개변수가 `안녕`인 것만" 찾으려니 막힌다. 값이 문장 속에 섞여 있어서 `안녕하세요`까지 걸린다. 그래서 값을 **이름표를 붙여 따로** 적는다.

<p class="code-file"><b>로그 한 줄</b> <span>이름(key)과 값(value)으로 나눴을 때</span></p>

```json
{ "des": "서비스 호출됨", "parameter": "안녕" }
```

이렇게 이름과 값으로 나눠 적는 것을 **구조화된 로그**라고 부른다. 이제 `parameter`가 정확히 `안녕`인 줄만 고를 수 있다.

<div class="tools">
<div class="tool"><p class="tool-name"><b>Loki</b><span class="on">서버 3100</span></p><dl>
<div><dt>무엇</dt><dd>로그를 모아 두는 서버. Prometheus가 숫자 창고라면 Loki는 <b>로그 창고</b>다.</dd></div>
<div><dt>왜</dt><dd>콘솔 로그는 창을 닫으면 사라지고, 서버가 여러 대면 하나씩 들어가 봐야 한다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>"어제 결제가 안 됐다는데 무슨 일이 있었지?" 지나간 기록을 찾을 때.</dd></div>
<div><dt>켜는 법</dt><dd>내려받은 실행 파일을 설정 파일과 함께 켠다. 화면은 없고 Grafana로 본다.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>loki4j</b><span>라이브러리</span></p><dl>
<div><dt>무엇</dt><dd>Spring 앱 안에 넣는 <b>배달원</b>. 로그를 Loki 주소로 보낸다.</dd></div>
<div><dt>왜</dt><dd>Loki는 스스로 가지러 오지 않는다. 누군가 보내 줘야 한다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>콘솔에만 찍던 로그를 코드 수정 없이 Loki에도 남기고 싶을 때.</dd></div>
<div><dt>켜는 법</dt><dd><code>build.gradle</code>에 <code>loki-logback-appender</code>를 넣는다.</dd></div>
</dl></div>
</div>

## 어떤 로그를 남길까?

전부 남기면 정작 볼 것이 묻힌다. 로그에는 중요도가 있고, 이것을 **레벨**이라고 부른다.

| 레벨 | 언제 쓰나 | 결제에서 보면 |
|---|---|---|
| `TRACE` | 아주 잘게 쪼갠 과정 | 메서드에 들어오고 나간 것까지 |
| `DEBUG` | 개발할 때 확인하는 값 | 결제사에 보낸 내용 |
| `INFO` | 정상적으로 일어난 일 | 결제 완료됨 |
| `WARN` | 예상한 실패. 많아지면 문제 | 결제사가 거절함 |
| `ERROR` | 우리 코드가 잘못됨. 사람이 고쳐야 함 | 서버가 500을 냄 |

아래로 갈수록 중요하다. 레벨을 하나 정하면 **그 레벨부터 아래 칸까지** 남는다.

<div class="note stuck"><b>TRACE를 "시스템이 주는 에러"로 알았다</b><p>수업 때 그렇게 적어 뒀는데 반대였다. <code>TRACE</code>는 에러가 아니라 <b>가장 덜 중요하고 가장 자세한</b> 기록이다. 에러는 <code>ERROR</code> 하나다.</p></div>

<p class="code-file"><b>application.yaml</b> <span>어느 레벨부터 남길지 정하는 설정 파일</span></p>

```yaml
logging:
  level:
    root: warn           # 라이브러리(Spring 등)는 경고부터
    com.wanted: info     # 우리 코드는 INFO부터
```

`root`까지 `info`로 열면 라이브러리 로그가 쏟아져 우리 로그가 묻힌다. 레벨이 곧 **쌓이는 양**이다.

<div class="note"><b>결제 실패는 ERROR 아닐까?</b><p>카드 한도가 넘쳐 결제사가 거절한 것이라면 우리 코드는 제대로 움직였다. 그래서 <code>WARN</code>이다. <code>ERROR</code>로 적으면 거절될 때마다 알림이 울리고, 진짜 서버 오류가 그 사이에 묻힌다.</p></div>

무엇을 남길지 정하기 어려우면 거꾸로 묻는다. **나중에 이 로그로 무엇을 알고 싶은가?** "어느 강좌에서 결제를 많이 포기하나"가 궁금하면 `courseId`가 있어야 한다.

## 앱의 로그를 Loki로 어떻게 보낼까?

<p class="code-file"><b>build.gradle</b> <span>로그를 Loki로 보내는 라이브러리</span></p>

```groovy
runtimeOnly 'com.github.loki4j:loki-logback-appender:2.1.1'
```

Spring Boot는 로그를 **Logback**이라는 라이브러리로 남긴다. 어디로 보낼지는 `src/main/resources/logback-spring.xml`에 적는다. 이 이름이면 Spring Boot가 알아서 찾아 읽는다.

<p class="code-file"><b>logback-spring.xml</b> <span>로그를 어디로, 어떤 모양으로 보낼지 적는 설정 파일</span></p>

```xml
<appender name="LOKI" class="com.github.loki4j.logback.Loki4jAppender">
    <http>
        <url>http://localhost:3100/loki/api/v1/push</url>
    </http>
    <batch>
        <timeoutMs>1000</timeoutMs>
    </batch>
    <labels>
        app = ${appName}
        instance = localhost:${managementPort}
        level = %level
    </labels>
    <message class="com.github.loki4j.logback.JsonLayout">
        <kvp><noPrefix>true</noPrefix></kvp>
        <mdc><noPrefix>true</noPrefix></mdc>
    </message>
</appender>

<root level="INFO">
    <appender-ref ref="CONSOLE"/>
    <appender-ref ref="LOKI"/>
</root>
```

appender는 로그를 내보내는 **출구**다. 콘솔이라는 출구 옆에 Loki라는 출구를 하나 더 만들었다.

| 부분 | 하는 일 | 없으면 |
|---|---|---|
| `url` | Loki의 주소 | 보낼 곳을 모른다 |
| `timeoutMs` | 1초마다 모아서 보낸다 | 기본값 60초라 Grafana에 늦게 보인다 |
| `labels` | 로그를 찾는 색인 | 앱과 레벨로 바로 고를 수 없다 |
| `message` | 본문을 JSON 한 줄로 만든다 | 값이 문장에 섞여 거르기 어렵다 |
| `appender-ref` | 만든 출구를 실제로 연결한다 | **설정만 있고 로그가 안 간다** |

<div class="note stuck"><b>출구를 만들었는데 로그가 안 간다</b><p><code>Appender named [LOKI] not referenced. Skipping further processing.</code></p><p>앱을 켤 때 나온 경고다. <code>appender</code>를 만들기만 하고 <code>root</code> 안에 <code>appender-ref</code>로 연결하지 않았다는 뜻이다. <code>&lt;appender-ref ref="LOKI"/&gt;</code> 한 줄을 넣으면 된다.</p></div>

이제 코드에서 값을 이름과 함께 적는다.

<p class="code-file"><b>PaymentService.java</b> <span>결제가 끝났을 때 남기는 로그</span></p>

```java
String event = approved ? "결제 완료됨" : "결제 실패됨";

log.atLevel(approved ? Level.INFO : Level.WARN)
        .addKeyValue("event", event)
        .addKeyValue("paymentId", paymentId)
        .addKeyValue("courseId", enrollment.getCourseId())
        .addKeyValue("amount", payment.getAmount())
        .log("[결제] {} - paymentId={}", event, paymentId);
```

`log.info("...")`는 문장 하나만 남긴다. `addKeyValue`는 값을 **따로 떼어** JSON 칸으로 만든다. 이름은 어디서나 같게 쓴다. 한쪽은 `courseId`, 다른 쪽은 `course_id`면 한 번에 찾을 수 없다.

### Loki를 켠다

<ol class="steps">
<li><b>내려받는다</b><span>GitHub <code>grafana/loki</code>의 Releases에서 Windows는 <code>loki-windows-amd64.exe.zip</code>을 고른다.</span></li>
<li><b>압축을 푼다</b><span>수업에서는 <code>C:\dev</code>에 뒀다.</span></li>
<li><b>설정 파일과 함께 켠다</b><span>터미널에서 실행 파일 뒤에 <code>--config.file=</code>로 설정 파일 위치를 알려 준다.</span></li>
<li><b>확인한다</b><span><code>localhost:3100/ready</code>를 열어 <code>ready</code>가 나오면 끝이다. 켠 직후에는 <code>Ingester not ready</code>가 잠깐 나온다.</span></li>
</ol>

<p class="code-file"><b>터미널</b> <span>loki-config.yaml이 있는 폴더에서 실행한다</span></p>

```powershell
C:\dev\loki-windows-amd64.exe --config.file=loki-config.yaml
```

다른 폴더에서 켜면 파일 이름만으로는 못 찾는다. IntelliJ에서 파일을 오른쪽 클릭해 **절대 경로**를 복사해 넣는다.

<div class="note stuck"><b>두 번 켰더니 바로 꺼졌다</b><p><code>listen tcp :3100: bind: Only one usage of each socket address (protocol/network address/port) is normally permitted.</code></p><p>IntelliJ 터미널에 Loki가 이미 켜져 있는데 cmd에서 또 켰다. 포트 하나는 한 프로그램만 쓸 수 있다. 긴 에러 중에 <b>첫 줄의 <code>:3100</code>과 <code>Only one usage</code></b> 만 보면 된다. 한쪽만 남기고 끈다.</p></div>

<div class="note"><b>로그는 언제 지울까?</b><p>로그는 계속 쌓여 디스크를 채운다. 며칠만 두고 지우는 기간을 정해야 한다. Loki는 보관 기간을 <b>따로 설정하지 않으면 지우지 않는다.</b></p></div>

## Grafana에서 어떻게 찾을까?

`Connections` → `Data sources` → `Add new data source`에서 Loki를 고르고 주소에 `http://localhost:3100`을 적는다. 만들어 둔 대시보드가 있으면 `Import dashboard`에서 JSON을 올리고 데이터소스로 Loki를 고른다.

로그는 LogQL이라는 말로 찾는다. **라벨로 좁히고, 본문 값으로 거른다.**

<p class="code-file"><b>LogQL</b> <span>Explore 화면에 적는 질문</span></p>

```text
{app="lms", level="ERROR"}                에러만 보여 줘
{app="lms"} | json | userId="user-7"      이 사람이 한 일만 보여 줘
{app="lms"} | json | paymentId="2"        2번 결제만 보여 줘
```

중괄호 안이 **라벨**이다. 도서관의 서가 번호와 같다. 서가로 먼저 가고, 그 안에서 책을 펼쳐 본다. 다만 서가가 책보다 많아지면 오히려 찾기 힘들다.

<figure class="fig">
<div class="cards n2">
<div class="card pick"><h4>라벨로 쓴다</h4><p><code>app</code>, <code>instance</code>, <code>level</code></p><ul class="chk"><li class="y">값의 종류가 몇 개뿐이다</li><li class="y"><code>level</code>은 다섯 개다</li></ul></div>
<div class="card"><h4>본문(JSON)에 둔다</h4><p><code>paymentId</code>, <code>userId</code>, <code>requestId</code></p><ul class="chk"><li>라벨로 쓰면 값마다 묶음이 새로 생긴다</li><li>결제가 만 건이면 묶음도 만 개다</li></ul></div>
</div>
<figcaption>Loki는 라벨 값이 같은 로그끼리 묶어 저장한다. 묶음이 너무 많으면 느려진다.</figcaption>
</figure>

## 한 요청의 로그만 어떻게 모을까?

여러 사람이 동시에 결제하면 로그가 뒤섞인다. 그래서 요청이 들어올 때 **번호표**를 하나 준다. 이 번호표를 보관하는 곳이 MDC(Mapped Diagnostic Context)다. 한 번 넣어 두면 그 요청의 모든 로그에 저절로 붙는다.

<p class="code-file"><b>UserContextInterceptor.java</b> <span>요청이 들어올 때 붙이고, 끝나면 뗀다</span></p>

```java
public boolean preHandle(...) {
    MDC.put("requestId", UUID.randomUUID().toString());
    MDC.put("userId", currentUserId(request));      // 이름, 이메일은 넣지 않는다
    return true;
}

public void afterCompletion(...) {
    MDC.remove("requestId");
    MDC.remove("userId");
}
```

스레드는 요청이 끝나면 **다음 손님에게 다시 쓰인다.** 떼지 않으면 앞사람의 번호표가 남아, 남이 한 일로 기록된다.

### @Async로 넘기면 번호표가 사라진다

MDC는 스레드마다 따로 있다. [@Async로 일을 맡기면]({{ site.baseurl }}{% post_url 2026-12-18-spring-async-retry %}) 다른 스레드가 일하니 번호표가 비어 있다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>그냥 넘기면</small><div class="flow down"><span class="node">요청 스레드 <small>requestId 있음</small></span><i class="ar">↓</i><span class="node off">@Async 스레드 <small>requestId 없음</small></span></div><span class="big bad">결제 결과를 이 요청과 이을 수 없다</span></div>
<div class="pane good"><small>복사해서 넘기면</small><div class="flow down"><span class="node key">요청 스레드 <small>requestId 있음</small></span><i class="ar">복사 ↓</i><span class="node key">@Async 스레드 <small>같은 requestId</small></span></div><span class="big ok">신청부터 결제 결과까지 한 번에 보인다</span></div>
</div>
</figure>

<p class="code-file"><b>UserContextInterceptor.java</b> <span>일을 넘길 때 번호표도 복사한다</span></p>

```java
@Bean
public TaskDecorator mdcTaskDecorator() {
    return task -> {
        Map<String, String> mdc = MDC.getCopyOfContextMap();  // ① 요청 스레드에서 복사
        return () -> {
            if (mdc != null) {
                MDC.setContextMap(mdc);                       // ② 새 스레드에 넣기
            }
            try {
                task.run();                                   // ③ 맡긴 일 하기
            } finally {
                MDC.clear();                                  // ④ 끝나면 비우기
            }
        };
    };
}
```

①은 아직 요청 스레드에서 실행되고, ②부터는 새 스레드에서 실행된다. 복사를 안쪽 `() ->`에서 하면 이미 비어 있는 것을 복사하게 된다.

## 문제가 생기면 누가 알려 줄까?

로그를 모아도 **보고 있지 않으면** 모른다. 그래서 Grafana가 대신 지켜보다가 Slack으로 알린다.

<figure class="fig">
<div class="flow"><span class="node">Loki <small>최근 5분 ERROR 수</small></span><i class="ar">→</i><span class="node key">Alert rule <small>1건이라도 있나?</small></span><i class="ar">→</i><span class="node">Policy <small>언제, 누구에게</small></span><i class="ar">→</i><span class="node key">Contact point <small>Slack</small></span></div>
<figcaption>Grafana의 <code>Alerting</code> 메뉴에 이 이름들이 그대로 있다.</figcaption>
</figure>

<ol class="steps">
<li><b>받을 곳을 만든다</b><span><code>Notification configuration</code> → <code>Contact points</code>에서 Slack을 고르고 Webhook URL을 붙여 넣는다. <code>Test</code>로 확인한다.</span></li>
<li><b>메시지 모양을 정한다</b><span><code>Templates</code>에서 새 템플릿을 만들고, 받을 곳의 <code>Title</code>과 <code>Text Body</code>에서 불러온다.</span></li>
<li><b>보내는 간격을 정한다</b><span><code>Notification policies</code>의 <code>Timing options</code>에서 정한다.</span></li>
</ol>

Webhook URL은 "이 주소로 보내면 Slack 채널에 글이 올라간다"는 주소다.

<div class="note"><b>Webhook URL은 비밀번호처럼 다룬다</b><p>주소를 아는 사람은 <b>누구나</b> 그 채널에 글을 올릴 수 있다. GitHub나 블로그, 캡처 화면에 남기지 않는다. 새어 나갔으면 Slack에서 지우고 새로 만든다.</p></div>

{% raw %}

<p class="code-file"><b>Title과 Text Body</b> <span>만들어 둔 템플릿을 불러온다</span></p>

```text
{{ template "lms.slack.title" . }}
{{ template "lms.slack.text" . }}
```

{% endraw %}

템플릿에는 받은 사람이 바로 움직일 수 있는 것을 담는다. 얼마나 급한지, 언제부터인지, 지금 값, 대시보드 링크다. 정상으로 돌아왔을 때도 알려 준다.

| 간격 | 뜻 | 기본값 | 수업에서 |
|---|---|---|---|
| Group wait | 첫 알림 전에 잠깐 모으는 시간 | 30초 | 10초 |
| Group interval | 묶음에 변화가 생겼을 때 다시 알리는 간격 | 5분 | 1분 |
| Repeat interval | 그대로일 때 또 알리는 간격 | 4시간 | 5분 |

짧게 잡으면 연습할 때 바로 확인할 수 있다. 하지만 계속 켜 둘 서비스에서 5분마다 같은 알림이 오면 결국 안 보게 된다.

<div class="choose"><b>이럴 때는 무엇부터 볼까</b><ul>
<li><span>얼마나 많이 실패했나</span><b>메트릭(Prometheus)</b></li>
<li><span>왜, 어느 결제가 실패했나</span><b>로그(Loki)</b></li>
<li><span>그 결제를 한 사람이 누구인가</span><b>DB(MySQL)</b></li>
<li><span>안 보고 있을 때도 알아야 한다</span><b>알림(Slack)</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>로그는 쌓는 것보다 <b>다시 찾는 것</b>이 일이다. 찾을 수 있게 레벨, 이름, 번호표를 붙인다.</p>
<ol>
<li><span>값이 문장에 섞여 못 거른다</span><b><code>addKeyValue</code>로 JSON 칸을 만든다</b></li>
<li><span>볼 것이 묻힌다</span><b>사람이 고칠 것만 <code>ERROR</code>로 적는다</b></li>
<li><span>여러 요청이 뒤섞인다</span><b>MDC에 <code>requestId</code>를 넣고, 끝나면 뺀다</b></li>
<li><span>보고 있지 않으면 모른다</span><b>Grafana가 Slack으로 알린다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>정원이 차서 수강 신청을 거절했다. ERROR로 남겨야 할까?</span></summary><p>아니다. 서버는 규칙대로 움직였다. ERROR로 남기면 고칠 것이 없는데 알림이 울린다.</p></details>
<details><summary><span><code>userId</code>를 라벨로 쓰면 왜 안 좋을까?</span></summary><p>사람 수만큼 묶음이 생겨 Loki가 느려진다. 본문에 두고 <code>| json | userId="..."</code>로 거른다.</p></details>
<details><summary><span><code>MDC.remove</code>를 빠뜨리면?</span></summary><p>같은 스레드를 쓰는 다음 요청의 로그에 앞사람의 <code>userId</code>가 남을 수 있다.</p></details>
</div>

지금까지는 앱 **밖에서** 지켜보는 방법이었다. 다음에는 앱 **안의** 코드를 어떻게 나눠야 고치기 쉬운지 본다. [클린 아키텍처]({{ site.baseurl }}{% post_url 2026-12-28-clean-architecture-port-adapter %})로 이어진다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>보관 기간(retention)</b>: 로그를 며칠 두고 지울지 정한다. 정하지 않으면 디스크가 찬다.</li>
<li><b>분산 추적(tracing)</b>: 서버가 여러 대일 때 요청 하나가 어디서 느려졌는지 따라간다. <code>requestId</code>를 서버 사이로 넓힌 것과 비슷하다.</li>
<li><b>SLO</b>: "결제 성공률 90% 이상" 같은 약속이다. 알림을 언제 울릴지 정하는 기준이 된다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://grafana.com/docs/loki/latest/get-started/labels/">Loki 라벨</a></li>
<li><a href="https://grafana.com/docs/loki/latest/query/">LogQL</a></li>
<li><a href="https://grafana.com/docs/loki/latest/operations/storage/retention/">Loki 보관 기간</a></li>
<li><a href="https://loki4j.github.io/loki-logback-appender/">loki4j</a></li>
<li><a href="https://logback.qos.ch/manual/mdc.html">Logback MDC</a></li>
<li><a href="https://grafana.com/docs/grafana/latest/alerting/">Grafana Alerting</a></li>
</ul>
</section>
