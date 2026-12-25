---
layout: default
title: Guestbook
permalink: /guestbook/
---
<link rel="stylesheet" href="{{ '/assets/css/blog.css' | relative_url }}">
<style>
.gb-card { max-width: 820px; margin: 0 auto; padding: 1.6rem 1.8rem 1.4rem; border: 1px solid var(--pf-line); border-radius: var(--pf-radius);
  background: rgba(255, 255, 255, 0.9); box-shadow: var(--pf-shadow); }
.gb-note { display: flex; align-items: flex-start; gap: 0.6rem; margin: 0 0 1.2rem; padding: 0.85rem 1rem; border-radius: 12px; background: var(--pf-soft);
  color: var(--pf-text); font-size: 0.9rem; line-height: 1.65; word-break: keep-all; }
.gb-note svg { flex: none; width: 19px; height: 19px; margin-top: 0.15rem; color: var(--pf-ink); }
.gb-note a { color: var(--pf-brand); font-weight: 600; }
.gb-board { min-height: 300px; }
@media (max-width: 640px) { .gb-card { padding: 1.1rem 1rem 1rem; } }
</style>

<div class="pf-page">
  <div class="pf-bg" aria-hidden="true"></div>
  <div class="pf-wrap">
    <header class="pl-head pf-rise d1">
      <span class="pf-hi">GUESTBOOK</span>
      <h1>방명록</h1>
      <p>다녀가신 흔적을 남겨 주세요. 응원, 질문, 같이 공부하고 싶은 주제 모두 반가워요.</p>
    </header>

    <section class="gb-card pf-rise d2" aria-label="방명록">
      <p class="gb-note">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>
        <span>GitHub 계정으로 로그인하면 글을 남길 수 있어요. 남긴 글은 이 블로그 저장소의 <a href="https://github.com/{{ site.github_username }}/my-blog/discussions" target="_blank" rel="noopener">GitHub Discussions</a>에 저장되고, 거기서 고치거나 지울 수 있어요.</span>
      </p>
      <div class="gb-board">
        <script src="https://giscus.app/client.js"
          data-repo="JHee0209/my-blog"
          data-repo-id="R_kgDOUGl_Iw"
          data-category="Announcements"
          data-category-id="DIC_kwDOUGl_I84DOW9F"
          data-mapping="specific"
          data-term="guestbook"
          data-strict="1"
          data-reactions-enabled="1"
          data-emit-metadata="0"
          data-input-position="top"
          data-theme="light"
          data-lang="ko"
          data-loading="lazy"
          crossorigin="anonymous"
          async></script>
        <noscript>방명록을 보려면 JavaScript를 켜 주세요.</noscript>
      </div>
    </section>
  </div>
</div>
