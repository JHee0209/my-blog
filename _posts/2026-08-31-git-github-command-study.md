---
layout: post
title: "Git 기본 명령어, 어디에 쓰는 걸까"
date: 2026-08-31
categories: [개념]
area: git
tags: [git, github]
snippet: |
  git clone 주소
  git checkout -b new-feature
  git merge new-feature
  git pull
look: new
---

명령어를 하나씩 외웠더니 금방 섞였다. **파일이 어디에서 어디로 가는지**를 그려 놓고 보니 명령어가 화살표 하나로 보였다.

<dl class="gist">
<div><dt>왜 쓰나</dt><dd>언제 무엇을 바꿨는지 남기고, 되돌리고, 다른 사람과 합치기 위해서다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd>고치기 → <code>add</code> → <code>commit</code> → <code>push</code>. 남의 것은 <code>pull</code>로 받는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>init</code>은 <b>새로 만들기</b>, <code>clone</code>은 <b>있는 것 가져오기</b>. <code>reset</code>은 기록을 <b>지우고</b>, <code>revert</code>는 취소했다는 기록을 <b>더한다</b>.</dd></div>
</dl>

## 네 곳을 오간다

<figure class="fig">
<div class="flow"><span class="node">작업 폴더 <small>고치는 곳</small></span><i class="ar">add →</i><span class="node">스테이징 <small>담아 둔 곳</small></span><i class="ar">commit →</i><span class="node key">내 저장소 <small>내 컴퓨터의 기록</small></span><i class="ar">push →</i><span class="node key">GitHub <small>모두의 기록</small></span></div>
<div class="flow"><span class="node">GitHub</span><i class="ar">pull →</i><span class="node">내 저장소 + 작업 폴더</span></div>
<figcaption>지금 파일이 어디에 있고 어디로 보내고 싶은지만 알면 명령어가 정해진다.</figcaption>
</figure>

왜 담는 단계가 따로 있는지는 [add, commit, push 글]({{ site.baseurl }}{% post_url 2026-08-28-git-github %})에 적었다.

## 저장소는 어떻게 시작할까?

<div class="choose"><b>처음에 칠 명령</b><ul>
<li><span>내 폴더를 처음으로 관리하기 시작한다</span><b><code>git init</code></b></li>
<li><span>GitHub에 이미 있는 것을 가져온다</span><b><code>git clone 주소</code></b></li>
</ul></div>

`clone`은 파일만 받는 것이 아니라 **지금까지의 기록**까지 받는다. GitHub과도 이미 이어져 있어서 바로 `push`할 수 있다.

## 원래 코드를 안 건드리고 시험해 보려면?

**브랜치**를 만든다. 원래 줄기에서 갈라져 나온 다른 줄기다. 망쳐도 `main`은 그대로다.

<figure class="fig">
<div class="duo">
<div class="pane"><small>갈라져서 작업한다</small><div class="flow"><span class="node">main</span><i class="ar">→</i><span class="node">기록 1</span><i class="ar">→</i><span class="node">기록 2</span></div><div class="flow"><span class="node key">new-feature</span><i class="ar">→</i><span class="node">기록 2</span><i class="ar">→</i><span class="node">작업 1</span><i class="ar">→</i><span class="node">작업 2</span></div></div>
<div class="pane good"><small>끝나면 합친다</small><div class="flow down"><span class="node">main <small>작업 1, 2가 들어왔다</small></span><i class="ar">↓</i><span class="node key">merge 완료</span></div></div>
</div>
</figure>

<p class="code-file"><b>터미널</b></p>

```bash
git checkout -b new-feature    # 만들고 바로 옮겨 간다
# … 고치고 add, commit …
git checkout main              # 돌아와서
git merge new-feature          # 합친다
```

<div class="note stuck"><b>merge는 받을 쪽에서 한다</b><p><code>new-feature</code>에 있는 채로 <code>git merge main</code>을 하면 거꾸로다. <b>합쳐질 곳으로 먼저 옮긴 뒤</b> 가져올 브랜치 이름을 적는다. 같은 줄을 서로 다르게 고쳤다면 <a href="{{ site.baseurl }}{% post_url 2026-08-31-branch-merge-conflict-solve %}">충돌</a>이 난다.</p></div>

## 잘못 기록했다면?

<figure class="fig">
<div class="duo">
<div class="pane"><small>reset: 지운다</small><div class="flow"><span class="node">1</span><i class="ar">→</i><span class="node">2</span><i class="ar">→</i><span class="node off">3 <small>사라진다</small></span></div><ul class="chk"><li class="y">처음부터 없던 일처럼 된다</li></ul></div>
<div class="pane good"><small>revert: 취소를 더한다</small><div class="flow"><span class="node">1</span><i class="ar">→</i><span class="node">2</span><i class="ar">→</i><span class="node">3</span><i class="ar">→</i><span class="node key">3을 취소</span></div><ul class="chk"><li class="y">기록은 남고 내용만 되돌아간다</li></ul></div>
</div>
</figure>

<div class="choose"><b>어떻게 되돌릴까</b><ul>
<li><span>아직 <code>push</code> 안 한 내 기록</span><b><code>git reset</code></b></li>
<li><span>이미 <code>push</code>해서 남이 받았을 수 있다</span><b><code>git revert</code></b></li>
</ul></div>

`push`한 기록을 `reset`으로 지우면 받아 간 사람의 기록과 어긋난다.

<div class="note"><b>reset --hard는 조심한다</b><p><code>git reset HEAD~1</code>은 기록만 되돌리고 고친 내용은 폴더에 남긴다. 뒤에 <code>--hard</code>를 붙이면 <b>고친 내용까지</b> 사라진다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>명령어는 <b>어디에서 어디로</b> 옮기는지를 정한다.</p>
<ol>
<li><span>내 기록을 모두에게 보낸다</span><b><code>git push</code></b></li>
<li><span>모두의 기록을 받는다</span><b><code>git pull</code></b></li>
<li><span>원래 코드가 망가질까 걱정된다</span><b>브랜치를 만든다</b></li>
<li><span>이미 올린 것을 취소한다</span><b><code>git revert</code></b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>팀원의 저장소를 처음 받을 때는 <code>init</code>일까 <code>clone</code>일까?</span></summary><p><code>clone</code>이다. 이미 있는 저장소를 기록까지 가져온다.</p></details>
<details><summary><span>어제 <code>push</code>한 커밋을 취소하려면?</span></summary><p><code>git revert</code>. 다른 사람이 이미 받았을 수 있어서 기록을 지우지 않는다.</p></details>
</div>
