---
layout: post
title: "git add, commit, push는 왜 나뉘어 있을까"
date: 2026-08-28
categories: [개념]
area: git
tags: [git]
snippet: |
  git add index.html
  git commit -m "소개 문단 수정"
  git push
look: new
---

파일을 저장했는데 GitHub에는 아무 변화가 없다. 올리려면 `add`, `commit`, `push` 세 번을 거쳐야 한다. 왜 한 번에 안 될까?

<dl class="gist">
<div><dt>왜 나뉘어 있나</dt><dd>고친 것 중 <b>일부만 골라</b> 기록하고, 다 됐을 때 <b>한꺼번에 올리려고</b> 나눠 두었다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>git add</code> → <code>git commit</code> → <code>git push</code></dd></div>
<div><dt>뭐가 다른가</dt><dd><code>add</code>는 <b>고르기</b>, <code>commit</code>은 내 컴퓨터에 <b>기록하기</b>, <code>push</code>는 GitHub에 <b>올리기</b>다.</dd></div>
</dl>

## Git과 GitHub은 같은 것일까?

이름이 비슷하지만 다르다. Git은 내 컴퓨터의 **프로그램**이고, GitHub은 인터넷의 **사이트**다.

<div class="tools">
<div class="tool"><p class="tool-name"><b>Git</b><span>명령어 도구</span></p><dl>
<div><dt>무엇</dt><dd>파일이 언제 어떻게 바뀌었는지 <b>기록하는</b> 프로그램. 내 컴퓨터에 설치한다.</dd></div>
<div><dt>왜</dt><dd><code>최종.zip</code>, <code>진짜최종.zip</code>을 만들지 않아도 예전으로 돌아갈 수 있다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>혼자 만들어도 쓴다. "어제는 됐는데 오늘은 안 된다"면 어제 기록과 비교한다.</dd></div>
</dl></div>
<div class="tool"><p class="tool-name"><b>GitHub</b><span>웹 서비스</span></p><dl>
<div><dt>무엇</dt><dd>Git의 기록을 <b>올려 두는</b> 사이트.</dd></div>
<div><dt>왜</dt><dd>내 컴퓨터에만 있으면 고장 났을 때 사라지고, 다른 사람이 볼 수 없다.</dd></div>
<div class="when"><dt>이럴 때</dt><dd>팀원과 코드를 합치거나, 다른 컴퓨터에서 이어서 하거나, 만든 것을 보여 줄 때.</dd></div>
</dl></div>
</div>

그래서 `add`와 `commit`은 Git만 있으면 되고, `push`부터 GitHub이 필요하다.

## 이삿짐으로 보면

<figure class="fig">
<div class="flow"><span class="node">고친 파일 <small>방 안의 물건</small></span><i class="ar">add →</i><span class="node key">담은 것 <small>상자</small></span><i class="ar">commit →</i><span class="node key">기록 <small>이름표 붙인 상자</small></span><i class="ar">push →</i><span class="node">GitHub <small>새집</small></span></div>
<figcaption><code>commit</code>까지는 모두 내 컴퓨터에서 일어난다. 인터넷이 없어도 된다.</figcaption>
</figure>

<p class="code-file"><b>터미널</b></p>

```bash
git add index.html               # 이번에 담을 파일을 고른다
git commit -m "소개 문단 수정"     # 무엇을 바꿨는지 적어 기록한다
git push                         # GitHub로 올린다
```

## add와 commit은 왜 따로일까?

가장 헷갈렸던 부분이다. 파일을 두 개 고쳤는데 **서로 다른 일**일 때가 있다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>한꺼번에 담으면</small><div class="flow down"><span class="node">소개 문단 + 버튼 색</span><i class="ar">↓</i><span class="node">커밋 1개</span></div><span class="big bad">버튼 색만 되돌리고 싶어도 함께 돌아간다</span></div>
<div class="pane good"><small>골라 담으면</small><div class="flow down"><span class="node">소개 문단</span><span class="node">버튼 색</span><i class="ar">↓</i><span class="node key">커밋 2개</span></div><span class="big ok">하나만 골라 되돌릴 수 있다</span></div>
</div>
</figure>

`git add .`은 고친 것을 모두 담는다. 한 가지 일만 했을 때 편하다.

## 그럼 commit과 push는?

`commit`은 나만 보는 기록이라 **고치기 쉽다**. `push`하면 다른 사람이 받아 갈 수 있어서 되돌리기 어렵다. 그래서 여러 번 `commit`하고, 정리가 되면 `push`한다.

<div class="note stuck"><b>git log를 쳤더니 화면이 멈췄다</b><p>멈춘 것이 아니라 기록을 보여 주는 화면이 열린 것이다. <b><code>q</code></b> 를 누르면 나온다.</p></div>

<div class="note"><b>지금 어디까지 했는지 모르겠다면</b><p><code>git status</code>를 친다. 담지 않은 파일은 빨간색, 담은 파일은 초록색으로 보여 준다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p><b>고르고, 기록하고, 올린다.</b></p>
<ol>
<li><span>고친 것 중 하나만 기록하고 싶다</span><b>그 파일만 <code>git add</code></b></li>
<li><span>GitHub에 안 보인다</span><b><code>git push</code>까지 했는지 본다</b></li>
<li><span>지금 상태를 모르겠다</span><b><code>git status</code></b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span><code>commit</code>까지 했는데 컴퓨터가 고장 났다. GitHub에서 받을 수 있을까?</span></summary><p>없다. <code>push</code>하기 전까지는 내 컴퓨터에만 있다.</p></details>
<details><summary><span>파일 세 개 중 두 개만 기록하려면?</span></summary><p>두 파일만 <code>git add</code>하고 <code>git commit</code>한다.</p></details>
</div>

다른 명령어까지 한 장으로 보려면 [Git 명령어 지도]({{ site.baseurl }}{% post_url 2026-08-31-git-github-command-study %})를 본다.
