---
layout: post
title: "내 컴퓨터 밖에서도 똑같이, Docker와 Compose"
date: 2026-12-30 15:00:00 +0900
categories: [개념]
area: spring
tags: [Docker, Compose, Nginx]
snippet: |
  docker build -t board-backend .
  docker network create board-net
  docker compose up -d
  docker compose down
look: new
---

친구에게 내가 만든 게시판을 보여 주고 싶다. 그런데 친구 컴퓨터에는 Java도, Node.js도, MySQL도 없다. **하나하나 똑같이 설치해 달라고** 해야 할까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>컴퓨터마다 설치된 것과 버전이 달라, 내 컴퓨터에서 되던 앱이 다른 곳에서는 안 켜진다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>Dockerfile</code>로 앱을 이미지로 만들고, <code>compose.yaml</code>에 켤 것을 모두 적어 한 번에 켠다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>이미지</b>는 실행에 필요한 것을 담은 꾸러미, <b>컨테이너</b>는 그 꾸러미를 켠 것이다. 컨테이너는 지워도 되지만 데이터는 <b>볼륨</b>에 따로 둔다.</dd></div>
</dl>

## 왜 다른 컴퓨터에서는 안 켜질까?

지금까지 프로젝트 하나를 켜려고 JDK, Node.js, MySQL, Loki, Grafana, Prometheus를 하나씩 설치했다. 다른 컴퓨터에서 보여 주려면 이 일을 처음부터 되풀이한다. 버전이 다르면 에러가 나기도 한다.

Docker는 앱과 앱에 필요한 것을 **한 상자에 담아** 옮긴다. 받는 쪽은 Docker만 설치하면 된다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>Docker가 없으면</small><div class="flow down"><span class="node">내 앱</span><i class="ar">↓</i><span class="node">Java, Node, MySQL <small>직접 설치</small></span><i class="ar">↓</i><span class="node off">친구 컴퓨터 <small>버전이 다르면 에러</small></span></div><span class="big bad">컴퓨터마다 설치를 되풀이한다</span></div>
<div class="pane good"><small>Docker가 있으면</small><div class="flow down"><span class="node key">컨테이너 <small>앱 + 필요한 것</small></span><i class="ar">↓</i><span class="node">Docker</span><i class="ar">↓</i><span class="node">친구 컴퓨터 <small>Windows든 Mac이든</small></span></div><span class="big ok">어디서나 같은 결과가 나온다</span></div>
</div>
</figure>

<div class="tools">
<div class="tool"><p class="tool-name"><b>Docker</b><span>설치하는 프로그램</span></p><dl>
<div><dt>무엇</dt><dd>앱을 상자에 담아 실행하는 프로그램. Windows에서는 <b>Docker Desktop</b>을 설치한다.</dd></div>
<div><dt>왜</dt><dd>없으면 앱마다 필요한 것을 컴퓨터에 직접 깔고 버전을 맞춰야 한다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>MySQL 8.4가 잠깐 필요한데 내 컴퓨터에는 깔고 싶지 않을 때.</dd></div>
<div><dt>켜는 법</dt><dd>Docker Desktop을 켜 두고, 터미널에서 <code>docker</code> 명령을 쓴다.</dd></div>
</dl></div>
</div>

이사할 때 쓰는 상자와 비슷하다. 다만 컨테이너는 컴퓨터를 통째로 담지 않는다. 운영체제의 중심 부분(커널)은 함께 쓰고, **서로 안 보이게 칸만 나눈다.**

<div class="note"><b>Docker는 PaaS일까?</b><p>수업 노트에 "도커 == PaaS"라고 적었다. 똑같다는 뜻보다는 <b>성질이 비슷하다</b>는 뜻에 가깝다. PaaS(Platform as a Service)는 앱을 올리면 업체가 서버와 실행 환경을 맡아 주는 서비스다.</p><p>둘 다 앱이 돌아갈 환경을 갖춰 준다. 그래서 컴퓨터마다 Java를 깔고 버전을 맞추는 일이 줄어든다. 다만 PaaS는 <b>업체가 서버까지</b> 맡아 주고, Docker를 쓰면 <b>서버는 내가</b> 준비한다.</p></div>

## 이미지와 컨테이너는 뭐가 다를까?

이미지는 붕어빵 틀, 컨테이너는 붕어빵이다. 틀 하나로 여러 개를 찍고, 하나를 버려도 틀은 남는다. 다만 이미지에는 모양만이 아니라 **실행할 파일까지** 들어 있다.

<figure class="fig">
<div class="flow"><span class="node">Dockerfile <small>만드는 방법을 적은 글</small></span><i class="ar">build →</i><span class="node key">이미지 <small>실행할 꾸러미</small></span><i class="ar">run →</i><span class="node">컨테이너 <small>켜져 있는 앱</small></span></div>
<figcaption>이미지는 직접 만들어도 되고, 남이 만든 것을 받아도 된다.</figcaption>
</figure>

먼저 남이 만든 이미지로 웹 서버를 켜 봤다.

<p class="code-file"><b>터미널</b> <span>웹 서버 nginx를 켜고 끄기</span></p>

```bash
docker run -d --name web -p 8000:80 nginx:alpine
docker ps
docker stop web
docker rm -f web
```

| 부분 | 하는 일 | 없으면 |
|---|---|---|
| `-d` | 뒤에서 실행한다 | 터미널이 로그로 가득 차 다른 명령을 못 친다 |
| `--name web` | 이름을 붙인다 | Docker가 아무 이름이나 짓는다 |
| `-p 8000:80` | **내 컴퓨터 8000번**을 컨테이너 80번에 잇는다 | 켜져 있어도 브라우저로 못 들어간다 |
| 이미지 이름 | 켤 이미지. `:` 뒤는 버전(태그) | 무엇을 켤지 몰라 에러가 난다 |

긴 명령은 **뒤에서부터** 읽으면 쉽다. "nginx를, 8000번으로 이어, web이라는 이름으로, 뒤에서 켜라."

<div class="note"><b>stop과 rm은 다르다</b><p><code>docker stop</code>은 끄기만 한다. <code>docker ps</code>에서 사라지지만 컨테이너는 남아 있다. 꺼진 것까지 보려면 <code>docker ps -a</code>를 쓴다.</p><p><code>docker rm -f</code>는 끄고 <b>지운다</b>.</p></div>

## 내 앱은 어떻게 이미지로 만들까?

nginx는 누가 만들어 두었지만, 내 게시판 이미지는 없다. 직접 만들어야 한다. 만드는 순서를 적는 파일이 `Dockerfile`이다. 확장자 없이 이름을 그대로 쓴다.

Spring 앱은 `jar`로 실행한다. jar는 **앱을 실행할 수 있게 하나로 묶은 압축 파일**이다. IntelliJ가 없어도 Java만 있으면 `java -jar`로 켤 수 있다.

<p class="code-file"><b>backend/Dockerfile</b> <span>Spring 이미지를 만드는 순서 (일부 생략)</span></p>

```dockerfile
# ① 빌드용
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
# ② 설정 먼저
COPY gradlew build.gradle settings.gradle ./
COPY gradle ./gradle
RUN ./gradlew dependencies --no-daemon
# ③ 코드는 나중에
COPY src ./src
RUN ./gradlew bootJar --no-daemon

# ④ 실행용
FROM eclipse-temurin:21-jre
WORKDIR /app
# ⑤ jar만 가져온다
COPY --from=build /app/build/libs/*.jar app.jar
# ⑥ 관리자가 아닌 사용자
USER 1000
EXPOSE 8080
# ⑦ 켤 때 실행
CMD ["java", "-jar", "app.jar"]
```

| 줄 | 하는 일 | 없으면 |
|---|---|---|
| ①④ | 만드는 곳과 실행하는 곳을 나눈다 | 실행에 필요 없는 JDK와 소스까지 이미지에 들어간다 |
| ②③ | 잘 안 바뀌는 것을 위에 둔다 | 코드 한 줄만 고쳐도 라이브러리부터 다시 확인한다 |
| ⑤ | 앞에서 만든 jar만 꺼낸다 | 실행용에는 앱이 없다 |
| ⑥ | 일반 사용자로 실행한다 | 앱이 뚫리면 컨테이너 안의 관리자 권한까지 넘어간다 |
| ⑦ | 컨테이너를 켜면 할 일 | 무엇을 실행할지 모른다 |

JDK는 Java를 **만들고 실행하는** 도구, JRE는 **실행만 하는** 도구다. 내 컴퓨터에서 `docker images`로 보니 JDK 이미지는 729MB, JRE 이미지는 462MB였다.

②③의 순서가 중요한 것은 **캐시** 때문이다. Docker는 한 줄씩 결과를 저장해 두고, 바뀐 줄부터 다시 한다.

<p class="code-file"><b>터미널</b> <span>이미지를 만들고 켜기</span></p>

```bash
docker build -t board-backend .
docker run --rm board-backend
```

`-t`는 이미지 이름이고, 마지막 `.`은 "지금 폴더의 파일로 만들라"는 뜻이다. `--rm`은 꺼지면 컨테이너를 지운다.

### 이미지에 넣지 않을 것

프론트엔드(Next.js)도 같은 방법으로 만든다. 이때 `COPY . .`로 폴더를 통째로 넣으니, 뺄 것을 따로 적는다.

<p class="code-file"><b>frontend/.dockerignore</b> <span>이미지에 넣지 않을 파일 목록</span></p>

```text
.git
.next
node_modules
.env*
```

`node_modules`처럼 큰 폴더가 빠져 **빌드가 빨라진다.** 비밀번호를 적은 `.env`도 빠진다. 이미지를 받은 사람은 안을 열어 볼 수 있어서, 비밀번호가 들어가면 그대로 샌다.

## 컨테이너끼리는 어떻게 부를까?

프론트엔드만 켜니 화면은 나왔지만 "백엔드 요청에 실패했습니다 (500)"가 떴다. 백엔드도 혼자 켜면 DB 주소가 없어 꺼진다. 셋을 이어야 한다.

그래서 백엔드에 DB 주소로 `localhost:3306`을 적었다. 여기서 많이들 헷갈린다. **컨테이너 안에서 `localhost`는 그 컨테이너 자신**이다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>localhost로 부르면</small><div class="flow down"><span class="node">backend <small>localhost:3306</small></span><i class="ar">↓</i><span class="node off">backend 자신 <small>여기에는 MySQL이 없다</small></span></div><span class="big bad">자기 안에서 찾다가 못 찾는다</span></div>
<div class="pane good"><small>이름으로 부르면</small><div class="flow down"><span class="node">backend <small>mysql:3306</small></span><i class="ar">↓</i><span class="node key">mysql <small>같은 네트워크</small></span></div><span class="big ok">컨테이너 이름이 주소가 된다</span></div>
</div>
</figure>

아파트에서 "우리 집"이라고 하면 저마다 자기 집이다. 옆집은 **이름**으로 불러야 한다. 다만 이름으로 부르려면 같은 단지에 있어야 한다. 그 단지가 네트워크다.

<p class="code-file"><b>터미널</b> <span>네트워크를 만들고 그 안에서 켜기</span></p>

```bash
docker network create board-net

docker run -d --name mysql --network board-net \
  -e MYSQL_DATABASE=app -e MYSQL_USER=app \
  -e MYSQL_PASSWORD=비밀번호 -e MYSQL_ROOT_PASSWORD=비밀번호 \
  mysql:8.4

docker run --rm --network board-net \
  -e SPRING_DATASOURCE_URL=jdbc:mysql://mysql:3306/app \
  -e SPRING_DATASOURCE_USERNAME=app \
  -e SPRING_DATASOURCE_PASSWORD=비밀번호 board-backend
```

`-e`는 환경 변수, 곧 **밖에서 넣어 주는 설정값**이다. 코드에 비밀번호를 적지 않아도 된다. 줄 끝의 `\`는 명령이 이어진다는 표시다. PowerShell에서는 한 줄로 붙여 쓴다.

<div class="note stuck"><b>DB에 연결됐는데 테이블이 없다</b><p><code>Schema validation: missing table [posts]</code></p><p>MySQL을 이름으로 찾는 데는 성공했다. 그런데 새로 만든 DB라 텅 비어 있었다. 이 앱은 <code>ddl-auto: validate</code>라서 테이블을 만들지 않고 <b>있는지 확인만</b> 한다.</p><p>MySQL을 지우고, 테이블을 만드는 SQL 파일을 넣어 다시 켰다. <code>/docker-entrypoint-initdb.d</code> 폴더에 넣은 파일은 <b>DB를 처음 만들 때</b> 이름 순서로 실행된다.</p></div>

<p class="code-file"><b>터미널</b> <span>MySQL을 켤 때 덧붙인 부분</span></p>

```bash
-v "${PWD}/db/schema.sql:/docker-entrypoint-initdb.d/1-schema.sql:ro"
-v "${PWD}/db/data.sql:/docker-entrypoint-initdb.d/2-data.sql:ro"
```

`-v 내 컴퓨터 파일:컨테이너 안 위치`로 적는다. `ro`는 읽기만 한다는 뜻이다. 테이블이 있어야 데이터를 넣으니 앞에 1, 2를 붙였다.

## 컨테이너를 지우면 데이터는 어떻게 될까?

글 3개 중 하나를 지워 2개로 만들었다. 그다음 MySQL 컨테이너를 지우고 다시 켰더니 **글이 3개로 돌아왔다.** 처음 상태로 되돌아간 것이다. 회원이 쓴 글이었다면 모두 사라졌을 것이다.

이번에는 `-v mysql-data:/var/lib/mysql`을 붙이고 똑같이 해 봤다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>볼륨 이름이 없을 때</small><div class="flow down"><span class="node">글을 지운 뒤 <small>2개</small></span><i class="ar">컨테이너를 지우고 다시 켬 ↓</i><span class="node off">다시 켠 뒤 <small>3개</small></span></div><span class="big bad">처음으로 돌아간다</span></div>
<div class="pane good"><small>mysql-data를 붙였을 때</small><div class="flow down"><span class="node">글을 지운 뒤 <small>2개</small></span><i class="ar">컨테이너를 지우고 다시 켬 ↓</i><span class="node key">다시 켠 뒤 <small>2개</small></span></div><span class="big ok">지운 결과가 그대로 남는다</span></div>
</div>
</figure>

볼륨(volume)은 **컨테이너 밖에 있는 저장 공간**이다. USB에 저장하면 컴퓨터를 바꿔도 파일이 남는 것과 비슷하다. 다만 꽂는 대신 명령에 이름을 적는다.

<div class="note"><b>볼륨 이름은 정확히 뭘까?</b><p><code>mysql-data</code>는 내가 지은 <b>저장 공간의 이름표</b>다. <code>/var/lib/mysql</code>은 MySQL이 데이터를 쓰는 폴더다. 둘을 이으면 그 폴더에 쓴 것이 <code>mysql-data</code>에 쌓인다.</p><p>이름을 안 적어도 MySQL 이미지는 볼륨을 만든다. 대신 이름이 <code>0e108c05…</code> 같은 긴 글자다. 새 컨테이너는 그것을 모르고 <b>또 새것을 만든다.</b> 그래서 초기화된 것처럼 보였다.</p></div>

같은 `-v`라도 앞부분에 따라 뜻이 다르다.

<div class="choose"><b>-v 앞에 무엇을 적을까</b><ul>
<li><span>내 컴퓨터의 파일을 컨테이너에 보여 준다</span><b>경로 (<code>./db/schema.sql</code>)</b></li>
<li><span>컨테이너가 만든 데이터를 남긴다</span><b>이름 (<code>mysql-data</code>)</b></li>
</ul></div>

## 네 개를 한 번에 켜려면?

네트워크를 만들고, MySQL을 켜고, 백엔드를 켜고, 프론트엔드를 켠다. 긴 명령을 순서대로 틀리지 않고 쳐야 한다. 이것을 **파일 하나에 적어 두는 것**이 Docker Compose다.

<p class="code-file"><b>backend/compose.yaml</b> <span>켤 컨테이너를 모두 적는 설정 파일 (일부 생략)</span></p>

```yaml
name: board
services:
  nginx:
    image: nginx:alpine
    ports: ["80:80"]                 # 밖으로 여는 문은 여기 하나
    volumes: ["./nginx.conf:/etc/nginx/conf.d/default.conf:ro"]
  frontend:
    build: ../frontend
  backend:
    build: .
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/app
      SPRING_DATASOURCE_USERNAME: app
      SPRING_DATASOURCE_PASSWORD: "${DB_PASSWORD}"   # .env에서 읽는다
    depends_on:
      mysql: { condition: service_healthy }          # MySQL이 준비되면
  mysql:
    image: mysql:8.4
    volumes: ["mysql-data:/var/lib/mysql"]
    healthcheck:
      test: ["CMD-SHELL", "mysqladmin ping -h 127.0.0.1 -uapp -p$$MYSQL_PASSWORD"]
volumes:
  mysql-data:
```

- 네트워크는 Compose가 알아서 만든다. `services` 아래 이름이 곧 주소다.
- `image`는 받아서 쓰고, `build`는 그 폴더의 `Dockerfile`로 만든다.
- 비밀번호는 `.env`에 적고, `.gitignore`에 넣어 GitHub에 올리지 않는다.

MySQL은 켜지고도 준비하는 데 시간이 걸린다. `depends_on`에 `service_healthy`를 적으면 **준비가 끝날 때까지** 백엔드가 기다린다. 켜 보니 MySQL이 11.2초에 준비됐고, 백엔드는 11.3초에 켜졌다.

### nginx는 왜 앞에 둘까?

화면은 3000번, API는 8080번에 있다. 사용자가 포트를 외울 수는 없다. 그래서 nginx가 **안내 데스크**처럼 요청을 먼저 받고, 주소를 보고 나눠 준다.

<div class="tools">
<div class="tool"><p class="tool-name"><b>nginx</b><span class="on">서버 80</span></p><dl>
<div><dt>무엇</dt><dd>요청을 대신 받아 알맞은 서버로 넘기는 웹 서버. 이 역할을 <b>리버스 프록시</b>라고 한다.</dd></div>
<div><dt>왜</dt><dd>없으면 화면과 API의 주소가 달라지고, 컨테이너마다 문을 열어야 한다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>주소 하나로 화면과 API를 모두 보여 주고 싶을 때.</dd></div>
</dl></div>
</div>

<figure class="fig">
<div class="flow"><span class="node">브라우저 <small>localhost</small></span><i class="ar">→</i><span class="node key">nginx <small>80</small></span><i class="ar">→</i><span class="node">backend <small>/api/로 시작하면</small></span></div>
<div class="flow"><span class="node">브라우저 <small>localhost</small></span><i class="ar">→</i><span class="node key">nginx <small>80</small></span><i class="ar">→</i><span class="node">frontend <small>나머지 주소</small></span></div>
<figcaption>밖에서 들어오는 문은 nginx 하나다. MySQL은 밖에서 바로 부를 수 없다.</figcaption>
</figure>

<p class="code-file"><b>backend/nginx.conf</b> <span>주소를 보고 어디로 보낼지 적는 설정 파일 (일부 생략)</span></p>

```nginx
server {
    listen 80;
    location /api/ { proxy_pass http://backend:8080; }
    location /     { proxy_pass http://frontend:3000; }
}
```

주소창에 `localhost`만 쳐도 열린다. `http`의 기본 포트가 80이라 브라우저가 **`:80`을 생략**하기 때문이다.

<p class="code-file"><b>터미널</b> <span>한 번에 켜고 끄기</span></p>

```bash
docker compose up -d          # 모두 켠다
docker compose up -d --build  # 코드를 고쳤으면 이미지도 다시 만든다
docker compose down           # 모두 지운다. 볼륨은 남는다
docker compose down -v        # 볼륨까지 지운다
```

<div class="note"><b>down을 하면 볼륨도 지워질까?</b><p>아니다. <code>docker compose down</code>은 컨테이너와 네트워크만 지운다. 데이터를 실수로 날리지 않게 볼륨은 남긴다.</p><p>정말 지우려면 <code>-v</code>를 붙인다. <b>DB 데이터가 모두 사라지고 되돌릴 수 없다.</b></p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>앱은 이미지에 담고, <b>지워지면 안 되는 것은 볼륨에</b> 둔다.</p>
<ol>
<li><span>컴퓨터마다 환경이 다르다</span><b><code>Dockerfile</code>로 이미지를 만든다</b></li>
<li><span>컨테이너가 서로 못 찾는다</span><b>같은 네트워크에 두고 이름으로 부른다</b></li>
<li><span>컨테이너를 지우면 데이터가 사라진다</span><b>이름 있는 볼륨을 붙인다</b></li>
<li><span>켤 것이 많다</span><b><code>compose.yaml</code>에 적고 한 번에 켠다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>백엔드 컨테이너에서 DB 주소를 <code>localhost:3306</code>으로 적으면?</span></summary><p>연결하지 못한다. 컨테이너 안의 <code>localhost</code>는 자기 자신이라 MySQL이 없다. 같은 네트워크에 두고 <code>mysql:3306</code>으로 적는다.</p></details>
<details><summary><span><code>COPY src</code>를 라이브러리 확인보다 위에 두면?</span></summary><p>돌아가기는 한다. 하지만 코드 한 줄만 고쳐도 그 아래가 모두 다시 실행돼 빌드가 느려진다.</p></details>
<details><summary><span><code>docker compose down</code> 뒤에 다시 켜면 쓴 글이 남아 있을까?</span></summary><p>남아 있다. 이름 있는 볼륨은 지우지 않는다. <code>down -v</code>를 했다면 사라진다.</p></details>
</div>

이제 다른 컴퓨터에는 Docker만 있으면 된다. 다음에는 그 "다른 컴퓨터"를 AWS에서 빌려 올려 본다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>이미지 저장소(registry)</b>: 만든 이미지를 올리고 받는 곳이다. 다른 컴퓨터로 이미지를 옮기려면 필요하다.</li>
<li><b>AWS EC2와 RDS</b>: 빌려 쓰는 서버와 DB다. 지금의 컨테이너가 실제로 올라갈 자리다.</li>
<li><b>로드 밸런서</b>: 같은 서버 여러 대에 요청을 나눠 준다. nginx가 주소로 나눈 것과 비교하면 이해하기 쉽다.</li>
<li><b>안 쓰는 이미지와 볼륨 정리</b>: 지우지 않으면 디스크를 계속 차지한다. <code>docker system df</code>로 얼마나 쓰는지 볼 수 있다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.docker.com/get-started/docker-overview/">Docker 공식 문서: Docker 개요</a></li>
<li><a href="https://docs.docker.com/build/building/multi-stage/">Docker 공식 문서: 멀티 스테이지 빌드</a></li>
<li><a href="https://docs.docker.com/engine/network/drivers/bridge/">Docker 공식 문서: 브리지 네트워크</a></li>
<li><a href="https://docs.docker.com/engine/storage/volumes/">Docker 공식 문서: 볼륨</a></li>
<li><a href="https://docs.docker.com/compose/how-tos/startup-order/">Docker 공식 문서: Compose 시작 순서</a></li>
<li><a href="https://hub.docker.com/_/mysql">Docker Hub: MySQL 이미지</a></li>
</ul>
</section>
