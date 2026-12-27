---
layout: post
title: "ArrayList와 LinkedList, 뭐가 다를까"
date: 2026-10-17 13:00:00 +0900
categories: [개념]
area: java
tags: [Java, ArrayList, LinkedList]
snippet: |
  List<String> menu = new ArrayList<>();
  menu.add("김밥");
  menu.add("라면");
  menu.add(1, "떡볶이");
  menu.get(2);
look: new
---

`add`로 넣고 `get`으로 꺼내고 `remove`로 지운다. 쓰는 법이 똑같은데 왜 두 개나 있을까?

<dl class="gist">
<div><dt>왜 나뉘어 있나</dt><dd>값을 <b>보관하는 방식</b>이 달라서 빠른 일이 다르다.</dd></div>
<div><dt>어떻게 쓰나</dt><dd><code>List&lt;String&gt; menu = new ArrayList&lt;&gt;();</code> 왼쪽은 <code>List</code>로 적는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><code>ArrayList</code>는 <b>번호로 꺼내기</b>가 빠르고, <code>LinkedList</code>는 <b>맨 앞에 넣고 빼기</b>가 빠르다. 거의 항상 <code>ArrayList</code>면 된다.</dd></div>
</dl>

## 서랍장과 보물찾기 쪽지

<figure class="fig">
<div class="duo">
<div class="pane good"><small>ArrayList: 번호 붙은 서랍장</small><div class="flow"><span class="node">0 김밥</span><span class="node">1 라면</span><span class="node">2 우동</span></div><ul class="chk"><li class="y">2번? 바로 2번 칸을 연다</li></ul></div>
<div class="pane"><small>LinkedList: 다음 위치가 적힌 쪽지</small><div class="flow"><span class="node">김밥</span><i class="ar">↔</i><span class="node">라면</span><i class="ar">↔</i><span class="node">우동</span></div><ul class="chk"><li class="y">2번? 첫 쪽지부터 따라간다</li></ul></div>
</div>
</figure>

### 중간에 "떡볶이"를 넣으면

<figure class="fig">
<div class="duo">
<div class="pane"><small>ArrayList</small><div class="flow"><span class="node">김밥</span><span class="node key">빈칸</span><span class="node">라면 →</span><span class="node">우동 →</span></div><ul class="chk"><li class="y">뒤의 값을 <b>모두 한 칸씩 민다</b></li></ul></div>
<div class="pane"><small>LinkedList</small><div class="flow"><span class="node">김밥</span><i class="ar">↔</i><span class="node key">떡볶이</span><i class="ar">↔</i><span class="node">라면</span><i class="ar">↔</i><span class="node">우동</span></div><ul class="chk"><li class="y">앞뒤 <b>연결만 바꾼다</b></li></ul></div>
</div>
</figure>

<div class="note stuck"><b>그럼 중간에 넣을 때는 LinkedList가 빠를까?</b><p>반만 맞다. 연결을 바꾸는 것은 금방이지만 <b>그 자리까지 찾아가는 데</b> 시간이 든다. 처음부터 쪽지를 하나씩 따라가야 한다. 그래서 <code>LinkedList</code>가 확실히 좋은 것은 찾아갈 필요가 없는 <b>맨 앞</b>이다.</p></div>

| 하는 일 | ArrayList | LinkedList |
|---|---|---|
| `get(i)` 번호로 꺼내기 | 바로 | 세면서 찾아간다 |
| 맨 뒤에 넣기 | 바로 | 바로 |
| 맨 앞에 넣기 | 모두 민다 | **바로** |
| 중간에 넣기 | 뒤를 민다 | 찾아가서 연결을 바꾼다 |

<div class="choose"><b>언제 무엇을 쓸까</b><ul>
<li><span>목록을 담고 보여 준다(거의 모든 경우)</span><b><code>ArrayList</code></b></li>
<li><span>번호로 자주 꺼낸다</span><b><code>ArrayList</code></b></li>
<li><span>맨 앞에서 계속 넣고 뺀다</span><b><code>LinkedList</code>. 이럴 때는 <code>ArrayDeque</code>를 더 많이 쓴다</b></li>
</ul></div>

칸이 모자라면 `ArrayList`가 알아서 늘린다. 배열처럼 크기를 미리 정하지 않아도 된다.

## 왼쪽은 List인데 오른쪽은 왜 ArrayList일까?

`List<String> menu = new ArrayList<>();` 앞뒤가 달라도 되는지 가장 헷갈렸다.

<figure class="fig">
<div class="cards n2">
<div class="card"><h4>왼쪽 List</h4><p><b>리모컨</b>. 누를 수 있는 버튼을 정한다. <code>add</code>, <code>get</code>, <code>remove</code></p></div>
<div class="card pick"><h4>오른쪽 ArrayList</h4><p><b>TV</b>. 버튼을 누르면 실제로 일하는 쪽</p></div>
</div>
</figure>

`List`는 "이런 버튼이 있어야 한다"고 적어 둔 약속(인터페이스)이다. `ArrayList`와 `LinkedList`는 둘 다 그 약속을 지킨다. 그래서 같은 리모컨으로 쓸 수 있다.

<p class="code-file"><b>되는 것과 안 되는 것</b></p>

```java
List<String> a = new ArrayList<>();          // 된다
List<String> b = new LinkedList<>();         // 된다
ArrayList<String> c = new LinkedList<>();    // 안 된다. 서로 다른 TV다
List<String> d = new List<>();               // 안 된다. 리모컨만으로는 못 본다
```

**왜 굳이 `List`로 적을까?** 나중에 바꿀 때 **오른쪽 한 곳만** 고치면 된다. 메서드도 `List`로 받으면 어느 쪽이 와도 된다. 대신 `ArrayList`에만 있는 기능은 쓸 수 없다. [Spring에서 인터페이스로 받는 이유]({{ site.baseurl }}{% post_url 2026-10-26-spring-ioc-container-di %})와 같다.

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>쓰는 법은 같고 <b>안에서 일하는 방식</b>이 다르다. 고민되면 <code>ArrayList</code>.</p>
<ol>
<li><span>번호로 자주 꺼낸다</span><b><code>ArrayList</code>는 바로 연다</b></li>
<li><span>맨 앞에 자주 넣는다</span><b><code>LinkedList</code>는 밀지 않는다</b></li>
<li><span>나중에 바꿀지도 모른다</span><b>왼쪽을 <code>List</code>로 적어 둔다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>1만 개가 든 목록에서 <code>get(5000)</code>이 더 빠른 것은?</span></summary><p><code>ArrayList</code>다. 5000번 칸을 바로 연다.</p></details>
<details><summary><span><code>List&lt;String&gt; a = new ArrayList&lt;&gt;();</code>에서 <code>a</code>로 <code>ArrayList</code>에만 있는 기능을 쓸 수 있을까?</span></summary><p>없다. 리모컨(<code>List</code>)에 있는 버튼만 누를 수 있다.</p></details>
</div>

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>배열(array)</b>: ArrayList의 속은 배열이다. 배열이 칸 수가 고정이라는 점을 알아야 ArrayList가 왜 "자동으로 늘어난다"고 강조하는지 이해된다.</li>
<li><b>시간 복잡도(Big-O)</b>: "빠르다, 느리다"를 숫자로 비교하는 방법이다. 공식 문서의 상수 시간, 선형 시간 같은 표현을 읽으려면 필요하다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html">ArrayList (Java SE 21 API)</a></li>
<li><a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html">LinkedList (Java SE 21 API)</a></li>
<li><a href="https://docs.oracle.com/javase/tutorial/collections/implementations/list.html">List Implementations (The Java Tutorials)</a></li>
<li><a href="https://docs.oracle.com/javase/tutorial/java/concepts/interface.html">What Is an Interface? (The Java Tutorials)</a></li>
</ul>
</section>
