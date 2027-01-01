---
layout: post
title: "내 컴퓨터를 꺼도 열리게, AWS에 게시판 올리기"
date: 2026-12-31 14:00:00 +0900
categories: [개념]
area: spring
tags: [AWS, Docker, GitHub Actions]
snippet: |
  on:
    push:
      branches: [main]
  jobs:
    deploy:
      needs: test
      environment: production
look: new
---

어제 Docker로 게시판을 켰다. 그런데 주소가 `localhost`라 나만 볼 수 있고, 노트북을 덮으면 꺼진다. **내 컴퓨터를 꺼도 누구나 들어오게** 하려면 어떻게 할까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>내 컴퓨터는 늘 켜 둘 수 없고, 다른 사람이 들어올 주소도 없다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>컨테이너를 켜던 자리를 AWS에서 하나씩 빌리고, 필요한 길만 연다. 배포는 GitHub Actions가 대신 한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>인바운드</b>는 서버로 들어오는 요청, <b>아웃바운드</b>는 서버에서 나가는 요청이다. 막아 두고 하나씩 여는 쪽은 인바운드다.</dd></div>
</dl>

## 어제 만든 것은 AWS에서 무엇이 될까?

AWS는 서버, DB, 저장 공간을 **인터넷으로 빌려 쓰는 서비스**다. 가게를 새로 짓지 않고 상가를 빌리는 것과 비슷하다. 다만 월세가 아니라 **켜 둔 시간만큼** 돈이 나간다.

앱 코드와 `Dockerfile`은 고치지 않는다. 앱을 둘러싼 것만 바뀐다.

| 어제 내 PC | 오늘 AWS | 하는 일 |
|---|---|---|
| 내 컴퓨터 | **EC2** | 빌려 쓰는 컴퓨터. Docker를 깔아 컨테이너를 켠다 |
| MySQL 컨테이너 | **RDS** | AWS가 관리해 주는 DB |
| `uploads` 볼륨 | **S3** | 사진 같은 파일을 두는 저장소 |
| 만든 이미지 | **ECR** | 우리 팀만 쓰는 이미지 저장소 |
| `.env` | **Secrets Manager** | 비밀번호를 넣는 금고 |
| nginx | **ALB** | 주소를 보고 서버로 나눠 주는 로드 밸런서 |
| `http://localhost` | **CloudFront** | 누구나 들어오는 HTTPS 주소 |
| 내가 친 docker 명령 | **GitHub Actions** | 테스트, 빌드, 배포를 자동으로 |

<figure class="fig">
<div class="flow down"><span class="node">사용자</span><i class="ar">HTTPS ↓</i><span class="node">CloudFront</span><i class="ar">↓</i><span class="node key">ALB <small>주소를 보고 나눈다</small></span></div>
<div class="flow"><span class="node key">ALB</span><i class="ar">→</i><span class="node">EC2 화면 <small>Next.js 3000</small></span></div>
<div class="flow"><span class="node key">ALB</span><i class="ar">/api/ →</i><span class="node">EC2 백엔드 <small>Spring 8080</small></span><i class="ar">→</i><span class="node">RDS와 S3 <small>글과 사진</small></span></div>
<figcaption>어제 nginx가 서 있던 자리에 ALB가 서 있다.</figcaption>
</figure>

### 로그인부터 조심할 것

AWS에 처음 가입한 계정을 **루트(root) 계정**이라고 한다. 무엇이든 할 수 있어서, 털리면 전부 털린다. 그래서 루트로는 서비스를 만들지 않는다.

대신 **IAM**에서 계정을 따로 만들어 쓴다. IAM은 누가 무엇을 할 수 있는지 정하는 서비스다. 건물 전체 열쇠는 금고에 두고, 필요한 방만 열리는 출입증을 나눠 주는 셈이다. 다만 출입증도 훔칠 수 있으니 2차 인증(MFA)까지 켠다.

로그인하면 오른쪽 위의 **리전**을 서울로 맞춘다. 리전은 서버가 있는 지역이다. 서울에서 만든 것은 다른 리전을 고르면 목록에 보이지 않는다. CloudFront와 IAM은 "글로벌"로 나오는 것이 정상이다.

## 인바운드와 아웃바운드는 뭘까?

인터넷에 연결된 서버에는 누구나 말을 걸 수 있다. DB 포트를 모두에게 열어 두면, 모르는 사람이 비밀번호를 계속 맞혀 볼 수 있다. 그래서 서버 앞에 **보안 그룹**(security group)을 세운다. 허락한 요청만 들여보내는 문지기다.

<div class="note"><b>인바운드? 아웃바운드? 이게 뭐지?</b><p>수업 노트에 "뭔지 모르겠음"이라고 적었던 말이다. <b>서버를 우리 집이라고 생각하면</b> 쉽다.</p><p>우리 집에 <b>들어오는</b> 사람이 인바운드, 우리 집에서 <b>나가는</b> 사람이 아웃바운드다.</p></div>

| | 인바운드 | 아웃바운드 |
|---|---|---|
| 방향 | 밖에서 우리 집으로 **들어온다** | 우리 집에서 밖으로 **나간다** |
| 예 | 사용자가 ALB에 접속한다 | EC2가 ECR에서 이미지를 받아 온다 |
| 규칙에 적는 것 | 누가 오는가 (소스) | 어디로 가는가 (대상) |
| 처음 상태 | 모두 막힘 | 모두 열림 |
| 할 일 | 필요한 것만 연다 | 그대로 둔다 |

아웃바운드를 지우면 서버가 이미지도, 비밀번호도 받아 오지 못해 배포가 실패한다.

요청에 대답할 때는 규칙이 따로 필요 없다. 보안 그룹은 **들여보낸 요청을 기억**한다. 문을 열어 준 손님은 나갈 때 다시 검사하지 않는 것과 같다.

### 문 네 개를 차례로 연다

문은 네 개를 만든다. 소스 칸에는 IP 주소 대신 **다른 보안 그룹**을 넣을 수 있다. "이 출입증을 단 서버만 들어와"라는 뜻이다.

| 보안 그룹 | 여는 포트 | 누구에게 |
|---|---|---|
| `alb` | 80 | 누구나 |
| `frontend` | 3000 | `alb`만 |
| `backend` | 8080 | `alb`만 |
| `rds` | 3306 | `backend`만 |

<figure class="fig">
<div class="flow"><span class="node">인터넷</span><i class="ar">80 →</i><span class="node key">ALB</span><i class="ar">8080 →</i><span class="node">백엔드</span><i class="ar">3306 →</i><span class="node">RDS</span></div>
<div class="flow"><span class="node">인터넷</span><i class="ar x">3306 →</i><span class="node off">RDS <small>허락한 적 없음</small></span></div>
<figcaption>DB까지 가려면 앞의 문을 차례로 지나야 한다.</figcaption>
</figure>

아래 것이 위의 것을 소스로 쓰니 표의 순서대로 만든다.

### 백엔드 문은 왜 프론트엔드에게 안 열까?

<div class="note"><b>프론트엔드 서버를 인바운드로 받는다고?</b><p>수업에서 "지금은 안 해도 되지만, 나중에는 프론트엔드 서버를 인바운드로 받게 해야 한다"는 말을 들었다. 무슨 소리인지 몰랐다.</p><p><code>backend</code>의 문을 <code>frontend</code>에게도 열어 준다는 뜻이다. 열지 말지는 <b>백엔드를 누가 부르는가</b>에 달려 있다.</p></div>

이 게시판의 화면 코드에는 `"use client"`가 있다. 그 코드는 프론트엔드 서버가 아니라 **사용자의 브라우저에서** 돈다. 그래서 백엔드를 부르는 것도 브라우저이고, 요청은 ALB를 거쳐 온다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>지금 게시판</small><div class="flow down"><span class="node">브라우저 <small>use client</small></span><i class="ar">↓</i><span class="node key">ALB</span><i class="ar">↓</i><span class="node">백엔드 <small>alb만 허락</small></span></div><span class="big">프론트엔드 서버는 백엔드를 부르지 않는다</span></div>
<div class="pane"><small>서버에서 부르는 코드가 생기면</small><div class="flow down"><span class="node">브라우저</span><i class="ar">↓</i><span class="node">ALB</span><i class="ar">↓</i><span class="node key">프론트엔드 서버 <small>서버 액션</small></span><i class="ar">↓</i><span class="node">백엔드 <small>frontend도 허락</small></span></div><span class="big">이때는 frontend를 소스에 넣는다</span></div>
</div>
</figure>

Next.js의 서버 컴포넌트나 서버 액션은 프론트엔드 서버에서 돈다. 이런 코드가 있는데 `frontend`를 허락하지 않으면 요청이 문 앞에서 막힌다.

<div class="choose"><b>backend 8080번을 누구에게 열까</b><ul>
<li><span>모두 브라우저에서 부른다</span><b><code>alb</code></b></li>
<li><span>브라우저도 부르고 Next.js 서버도 부른다</span><b><code>alb</code>와 <code>frontend</code></b></li>
<li><span>모두 Next.js 서버에서 부른다</span><b><code>frontend</code></b></li>
</ul></div>

## DB와 사진은 어디에 둘까?

컨테이너는 새 버전을 올릴 때마다 지우고 다시 켠다. 어제 볼륨을 쓴 것처럼, 남아야 하는 것은 **컨테이너 밖에** 둔다.

<div class="tools">
<div class="tool"><p class="tool-name"><b>RDS</b><span>DB 서버 3306</span></p><dl>
<div><dt>무엇</dt><dd>AWS가 설치와 백업을 맡아 주는 DB. MySQL을 골라 쓴다.</dd></div>
<div><dt>왜</dt><dd>없으면 서버에 MySQL을 직접 깔고 백업도 챙겨야 한다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>컨테이너를 바꿔도 글이 그대로 남아야 할 때.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>S3</b><span>파일 저장 서비스</span></p><dl>
<div><dt>무엇</dt><dd>파일을 넣고 꺼내는 저장소. 파일을 담는 통을 <b>버킷</b>이라고 한다.</dd></div>
<div><dt>왜</dt><dd>서버 안에 사진을 두면 서버를 지울 때 함께 사라진다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>게시글에 붙인 사진을 오래 둘 때.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>Secrets Manager</b><span>비밀번호 보관 서비스</span></p><dl>
<div><dt>무엇</dt><dd>DB 주소와 비밀번호를 넣어 두는 금고.</dd></div>
<div><dt>왜</dt><dd>코드에 적으면 GitHub에 그대로 올라간다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>서버가 켜질 때 비밀번호를 꺼내 써야 할 때.</dd></div>
</dl></div>
</div>

RDS를 만들 때 **Aurora**도 고를 수 있다. Aurora는 AWS가 만든 DB다. 데이터를 세 곳(가용 영역)에 나눠 복사하고, 저장 공간도 알아서 늘린다. 한 곳이 고장 나도 계속 쓸 수 있는데, 이런 성질을 **고가용성**이라고 한다.

<div class="choose"><b>MySQL과 Aurora 중 무엇을 고를까</b><ul>
<li><span>배우는 중이거나 작은 서비스</span><b>RDS MySQL</b></li>
<li><span>멈추면 안 되고, 관리할 사람이 부족하다</span><b>돈을 더 내고 Aurora</b></li>
</ul></div>

S3도 얼마나 자주 꺼내 보는지에 따라 단계를 나눈다. **드물게 볼수록 보관료가 싸다.** 대신 꺼낼 때 돈이 들거나 오래 걸리고, 일찍 지워도 최소 기간만큼 돈을 낸다.

| 단계 | 어떤 파일 | 최소 보관 |
|---|---|---|
| Standard | 자주 본다. 처음 고르는 값 | 없음 |
| Intelligent-Tiering | 얼마나 볼지 모른다. 알아서 옮겨 준다 | 없음 |
| Standard-IA | 가끔 보지만 바로 떠야 한다 | 30일 |
| Glacier Flexible Retrieval | 거의 안 본다. 꺼내는 데 몇 분~몇 시간 | 90일 |
| Glacier Deep Archive | 일 년에 한 번 볼까 말까 | 180일 |

금고에는 어제 `.env`에 적던 것을 넣는다. 달라진 것은 DB 주소다. `mysql` 대신 RDS가 알려 준 주소(엔드포인트)를 쓴다.

<p class="code-file"><b>Secrets Manager</b> <span>금고에 넣는 값. 한글 부분은 내 값으로 바꾼다</span></p>

```text
SPRING_DATASOURCE_URL=jdbc:mysql://RDS엔드포인트:3306/app
SPRING_DATASOURCE_USERNAME=admin
SPRING_DATASOURCE_PASSWORD=RDS비밀번호
APP_ENV=aws
S3_BUCKET=버킷이름
```

값에 따옴표를 붙이지 않는다. 따옴표까지 비밀번호로 읽는다.

### 사진을 DB에 바로 넣으면 안 될까?

넣을 수는 있다. 하지만 사진은 글보다 훨씬 커서 DB가 금방 무거워진다. 그래서 둘을 나눠 둔다.

| 저장하는 것 | 저장하는 곳 |
|---|---|
| 사진 원본 | **S3** |
| 사진이 어디 있는지(주소) | **MySQL** |

짐은 사물함에 넣고, 수첩에는 사물함 번호만 적는 것과 비슷하다. 게시글을 열면 MySQL에서 주소를 찾고, 그 주소로 S3의 사진을 불러온다.

여기서 많이들 헷갈린다. **주소를 안다고 사진이 열리는 것은 아니다.** 새로 만든 버킷은 밖에서 볼 수 없게 막혀 있다. 수업에서도 "모든 퍼블릭 액세스 차단"을 켠 채로 두었다. 사진을 보여 주는 주소는 두 가지다.

| | 퍼블릭 URL | presigned URL |
|---|---|---|
| 무엇 | 모두에게 공개한 파일의 주소 | 서버가 미리 서명해 만든 임시 주소 |
| 언제까지 | 공개를 끌 때까지 | 정해 둔 시간까지 |
| 이럴 때 | 로고처럼 누가 봐도 되는 사진 | 아무나 보면 안 되는 파일 |

presigned URL도 시간이 남아 있으면 **주소를 받은 사람은 누구나** 연다. 그래서 시간을 짧게 잡는다. 시간이 지나면 못 쓰는 주소라서, MySQL에는 버킷 안의 파일 이름을 적어 두고 보여 줄 때마다 새로 만든다.

## 요청은 어느 서버로 갈까?

EC2는 두 대를 빌린다. 하나는 화면, 하나는 백엔드다. 처음 켤 때 Docker가 깔리도록 **사용자 데이터**에 명령을 적는다. 이 명령은 처음 한 번만 실행된다.

<p class="code-file"><b>EC2 사용자 데이터</b> <span>서버를 처음 켤 때 실행할 명령</span></p>

```bash
#!/bin/bash
dnf install -y docker
systemctl enable --now docker
```

서버 크기는 이름으로 고른다. 뒤로 갈수록 커진다. 연습은 `micro`로도 되지만, 앱을 올릴 때는 메모리가 두 배인 `t3.small`을 쓴다. 이름이 비슷한 `t4g`는 CPU 종류가 달라, 우리가 만든 이미지가 실행되지 않는다.

서버에 들어갈 때 보통은 열쇠 파일(키 페어)을 받아 SSH로 들어간다. 그러려면 22번 문을 열고 파일도 잃어버리지 않아야 한다.

수업에서는 AWS 화면에서 바로 터미널을 여는 **Session Manager**를 썼다. 열쇠도, 22번도 필요 없다. 대신 EC2에 **IAM 역할**을 붙여야 한다. 역할은 사람이 아니라 서버에게 주는 출입증이다.

테이블도 만들어야 한다. RDS의 문은 백엔드에게만 열려 있으니, **백엔드 EC2에 들어가서** 접속한다.

<p class="code-file"><b>백엔드 EC2 터미널</b> <span>MySQL 컨테이너를 잠깐 빌려 RDS에 접속</span></p>

```bash
sudo docker run -it --rm -v /tmp:/sql mysql:8.4 \
  mysql -h RDS엔드포인트 -u admin -p --default-character-set=utf8mb4
```

여기서 `schema.sql`과 `data.sql`을 실행한다. `SELECT COUNT(*) FROM posts;`가 3이면 샘플 글 3개가 들어간 것이다.

### ALB는 어제의 nginx다

<div class="tools">
<div class="tool"><p class="tool-name"><b>ALB</b><span>로드 밸런서 80</span></p><dl>
<div><dt>무엇</dt><dd>요청을 먼저 받아 알맞은 서버로 넘기는 서비스. Application Load Balancer의 줄임말이다.</dd></div>
<div><dt>왜</dt><dd>없으면 서버마다 문을 열고 주소도 따로 알려 줘야 한다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>주소 하나로 화면과 API를 모두 보여 주고 싶을 때.</dd></div>
</dl></div>
</div>

어제 `nginx.conf`에 적은 것을 화면에서 다시 고르면 된다.

| `nginx.conf` | ALB에서는 |
|---|---|
| `listen 80` | **리스너**: 80번에서 요청을 기다린다 |
| `proxy_pass`에 적은 서버 | **대상 그룹**: 요청을 받을 서버 목록 |
| `location /api/` | **규칙**: `/api/*`는 백엔드로 |
| `location /` | **기본 규칙**: 나머지는 화면으로 |

ALB는 가용 영역을 **두 곳 이상** 고르고, 우리 EC2가 있는 곳을 꼭 넣는다. 가용 영역은 같은 지역 안에 떨어져 있는 데이터센터 묶음이다.

대상 그룹을 만들 때 서버를 고르고 **"아래에 보류 중인 것으로 포함"** 버튼까지 눌러야 한다. 체크만 하면 등록되지 않아, 접속할 때 503이 나온다.

### 404가 나와도 정상이라고?

ALB는 서버가 살아 있는지 계속 물어본다. 이것이 **상태 검사**다. 수업에서는 성공 코드를 `200-499`로 정했다. 400번대는 에러인데 왜 성공일까?

<figure class="fig">
<div class="cards n2">
<div class="card"><h4>400번대</h4><p>요청이 잘못됐다</p><p>없는 주소, 로그인 안 함</p><ul class="chk"><li class="y">서버는 대답했다. 살아 있다</li></ul></div>
<div class="card"><h4>500번대</h4><p>서버가 잘못됐다</p><p>코드 에러, DB 연결 실패</p><ul class="chk"><li>요청을 보내면 안 된다</li></ul></div>
</div>
</figure>

전화를 걸었더니 "그런 사람 없어요"라고 한 것과 같다. 원하는 답은 아니지만 **누군가 받았다.** 다만 앱이 잘못 올라가 모든 주소가 404여도 정상으로 본다. 그래서 백엔드는 `/api/health`처럼 검사용 주소를 따로 둔다.

앱을 올리기 전에 nginx를 잠깐 켜서 길부터 확인한다. `http://ALB주소/api/health`에서 nginx의 404가 나오면 백엔드 서버까지 **도착한 것**이다. 확인한 뒤에는 지운다. 남아 있으면 포트가 겹쳐 배포가 실패한다.

## 고칠 때마다 직접 올려야 할까?

제목 한 글자를 고쳐도 테스트하고, 이미지를 만들고, ECR에 올리고, 서버에 들어가 컨테이너를 바꿔야 한다. 이 일을 자동으로 잇는 것이 **CI/CD**다. 합칠 때마다 검사하고(CI), 통과한 것을 서버에 올린다(CD).

<div class="tools">
<div class="tool"><p class="tool-name"><b>GitHub Actions</b><span>GitHub 안의 자동 실행 서비스</span></p><dl>
<div><dt>무엇</dt><dd>저장소에 적어 둔 순서대로 명령을 실행해 준다.</dd></div>
<div><dt>왜</dt><dd>없으면 배포할 때마다 같은 명령을 손으로 친다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd><code>main</code>에 합치면 바로 서버에 올리고 싶을 때.</dd></div>
</dl></div>
</div>

**Jenkins**도 같은 일을 한다. 다만 내 서버에 직접 설치해서 쓴다. Git은 쓰지만 GitHub는 쓰지 않는 회사라면 이쪽을 고를 수 있다.

<figure class="fig">
<div class="flow"><span class="node">main에 병합</span><i class="ar">→</i><span class="node">백엔드 테스트</span><i class="ar">→</i><span class="node key">사람이 승인</span></div>
<div class="flow"><span class="node">이미지 빌드</span><i class="ar">올리기 →</i><span class="node">ECR</span><i class="ar">받기 →</i><span class="node">EC2 <small>컨테이너 교체</small></span></div>
<figcaption>테스트가 실패하거나 승인하지 않으면 거기서 멈춘다.</figcaption>
</figure>

{% raw %}
<p class="code-file"><b>.github/workflows/deploy.yml</b> <span>언제 무엇을 실행할지 적는 파일 (일부 생략)</span></p>

```yaml
on:
  push:
    # ① main에 합칠 때만
    branches: [main]
env:
  REPOSITORY: ${{ vars.SERVICE_NAME }}-backend

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      # ② 테스트 실행
      - run: ./gradlew test

  deploy:
    # ③ 테스트가 통과해야 시작
    needs: test
    runs-on: ubuntu-latest
    # ④ 사람이 승인하면 계속
    environment: production
    steps:
      # ⑤ AWS에 로그인
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ap-northeast-2
      # ⑥ 이미지를 만들어 ECR에 올리기
      - run: |
          docker build -t "$IMAGE" .
          docker push "$IMAGE"
      # ⑦ EC2에 배포
      - run: bash deploy/deploy.sh
```
{% endraw %}

| 줄 | 하는 일 | 없으면 |
|---|---|---|
| ① | `main`에 합칠 때만 실행한다 | 작업 중인 브랜치까지 배포된다 |
| ②③ | 테스트가 통과해야 배포한다 | 깨진 코드가 서버에 올라간다 |
| ④ | 사람이 승인할 때까지 멈춘다 | 합치는 순간 바로 바뀐다 |
| ⑤ | AWS에 로그인한다 | ECR과 EC2에 손댈 수 없다 |
| ⑥ | 이미지를 만들어 ECR에 올린다 | 서버가 받을 새 이미지가 없다 |
| ⑦ | EC2에 새 이미지로 바꾸라고 시킨다 | 서버에는 옛 버전이 계속 돈다 |

④의 승인할 사람은 GitHub의 Settings → Environments에서 정한다. 무료 요금제에서는 **공개 저장소**에서만 정할 수 있다.

폴더 이름은 맨 앞의 점까지 `.github/workflows`여야 한다. 다르면 GitHub가 찾지 못한다.

### 액세스 키는 왜 조심할까?

⑤에서 쓰는 **액세스 키**는 프로그램이 AWS에 들어갈 때 쓰는 아이디와 비밀번호다. 이 키를 가진 사람은 그 계정이 할 수 있는 일을 **모두** 할 수 있다. 비밀 액세스 키는 만들 때 한 번만 보여 준다.

- 채팅방, 코드, 공개된 노트에 적지 않는다. 캡처에 찍히지 않게도 조심한다.
- csv로 내려받으면 컴퓨터에 파일로 남는다. 다른 사람이나 AI 도구가 읽을 수 있다.
- GitHub에는 `production` 환경의 **Environment secrets**에 넣는다. 승인한 뒤에만 읽을 수 있다.

`SERVICE_NAME`은 팀 이름일 뿐 비밀이 아니다. 그래서 secret이 아니라 **변수**(variable)에 넣는다. 이때 **저장소 변수**로 만든다. `production` 환경 안에 만들면 그 환경을 쓰는 작업에서만 읽힌다. 위 코드는 파일 맨 위의 `env`에서 읽으니 저장소 변수가 맞다.

## 주소창의 자물쇠는 어떻게 붙일까?

여기부터는 수업 교안을 보고 정리했다. ALB 주소는 `http`라서 오가는 내용을 중간에서 볼 수 있다. **CloudFront**를 앞에 두면 도메인을 사지 않아도 `https` 주소가 생긴다. 원래는 세계 곳곳에서 파일을 빨리 보내 주는 서비스다.

기본값을 그대로 두면 안 되는 곳이 있다.

| 설정 | 바꿀 값 | 안 바꾸면 |
|---|---|---|
| ALB로 보내는 방식 | HTTP만 해당 | 502가 나온다. ALB는 80번만 열려 있다 |
| 허용할 메서드 | GET부터 DELETE까지 모두 | 글을 쓰거나 지울 수 없다 |
| 캐시 정책 | `CachingDisabled` | 새로 배포해도 옛 화면이 나올 수 있다 |

마지막으로 `alb`의 인바운드를 "누구나"에서 **CloudFront만**으로 바꾼다. 그대로 두면 ALB 주소로 자물쇠 없이 들어올 수 있다.

### 막혔을 때 먼저 볼 곳

| 증상 | 볼 곳 |
|---|---|
| 503 | 대상 그룹에 서버를 등록했나 |
| 502, 504 | 컨테이너가 켜져 있나, 보안 그룹의 포트와 소스가 맞나 |
| CloudFront에서만 502 | ALB로 보내는 방식이 HTTP인가 |
| DB 접속이 멈춰 있음 | `rds`의 소스가 `backend`인가 |
| `Access denied` | 금고에 넣은 비밀번호가 맞나 |
| `port is already allocated` | 확인용 nginx를 지웠나 |

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>서버를 빌리는 것보다 <b>누구에게 문을 열고, 비밀번호와 키를 어디에 두는지</b>가 더 중요하다.</p>
<ol>
<li><span>내 컴퓨터를 끄면 꺼진다</span><b>EC2, RDS, S3를 빌려 옮긴다</b></li>
<li><span>아무나 DB에 말을 건다</span><b>보안 그룹의 인바운드를 필요한 곳에만 연다</b></li>
<li><span>비밀번호가 코드에 남는다</span><b>Secrets Manager와 GitHub secrets에 둔다</b></li>
<li><span>배포할 때마다 손이 간다</span><b>GitHub Actions가 테스트하고 올린다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>RDS의 3306번을 "누구나"로 열면?</span></summary><p>인터넷의 누구나 DB에 접속을 시도하고 비밀번호를 맞혀 볼 수 있다. DB를 쓰는 것은 백엔드뿐이니 소스를 <code>backend</code>로 정한다.</p></details>
<details><summary><span>Next.js 서버 액션에서 백엔드를 부르게 바꿨더니 요청이 막힌다. 왜일까?</span></summary><p>부르는 쪽이 브라우저에서 프론트엔드 서버로 바뀌었다. <code>backend</code>의 인바운드 8080번에 <code>frontend</code>를 추가한다.</p></details>
<details><summary><span>presigned URL을 MySQL에 그대로 저장하면?</span></summary><p>정해 둔 시간이 지나면 그 주소로는 사진이 열리지 않는다. 버킷 안의 파일 이름을 저장하고, 보여 줄 때마다 주소를 새로 만든다.</p></details>
<details><summary><span>상태 검사에서 404는 성공인데 500은 왜 실패일까?</span></summary><p>404는 서버가 살아서 "그런 주소는 없다"고 대답한 것이다. 500은 서버 안에서 문제가 생긴 것이라 요청을 보내면 안 된다.</p></details>
</div>

이제 누구나 들어올 수 있다. 그런데 아무도 안 들어와도 요금은 나온다. 다음에는 [빌린 것을 순서대로 지운다]({{ site.baseurl }}{% post_url 2026-12-31-aws-delete-resources %}).

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>OIDC로 배포하기</b>: GitHub에 액세스 키를 저장하지 않고 잠깐 쓰는 열쇠를 받는 방법이다. 오래 쓰는 키가 샐 걱정이 줄어든다.</li>
<li><b>VPC와 서브넷</b>: 서버들이 모여 있는 우리만의 네트워크다. DB를 인터넷에서 아예 떼어 놓으려면 필요하다.</li>
<li><b>오토 스케일링</b>: 손님이 몰리면 서버를 늘리고, 줄면 줄인다. 로드 밸런서가 왜 "나눠 주는" 일을 하는지 더 잘 보인다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html">AWS 공식 문서: 보안 그룹</a></li>
<li><a href="https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html">AWS 공식 문서: IAM 보안 모범 사례</a></li>
<li><a href="https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html">AWS 공식 문서: ALB 상태 검사</a></li>
<li><a href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html">AWS 공식 문서: S3 스토리지 클래스</a></li>
<li><a href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html">AWS 공식 문서: presigned URL</a></li>
<li><a href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html">AWS 공식 문서: S3 퍼블릭 액세스 차단</a></li>
<li><a href="https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.StorageReliability.html">AWS 공식 문서: Aurora 저장 공간</a></li>
<li><a href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments">GitHub 공식 문서: 배포 환경</a></li>
<li><a href="https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables">GitHub 공식 문서: 변수 쓰기</a></li>
</ul>
</section>
