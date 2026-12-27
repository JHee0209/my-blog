---
layout: post
title: "commit, push, pull, PR은 뭐가 다를까"
date: 2026-08-31
categories: [개념]
area: git
tags: [commit, PR]
mermaid: true
snippet: |
  git pull origin main
  git push origin feature/login
  # 그다음 GitHub에서 Pull Request
look: new
---

혼자 쓸 때는 `add`, `commit`, `push`만 반복하면 됐다. 두 명이 되자 `push`가 거절당했다. 그리고 `Pull Request`라는 말이 나왔다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>여럿이 같은 코드를 고치면 <b>서로의 것을 덮어쓸</b> 수 있다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>내 브랜치에 <code>push</code>하고, GitHub에서 PR을 열고, 확인받은 뒤 합친다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>commit</code> · <code>push</code> · <code>pull</code>은 <b>Git 명령어</b>, PR은 <b>GitHub의 기능</b>이다. PR은 "합쳐도 될까요?"라는 질문이다.</dd></div>
</dl>

## push가 왜 거절당했을까?

내가 작업하는 동안 팀원이 먼저 올렸다. (알아보기 쉽게 만든 예시다.)

<figure class="fig">
<div class="duo">
<div class="pane"><small>내 컴퓨터</small><div class="flow"><span class="node">기록 1</span><i class="ar">→</i><span class="node">기록 2</span><i class="ar">→</i><span class="node key">내 작업</span></div></div>
<div class="pane"><small>GitHub</small><div class="flow"><span class="node">기록 1</span><i class="ar">→</i><span class="node">기록 2</span><i class="ar">→</i><span class="node key">팀원의 로그인</span></div></div>
</div>
<figcaption>그대로 올리면 팀원의 로그인이 사라진다. 그래서 Git이 막는다.</figcaption>
</figure>

<p class="code-file"><b>터미널</b></p>

```bash
git push origin main     # 거절된다: 먼저 최신 기록을 받아 가세요
git pull origin main     # 팀원의 것을 받아 내 것과 합친다
git push origin main     # 이제 올라간다
```

`pull`을 했더니 충돌이 났다면 [같은 줄을 서로 다르게 고친 것]({{ site.baseurl }}{% post_url 2026-08-31-branch-merge-conflict-solve %})이다. 고친 뒤 `commit`하고 올린다.

<div class="choose"><b>언제 pull을 할까</b><ul>
<li><span>오늘 작업을 시작할 때</span><b>최신에서 시작한다</b></li>
<li><span><code>push</code>하기 바로 전</span><b>거절당하는 일이 줄어든다</b></li>
</ul></div>

## PR은 뭐가 다를까?

`push`가 되는데 왜 PR을 만들까? `main`에 바로 올리면 **아무도 안 본 코드**가 들어간다. 내 코드가 고장 나 있으면 모두가 멈춘다.

<figure class="fig">
<div class="flow"><span class="node">feature/login <small>내 브랜치</small></span><i class="ar">push →</i><span class="node">GitHub</span><i class="ar">→</i><span class="node key">PR <small>합쳐도 될까요?</small></span><i class="ar">→</i><span class="node">팀원이 확인</span><i class="ar">→</i><span class="node">main에 합쳐진다</span></div>
<figcaption>고칠 것이 있으면 같은 브랜치에 다시 <code>push</code>한다. PR에 자동으로 더해진다.</figcaption>
</figure>

<p class="code-file"><b>터미널</b></p>

```bash
git checkout -b feature/login
git add .
git commit -m "로그인 기능 추가"
git push origin feature/login     # main이 아니라 내 브랜치로
```

그다음은 GitHub 화면에서 한다. `Compare & pull request`를 누르고 무엇을 왜 바꿨는지 적는다.

| | 어디서 하나 | 하는 일 |
|---|---|---|
| `commit` | 내 컴퓨터 | 기록한다 |
| `push` | 내 컴퓨터 → GitHub | 올린다 |
| `pull` | GitHub → 내 컴퓨터 | 받아서 합친다 |
| PR | **GitHub 화면** | 합치기 전에 물어본다 |

<div class="note stuck"><b>Pull Request인데 왜 pull일까?</b><p>이름 때문에 <code>git pull</code>과 비슷한 것인 줄 알았다. "내 브랜치를 <b>당겨 가 주세요</b>"라고 부탁하는 것이라 이런 이름이다. 명령어 <code>git pull</code>과는 다른 일이다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>혼자면 <code>push</code>, 여럿이면 <b>브랜치에 올리고 PR로 묻는다</b>.</p>
<ol>
<li><span><code>push</code>가 거절당했다</span><b><code>git pull</code>로 최신을 받고 다시 올린다</b></li>
<li><span>확인 없이 <code>main</code>에 들어간다</span><b>브랜치를 만들어 PR을 연다</b></li>
<li><span>PR에서 고칠 것이 나왔다</span><b>같은 브랜치에 다시 <code>push</code>한다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>PR을 만들려면 먼저 해야 하는 일은?</span></summary><p>내 브랜치를 GitHub에 <code>push</code>한다. GitHub에 없는 것은 비교할 수 없다.</p></details>
<details><summary><span><code>git pull</code>을 하면 내 작업이 사라질까?</span></summary><p>아니다. 받아서 내 기록과 합친다. 같은 줄을 고쳤으면 충돌을 직접 풀어야 한다.</p></details>
</div>
