---
layout: post
title: "Migration이란? DB 구조를 코드처럼 관리하기"
date: 2026-09-19 22:30:00 +0900
categories: [개념]
area: database
tags: [database, migration, PostgreSQL, SQL]
snippet: |
  -- db/migrations/0012_machine_memo.sql
  ALTER TABLE machines
    ADD COLUMN memo TEXT;
look: new
---

내 컴퓨터에서는 잘 되는데 팀원 컴퓨터에서는 "그런 컬럼이 없다"는 에러가 난다. 코드는 똑같이 받았는데 왜일까?

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>코드는 <code>git pull</code>로 같아지지만 <b>DB 구조는 따라오지 않는다</b>. 내가 직접 바꾼 구조는 나만 안다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>바꾸는 SQL을 <b>번호 붙인 파일</b>로 남기고, DB마다 명령으로 적용한다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>migrate:status</code>는 <b>보기만</b> 하고 <code>migrate</code>는 <b>실제로 바꾼다</b>. 파일을 merge한 것과 DB에 적용한 것은 다르다.</dd></div>
</dl>

## DB 콘솔에서 바로 고치면 안 될까?

<figure class="fig">
<div class="duo">
<div class="pane"><small>콘솔에서 직접 고치면</small><div class="flow"><span class="node">내 DB <small>memo 있음</small></span><span class="node off">팀원 DB <small>memo 없음</small></span><span class="node off">배포 DB <small>memo 없음</small></span></div><span class="big bad">무엇을 바꿨는지 나만 안다</span></div>
<div class="pane good"><small>파일로 남기면</small><div class="flow down"><span class="node key">0012_machine_memo.sql</span><i class="ar">각자 적용 ↓</i><span class="node">내 DB</span><span class="node">팀원 DB</span><span class="node">배포 DB</span></div><span class="big ok">누가 적용해도 똑같은 구조가 된다</span></div>
</div>
</figure>

**Migration**은 DB 구조를 바꾼 내용을 파일로 하나씩 쌓아 두고 순서대로 적용하는 방법이다. 가구 조립 설명서와 비슷하다. 완성 사진만 있으면 어디까지 했는지 모르지만, 번호가 붙은 설명서가 있으면 **다음 장부터** 이어서 하면 된다.

## 어떻게 쓸까?

기기 테이블에 메모 칸을 추가해 보자. (알아보기 쉽게 줄인 예시다.)

<p class="code-file"><b>db/migrations/0012_machine_memo.sql</b> <span>구조를 바꾸는 SQL을 담은 파일</span></p>

```sql
ALTER TABLE machines
  ADD COLUMN memo TEXT;
```

이 파일을 커밋해도 **아직 어떤 DB도 바뀌지 않았다**. 적용은 따로 한다.

<p class="code-file"><b>터미널</b></p>

```bash
npm run db:migrate:status    # 어디까지 적용됐는지 보기만 한다
npm run db:migrate           # 아직 안 한 것만 적용한다
```

<p class="code-file"><b>실행 결과</b></p>

```text
건너뜀  0010_facility_inspection_status.sql
건너뜀  0011_manual_warning_types.sql
적용    0012_machine_memo.sql
```

<div class="note"><b>이미 한 것은 어떻게 알고 건너뛸까?</b><p>DB 안에 <b>적용한 번호를 적어 두는 표</b>가 있다. 명령을 실행하면 이 표와 폴더의 파일을 비교해서 표에 없는 것만 실행한다. 그래서 여러 번 실행해도 같은 SQL이 두 번 돌지 않는다.</p></div>

지켜야 할 약속은 하나다. **이미 적용한 파일은 고치지 않는다.** 다른 사람은 벌써 옛날 내용으로 적용했다. 고칠 것이 있으면 새 번호로 파일을 하나 더 만든다.

## 언제 만들고, 언제 실행할까?

처음에는 이 둘을 한 가지로 생각해서 헷갈렸다. 다른 질문이었다.

<div class="choose"><b>파일을 만들어야 할까?</b><ul>
<li><span>테이블이나 컬럼을 추가하고 지울 때</span><b>만든다</b></li>
<li><span>타입, <code>NOT NULL</code>, 외래키, 인덱스를 바꿀 때</span><b>만든다</b></li>
<li><span>조회 SQL이나 화면만 고칠 때</span><b>안 만든다</b></li>
<li><span>데이터 몇 건을 고칠 때</span><b>안 만든다. 구조가 아니라 데이터다</b></li>
</ul></div>

실행은 **DB마다 따로** 한다. 로컬, 확인용, 실제 서비스 DB가 있으면 세 번이다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>칸을 추가할 때</small><div class="flow"><span class="node key">DB 먼저</span><i class="ar">→</i><span class="node">코드 배포</span></div><ul class="chk"><li class="y">코드가 먼저 가면 없는 칸을 찾다가 에러가 난다</li></ul></div>
<div class="pane"><small>칸을 지울 때</small><div class="flow"><span class="node key">코드에서 먼저 안 쓰게</span><i class="ar">→</i><span class="node">DB에서 삭제</span></div><ul class="chk"><li class="y">DB가 먼저 지워지면 아직 쓰는 코드가 깨진다</li></ul></div>
</div>
</figure>

<div class="note stuck"><b>merge했으니 DB도 바뀐 줄 알았다</b><p>파일은 그냥 코드다. 어느 DB에 적용할지는 브랜치가 아니라 <b><code>DATABASE_URL</code></b> 이 정한다. 이걸 놓쳐서 확인용 사이트에서만 500 에러가 난 적이 있다. 그때의 기록은 <a href="{{ site.baseurl }}{% post_url 2026-09-19-neon-migration %}">여기에 정리했다</a>.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>DB 구조의 변경도 <b>파일로 남기고, DB마다 적용한다</b>.</p>
<ol>
<li><span>내가 바꾼 구조를 팀원이 모른다</span><b>SQL 파일로 만들어 커밋한다</b></li>
<li><span>어디까지 적용했는지 모른다</span><b><code>db:migrate:status</code>로 본다</b></li>
<li><span>이미 적용한 파일에 실수가 있다</span><b>고치지 말고 새 번호로 추가한다</b></li>
<li><span>새 DB를 만들어야 한다</span><b>1번부터 모두 실행하면 같은 구조가 된다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>Migration 파일이 <code>main</code>에 들어갔다. 서비스 DB에 새 컬럼이 있을까?</span></summary><p>아직 없을 수 있다. 그 DB에 <code>migrate</code>를 실행해야 생긴다.</p></details>
<details><summary><span>컬럼을 추가하는 변경에서 코드를 먼저 배포하면?</span></summary><p>없는 컬럼을 찾다가 에러가 난다. DB를 먼저 바꾼다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>롤백(down migration)</b>: 적용한 Migration을 되돌리는 방법. 적용만 해봤고 되돌려본 적은 없다. 되돌릴 수 없는 변경(컬럼 삭제 등)은 어떻게 하는지 아직 모른다.</li>
<li><b>데이터 Migration</b>: 구조가 아니라 기존 데이터 자체를 바꾸는 경우. 예를 들어 컬럼을 둘로 쪼개면서 기존 값을 옮겨야 할 때가 있다고 한다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://www.prisma.io/docs/orm/prisma-migrate/understanding-prisma-migrate/mental-model">Understanding Migrations - Prisma Docs</a></li>
<li><a href="https://www.postgresql.org/docs/current/sql-altertable.html">ALTER TABLE - PostgreSQL Documentation</a></li>
</ul>
</section>
