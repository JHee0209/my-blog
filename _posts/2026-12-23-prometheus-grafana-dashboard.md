---
layout: post
title: "숫자를 모아 그래프로, Prometheus와 Grafana"
date: 2026-12-23 20:00:00 +0900
categories: [개념]
area: spring
tags: [Prometheus, Grafana, k6]
snippet: |
  rate(
    http_server_requests_seconds_count[1m]
  )
look: new
---

`/actuator/metrics`를 열면 숫자가 나온다. 그런데 이 숫자가 많은 건지 적은 건지 모르겠다. 어제는 몇이었을까? **모아 두지 않으면** 비교할 수 없다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>Actuator는 <b>지금 값</b>만 안다. 서버를 끄면 사라지고, 글자로만 나와 한눈에 안 들어온다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>Prometheus가 앱에 정해진 간격으로 들러 숫자를 모으고, Grafana가 그것을 그래프로 그린다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>Actuator</b>는 내 앱 안에 넣는 <b>라이브러리</b>, <b>Prometheus</b>와 <b>Grafana</b>는 따로 설치해서 켜 두는 <b>서버</b>다.</dd></div>
</dl>

## 각각 어떤 프로그램일까?

MySQL을 떠올리면 쉽다. MySQL은 내가 만든 Spring 앱과 **따로 설치하고 따로 켜 두는 서버**다. 앱은 `3306`번으로 말을 건다. Prometheus와 Grafana도 똑같다. 남이 만들어 둔 서버를 내려받아 켜는 것이다.

<div class="tools">
<div class="tool"><p class="tool-name"><b>Actuator</b><span>라이브러리</span></p><dl>
<div><dt>무엇</dt><dd>내 Spring 앱 <b>안에</b> 넣는 계기판. 혼자서는 켜지지 않는다.</dd></div>
<div><dt>왜</dt><dd>앱 안에서 무슨 일이 있는지 밖에서는 안 보인다. 요청 수, 메모리 같은 값을 주소로 내놓게 한다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>"서버가 켜져 있긴 한데 정말 잘 돌고 있나?" 지금 상태를 확인할 때.</dd></div>
<div><dt>켜는 법</dt><dd><code>build.gradle</code>에 넣고 앱을 켠다.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>Prometheus</b><span class="on">서버 9090</span></p><dl>
<div><dt>무엇</dt><dd>숫자를 모아 두는 서버. <b>숫자 전용 DB</b>에 가깝다.</dd></div>
<div><dt>왜</dt><dd>Actuator는 지금 값만 안다. 15초마다 가져와 시간과 함께 적어 두면 어제와 비교할 수 있다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>"어젯밤 10시에 왜 느렸지?" 지나간 시간의 숫자가 필요할 때.</dd></div>
<div><dt>켜는 법</dt><dd>내려받아 실행하고 <code>localhost:9090</code>을 연다.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>Grafana</b><span class="on">서버 3000</span></p><dl>
<div><dt>무엇</dt><dd>그래프를 보여 주는 <b>웹사이트</b>. 숫자는 Prometheus에 물어본다.</dd></div>
<div><dt>왜</dt><dd>Prometheus에도 간단한 그래프가 있지만, 여러 그래프를 한 화면에 모아 늘 보기는 불편하다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>CPU, 요청 수, 에러를 <b>한 화면에</b> 띄워 두고 팀이 함께 볼 때.</dd></div>
<div><dt>켜는 법</dt><dd>설치해서 실행하고 <code>localhost:3000</code>을 연다.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>k6</b><span>명령어 도구</span></p><dl>
<div><dt>무엇</dt><dd>가짜 사용자를 만들어 요청을 보내는 도구. 끝나면 스스로 꺼진다.</dd></div>
<div><dt>왜</dt><dd>혼자 눌러 보면 늘 빠르다. 여러 명이 한꺼번에 올 때도 괜찮은지는 알 수 없다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>수강 신청처럼 <b>사람이 몰릴 기능</b>을 내놓기 전에.</dd></div>
<div><dt>켜는 법</dt><dd>터미널에서 <code>k6 run 파일</code>을 친다.</dd></div>
</dl></div>
</div>

모두 필요한 것은 아니다. 혼자 만드는 작은 앱이면 Actuator로 충분하다. **계속 켜 두고 여러 사람이 쓰는 서비스**가 되면 Prometheus와 Grafana를 붙인다.

<div class="note"><b>서버인지 어떻게 구분할까?</b><p><b>켜 둔 채로 요청을 기다리면</b> 서버다. 그래서 찾아갈 번호(포트)가 있다. Prometheus는 9090, Grafana는 3000이다. 라이브러리인 Actuator는 자기 번호가 없고, 내 앱의 8080을 같이 쓴다.</p></div>

| 이미 아는 것 | 비슷한 것 | 다른 점 |
|---|---|---|
| MySQL | Prometheus | MySQL에는 앱이 **넣어 준다**. Prometheus는 **직접 가지러 간다** |
| MySQL Workbench | Grafana | Workbench는 표로, Grafana는 **그래프로** 보여 준다. 브라우저로 연다 |
| Lombok | Actuator | 둘 다 `build.gradle`에 넣는 라이브러리다. 하는 일만 다르다 |

## 숫자는 어떻게 옮겨 다닐까?

<figure class="fig">
<div class="flow"><span class="node key">Prometheus <small>9090 · 15초마다 들른다</small></span><i class="ar">→</i><span class="node">Spring 앱 + Actuator <small>8080 · 숫자를 내놓는다</small></span></div>
<div class="flow"><span class="node">브라우저 <small>내가 보는 화면</small></span><i class="ar">→</i><span class="node key">Grafana <small>3000 · 그래프로 그린다</small></span><i class="ar">→</i><span class="node key">Prometheus <small>9090 · 저장한 숫자를 준다</small></span></div>
<figcaption>화살표는 <b>물어보는 방향</b>이다. 숫자는 그 대답으로 돌아온다. 앱이 먼저 보내는 것이 아니다.</figcaption>
</figure>

검침원이 집마다 들러 계량기를 읽고(Prometheus), 사무실에서 한 달 치를 그래프로 그리는(Grafana) 것과 같다.

<div class="note"><b>DB에 숫자를 쌓으면 안 될까?</b><p>"메뉴 조회가 하루 몇 번인가"를 알려고 조회할 때마다 DB에 +1을 할 수도 있다. 하지만 조회 100번에 <b>DB에도 100번</b> 더 다녀와야 한다. 지켜보는 일이 서비스를 느리게 만든다.</p><p>메트릭은 메모리에서 +1만 하고, 가져가는 일은 Prometheus가 몰아서 한다.</p></div>

## 앱이 숫자를 내놓는다

<p class="code-file"><b>build.gradle</b> <span>Prometheus가 읽는 모양으로 바꿔 준다</span></p>

```groovy
runtimeOnly 'io.micrometer:micrometer-registry-prometheus'
```

<p class="code-file"><b>application.yaml</b> <span>주소를 하나 더 연다</span></p>

```yaml
management:
  endpoints:
    web:
      exposure:
        include: health, metrics, prometheus
```

`/actuator/prometheus`를 열면 모든 숫자가 한 페이지에 나온다.

<div class="note stuck"><b>이름이 달라서 못 찾았다</b><p><code>metrics</code>에서는 <code>http.server.requests</code>인데 Prometheus에서는 <code>http_server_requests_seconds_count</code>다. Prometheus는 이름에 <b>점을 못 써서</b> 밑줄로 바꾸고, 뒤에 단위와 종류를 붙인다. 점으로 찾으면 아무것도 안 나온다.</p></div>

## Prometheus가 모은다

<p class="code-file"><b>prometheus.yml</b> <span>어디에 얼마나 자주 들를지 적는 설정 파일</span></p>

```yaml
scrape_configs:
  - job_name: "spring"
    metrics_path: "/actuator/prometheus"
    scrape_interval: 15s
    static_configs:
      - targets: ["localhost:8080"]
```

`localhost:9090`의 `Status` → `Target health`에서 **UP**이면 잘 가져오고 있는 것이다. `DOWN`이면 앱이 켜져 있는지, 포트와 주소가 맞는지 본다.

모은 숫자는 PromQL이라는 말로 물어본다.

<p class="code-file"><b>PromQL</b> <span>자주 쓰는 질문</span></p>

```text
http_server_requests_seconds_count                 지금까지 요청 몇 번?
rate(http_server_requests_seconds_count[1m])       최근 1분 동안 1초에 몇 번꼴?
```

`Counter`는 늘기만 하니 그냥 그리면 계속 올라가는 선이다. **얼마나 빠르게 느는지**(`rate`)로 바꿔야 언제 몰렸는지 보인다.

## Grafana가 그린다

<ol class="steps">
<li><b>Prometheus를 연결한다</b><span><code>Connections</code> → <code>Data sources</code> → <code>Prometheus</code>. 주소에 <code>http://localhost:9090</code>을 적고 <code>Save &amp; test</code>를 누른다.</span></li>
<li><b>패널을 만든다</b><span><code>Dashboards</code> → <code>New dashboard</code>에서 패널을 넣고 <code>process_cpu_usage</code> 같은 메트릭을 고른 뒤 <code>Run queries</code>.</span></li>
<li><b>만들어 둔 것을 가져온다</b><span><code>New</code> → <code>Import dashboard</code>에서 JSON 파일을 올린다. 처음부터 만들 필요가 없다.</span></li>
</ol>

<div class="note stuck"><b>Grafana와 Next가 둘 다 3000번이다</b><p>함께 켜면 나중에 켠 쪽이 못 켜지거나 다른 번호로 간다. 한쪽을 바꾼다. Next는 <code>npm run dev -- -p 3001</code>로 켜면 된다.</p></div>

| 서버 | 기본 포트 |
|---|---|
| React(Vite) | 5173 |
| Next | **3000** |
| Spring | 8080 |
| MySQL | 3306 |
| Prometheus | 9090 |
| Grafana | **3000** |

## 그래프는 있는데 사용자가 없다면

준비를 다 했는데 선이 바닥에 붙어 있다. 들어오는 사람이 없으니 당연하다. 그래서 **가짜 사용자**를 만들어 보낸다. 이것이 부하 테스트다.

<p class="code-file"><b>load-test.js</b> <span>k6로 5명이 30초 동안 조회하기</span></p>

```javascript
import http from 'k6/http';
import { sleep } from 'k6';

export const options = { vus: 5, duration: '30s' };    // 가짜 사용자 5명

export default function () {
    http.get('http://localhost:8080/courses');
    sleep(1);
}
```

`k6 run load-test.js`를 실행하고 Grafana를 보면 선이 올라간다.

<div class="choose"><b>부하 테스트 도구</b><ul>
<li><span>JavaScript가 익숙하다</span><b>k6</b></li>
<li><span>Python이 익숙하다</span><b>Locust</b></li>
<li><span>화면에서 눌러 가며 만들고 싶다</span><b>JMeter(Java로 만든 도구)</b></li>
</ul></div>

부하 테스트는 **내 서버에만** 한다. 남의 사이트에 보내면 공격이 된다.

## 그래서 무엇을 봐야 할까?

숫자는 수백 개다. 모두 볼 수 없으니 **물어볼 것**부터 정한다.

<div class="choose"><b>이럴 때는 이것부터</b><ul>
<li><span>사용자가 느리다고 한다</span><b>요청이 걸린 시간</b></li>
<li><span>에러가 났다고 한다</span><b>5xx로 끝난 요청의 비율</b></li>
<li><span>사람이 몰렸나?</span><b>1초에 들어온 요청 수</b></li>
<li><span>서버가 버티고 있나?</span><b>CPU, 메모리, DB 연결 수</b></li>
</ul></div>

이렇게 밖으로 나온 숫자와 기록만 보고 **안에서 무슨 일이 있는지 알 수 있는 정도**를 관측 가능성(Observability)이라고 부른다.

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>앱이 <b>내놓고</b>, Prometheus가 <b>모으고</b>, Grafana가 <b>보여 준다</b>.</p>
<ol>
<li><span>어제와 비교할 수 없다</span><b>Prometheus가 시간과 함께 저장한다</b></li>
<li><span>숫자가 글자로만 나온다</span><b>Grafana로 그린다</b></li>
<li><span>target이 DOWN이다</span><b>앱이 켜져 있는지, 포트와 <code>metrics_path</code>를 본다</b></li>
<li><span>계속 올라가는 선만 나온다</span><b><code>rate()</code>로 빠르기를 본다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>셋 중 서버가 아닌 것은? Actuator, Prometheus, Grafana</span></summary><p>Actuator다. 내 Spring 앱 안에 들어가는 라이브러리라 앱이 꺼지면 같이 꺼진다.</p></details>
<details><summary><span>Grafana를 지우면 모아 둔 숫자도 사라질까?</span></summary><p>아니다. 숫자는 Prometheus에 있다. Grafana는 그리기만 한다.</p></details>
<details><summary><span>Prometheus를 10분 껐다 켰다. 그 10분의 그래프는?</span></summary><p>비어 있다. 들르지 않은 동안의 값은 모을 수 없다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>알림</b>: 에러가 갑자기 늘면 Grafana가 메신저로 알려 주게 한다.</li>
<li><b>로그와 추적</b>: 메트릭이 "느리다"를 알려 준다면, 로그와 추적은 "어디가 왜 느린지"를 알려 준다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://prometheus.io/docs/prometheus/latest/getting_started/">Prometheus 시작하기</a></li>
<li><a href="https://grafana.com/docs/grafana/latest/">Grafana 문서</a></li>
<li><a href="https://grafana.com/docs/k6/latest/">k6 문서</a></li>
</ul>
</section>
