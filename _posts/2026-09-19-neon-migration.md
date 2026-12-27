---
layout: post
title: "Vercel Preview에서만 테이블이 없다고 나올 때"
date: 2026-09-19 21:40:00 +0900
categories: [트러블슈팅]
area: database
tags: [migration, database]
snippet: |
  relation "facility_status" does not exist
  PostgreSQL error code: 42P01
look: new
---

내 컴퓨터에서는 멀쩡한데 Vercel Preview(확인용 사이트)에서만 기기 정보가 안 나왔다. 코드를 아무리 봐도 이상한 곳이 없었다. **코드가 아니라 DB가 옛날 것**이었다.

<dl class="gist">
<div><dt>무슨 일이 있었나</dt><dd><code>/api/machines</code>만 500. 로그에는 <code>relation "facility_status" does not exist</code>가 남았다.</dd></div>
<div><dt>왜 그랬나</dt><dd>코드는 최신인데 Preview가 연결된 DB에 <b>Migration이 적용되지 않아</b> 테이블이 없었다.</dd></div>
<div><dt>어떻게 풀었나</dt><dd>그 DB에 빠진 Migration을 적용했다. 코드는 한 줄도 안 바꿨다.</dd></div>
</dl>

## 어떤 증상이었나

<p class="code-file"><b>Preview에서 확인한 결과</b></p>

```text
/api/queue      200
/api/session    200
/api/machines   500
```

<p class="code-file"><b>Vercel 로그</b></p>

```text
Failed to fetch machines: Error [NeonDbError]: relation "facility_status" does not exist
PostgreSQL error code: 42P01
```

`42P01`은 **찾는 테이블이 없다**는 뜻이다. 그런데 내 컴퓨터의 DB에는 그 테이블이 있었다. 그래서 처음에는 코드 문제인 줄 알았다.

## 왜 Preview에만 테이블이 없었을까?

GitHub, Vercel, Neon은 모두 설치하지 않고 **가입해서 쓰는 웹 서비스**다. 그런데 맡은 일이 다르다.

<div class="tools">
<div class="tool"><p class="tool-name"><b>GitHub</b><span>웹 서비스 · 코드</span></p><dl>
<div><dt>무엇</dt><dd>코드와 바뀐 기록을 보관한다. 코드를 <b>실행하지는 않는다</b>.</dd></div>
<div><dt>왜</dt><dd>여러 사람이 같은 코드를 고치고 합치려면 모이는 곳이 필요하다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>팀원에게 내 코드를 보여 주고 합칠 때.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>Vercel</b><span>웹 서비스 · 실행</span></p><dl>
<div><dt>무엇</dt><dd>GitHub의 코드를 가져가 <b>인터넷 주소로 띄워 준다</b>.</dd></div>
<div><dt>왜</dt><dd>내 컴퓨터에서 켠 사이트는 나만 볼 수 있고, 컴퓨터를 끄면 사라진다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>만든 사이트를 다른 사람에게 보여 줄 때. <b>Preview</b>는 정식으로 내놓기 전에 확인하는 사이트다.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>Neon</b><span>웹 서비스 · DB</span></p><dl>
<div><dt>무엇</dt><dd>인터넷에서 빌려 쓰는 PostgreSQL. 회원, 예약 같은 <b>데이터</b>가 여기 있다.</dd></div>
<div><dt>왜</dt><dd>Vercel은 코드를 실행할 뿐 데이터를 계속 보관하지 않는다. DB는 따로 있어야 한다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>배포한 사이트가 저장하고 꺼낼 DB가 필요할 때.</dd></div>
</dl></div>
</div>

이번에 옛날 것이었던 곳은 셋 중 **Neon**이다.

<figure class="fig">
<div class="flow"><span class="node">GitHub dev <small>코드 최신</small></span><i class="ar">→</i><span class="node">Vercel Preview <small>코드 최신</small></span><i class="ar">→</i><span class="node off">Neon preview/dev <small>DB는 옛날 구조</small></span></div>
<figcaption>앞의 두 개만 보고 "최신"이라고 생각했다.</figcaption>
</figure>

<div class="note stuck"><b>이름이 비슷해서 같은 것인 줄 알았다</b><p>GitHub의 <code>dev</code>와 Neon의 <code>preview/dev</code>는 이름만 비슷하다. GitHub 브랜치는 <b>코드의 버전</b>, Neon 브랜치는 <b>DB의 버전</b>이다.</p><p>Neon 브랜치는 만들 때 원본을 복사해 온다. 그 뒤로는 따로 산다. 사진을 찍은 뒤에 원본이 바뀌어도 사진은 그대로인 것과 같다.</p></div>

테이블을 만드는 [Migration 파일]({{ site.baseurl }}{% post_url 2026-09-19-concepts-migration %})은 이미 `dev`에 merge돼 있었다. 하지만 파일이 저장소에 있는 것과 DB에 적용된 것은 다르다.

## 어떻게 풀었나

<ol class="steps">
<li><b>어느 DB인지부터 확인했다</b><span>평소 쓰던 <code>.env.local</code>은 내 컴퓨터의 DB를 가리킨다. Preview DB 주소만 담은 임시 파일을 따로 만들었다.</span></li>
<li><b>무엇이 빠졌는지 봤다</b><span><code>db:migrate:status</code>는 보기만 하는 명령이라 안전하다. 적용되지 않은 파일이 나왔다.</span></li>
<li><b>빠진 것만 적용했다</b><span><code>db:migrate</code>를 실행하고 <code>status</code>를 한 번 더 봤다.</span></li>
<li><b>Preview를 다시 열었다</b><span>코드는 최신이었으니 다시 배포하지 않았다. 기기 정보가 나왔다.</span></li>
</ol>

<p class="code-file"><b>터미널</b></p>

```bash
node --env-file="$TEMP/preview-dev.env" scripts/db-migrate-status.mjs    # 보기만 한다
```

<div class="note"><b>DB 주소에는 비밀번호가 들어 있다</b><p>GitHub, 블로그, 채팅에 올리면 안 된다. 임시 파일은 끝나고 지운다.</p></div>

| | 전 | 후 |
|---|---|---|
| GitHub `dev` | 최신 | 최신 |
| Vercel Preview | 최신 | 최신 |
| Neon `preview/dev` | **옛날 구조** | 최신 |
| `/api/machines` | 500 | 200 |

### 초기화 버튼을 누르지 않은 이유

Neon에는 원본 상태로 되돌리는 `Reset from parent`가 있다. 누르면 구조는 맞춰지지만 Preview에 쌓아 둔 **테스트 데이터까지 덮어쓴다**. 빠진 것만 채우면 되는 일이라 쓰지 않았다.

<div class="choose"><b>다음에 같은 에러를 만나면</b><ul>
<li><span><code>relation … does not exist</code>가 한 환경에서만 난다</span><b>그 환경이 연결된 DB부터 본다</b></li>
<li><span><code>column … does not exist</code>가 난다</span><b><code>db:migrate:status</code>로 빠진 Migration을 찾는다</b></li>
<li><span>모든 환경에서 똑같이 난다</span><b>그때 코드를 본다</b></li>
</ul></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>한 곳에서만 나는 에러는 <b>코드보다 연결된 DB</b>를 먼저 본다.</p>
<ol>
<li><span>로컬은 되는데 Preview만 500이다</span><b>서로 다른 DB를 보고 있는지 확인한다</b></li>
<li><span>Migration을 merge했는데 테이블이 없다</span><b>그 DB에 직접 적용한다</b></li>
<li><span>어느 DB인지 헷갈린다</span><b>브랜치 이름이 아니라 <code>DATABASE_URL</code>을 본다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>git switch dev</code>를 하면 연결된 DB도 바뀔까?</span></summary><p>아니다. 코드만 바뀐다. DB는 <code>DATABASE_URL</code>이 정한다.</p></details>
<details><summary><span><code>dev</code>에 새 Migration을 merge한 뒤 잊지 말아야 할 일은?</span></summary><p>Preview DB에 <code>db:migrate:status</code>를 돌려 빠진 것이 있는지 보고 적용한다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>배포 단계에서 Migration 자동 실행</b>: 이번엔 수동으로 적용했다. 빌드/배포 과정에 Migration을 넣으면 같은 문제가 반복되지 않을 것 같은데, 실패 시 배포를 어떻게 처리할지는 아직 모른다.</li>
<li><b>Neon GitHub Actions</b>: 브랜치 생성/삭제/reset을 자동화할 수 있다고 한다. Preview 환경을 PR 단위로 관리할 때 필요할 것 같다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://neon.com/docs/guides/branching-intro">Get started with branching - Neon Docs</a></li>
<li><a href="https://neon.com/docs/guides/neon-managed-vercel-integration">The Neon-Managed Vercel Integration - Neon Docs</a></li>
<li><a href="https://neon.com/docs/guides/reset-from-parent">Reset from parent - Neon Docs</a></li>
<li><a href="https://www.postgresql.org/docs/current/errcodes-appendix.html">Appendix A. PostgreSQL Error Codes</a></li>
</ul>
</section>
