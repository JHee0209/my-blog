---
layout: null
permalink: /search/
sitemap: false
---
<!doctype html>
<meta charset="utf-8">
<title>Study Notes로 이동</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="{{ '/blog/' | relative_url }}">
<script>
  // 예전 검색 주소(/search/?q=...)는 Study Notes 검색으로 옮긴다
  var q = new URLSearchParams(location.search).get('q');
  location.replace({{ '/blog/' | relative_url | jsonify }} + (q ? '?q=' + encodeURIComponent(q) : ''));
</script>
<noscript><meta http-equiv="refresh" content="0; url={{ '/blog/' | relative_url }}"></noscript>
<a href="{{ '/blog/' | relative_url }}">Study Notes로 이동</a>
