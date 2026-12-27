---
layout: post
title: "merge 충돌이 났을 때 해결하는 방법"
date: 2026-08-31
categories: [트러블슈팅]
area: git
tags: [branch, merge, conflict]
snippet: |
  <<<<<<< HEAD
  안녕하세요
  =======
  반갑습니다
  >>>>>>> new-feature
look: new
---

`git merge`를 했더니 `CONFLICT`라는 글자가 나오고, 파일 안에 `<<<<<<<` 같은 기호가 잔뜩 생겼다. 망가진 것이 아니라 **Git이 물어보는 것**이다.

<dl class="gist">
<div><dt>왜 생기나</dt><dd>두 브랜치가 <b>같은 파일의 같은 줄</b>을 다르게 고쳐서, Git이 고를 수 없다.</dd></div>
<div><dt>어떻게 푸나</dt><dd>파일을 열어 남길 내용을 정하고 기호를 지운다. 그다음 <code>git add</code>, <code>git commit</code>.</dd></div>
<div><dt>뭐가 다른가</dt><dd>다른 파일이나 떨어진 줄을 고쳤다면 Git이 <b>알아서</b> 합친다.</dd></div>
</dl>

## 언제 충돌이 날까?

<figure class="fig">
<div class="duo">
<div class="pane good"><small>알아서 합쳐진다</small><div class="flow"><span class="node">main: 1번째 줄</span><span class="node">new-feature: 20번째 줄</span></div><span class="big ok">서로 다른 곳이라 둘 다 넣으면 된다</span></div>
<div class="pane"><small>충돌이 난다</small><div class="flow"><span class="node">main: 1번째 줄 "안녕하세요"</span><span class="node">new-feature: 1번째 줄 "반갑습니다"</span></div><span class="big bad">둘 중 무엇이 맞는지 Git은 모른다</span></div>
</div>
</figure>

## 이상한 기호는 무슨 뜻일까?

<p class="code-file"><b>README.md</b> <span>충돌이 난 파일</span></p>

```text
<<<<<<< HEAD
안녕하세요
=======
반갑습니다
>>>>>>> new-feature
```

`=======`를 가운데 두고 **위는 지금 내가 있는 브랜치**(`main`), **아래는 가져오려던 브랜치**(`new-feature`)의 내용이다. 기호 세 줄은 Git이 그은 안내선일 뿐이다.

## 어떻게 풀까?

<ol class="steps">
<li><b>어느 파일인지 본다</b><span><code>git status</code>를 치면 <code>both modified</code>라고 나온다.</span></li>
<li><b>남길 내용을 정한다</b><span>위만, 아래만, 둘 다, 아예 새로 써도 된다. 무엇이 맞는지는 <b>사람이</b> 정한다.</span></li>
<li><b>기호 세 줄을 지운다</b><span>하나라도 남으면 그대로 코드에 들어가 에러가 난다.</span></li>
<li><b>기록한다</b><span><code>git add README.md</code> 다음 <code>git commit</code>. 이것으로 합치기가 끝난다.</span></li>
</ol>

<figure class="fig">
<div class="duo">
<div class="pane"><small>고치기 전</small><div class="flow down"><span class="node"><<<<<<< HEAD</span><i class="ar">↓</i><span class="node">안녕하세요</span><i class="ar">↓</i><span class="node">=======</span><i class="ar">↓</i><span class="node">반갑습니다</span><i class="ar">↓</i><span class="node">>>>>>>> new-feature</span></div></div>
<div class="pane good"><small>고친 뒤</small><div class="flow"><span class="node key">안녕하세요, 반갑습니다</span></div><span class="big ok">기호가 하나도 없다</span></div>
</div>
</figure>

<div class="note stuck"><b>뭐가 뭔지 모르겠다면 멈춰도 된다</b><p><code>git merge --abort</code>를 치면 <b>합치기 전으로</b> 돌아간다. 고치던 중이라도 괜찮다. 다시 시작하면 된다.</p></div>

<div class="note"><b>VS Code나 IntelliJ에서는</b><p>위, 아래, 둘 다 중에서 고르는 버튼이 나온다. 누르면 기호까지 지워 준다. 하는 일은 똑같다.</p></div>

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>충돌은 고장이 아니라 <b>"어느 쪽이 맞나요?"라는 질문</b>이다.</p>
<ol>
<li><span><code>CONFLICT</code>가 떴다</span><b><code>git status</code>로 파일을 찾는다</b></li>
<li><span>기호가 잔뜩 있다</span><b>남길 내용만 두고 세 줄을 지운다</b></li>
<li><span>다 고쳤다</span><b><code>git add</code>, <code>git commit</code></b></li>
<li><span>자신이 없다</span><b><code>git merge --abort</code>로 돌아간다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>두 사람이 서로 다른 파일을 고쳤다. 충돌이 날까?</span></summary><p>안 난다. Git이 알아서 합친다.</p></details>
<details><summary><span><code>HEAD</code>라고 적힌 쪽은 누구의 내용일까?</span></summary><p>지금 내가 있는 브랜치의 내용이다.</p></details>
</div>
