(function () {
  const { site, posts, topics } = window.BLOG_DATA;
  const root = document.documentElement;
  const app = document.getElementById('app');
  const progress = document.getElementById('reading-progress');
  const { route, postUrl, archiveYear, archiveMonth } = document.body.dataset;
  const params = new URLSearchParams(location.search);
  const topic = topics.find(t => t.id === params.get('topic'));
  const article = posts.find(p => p.url === postUrl);
  const archive = route === 'archive';
  const period = [archiveYear, archiveMonth].filter(Boolean).join('-');
  const inPeriod = posts.filter(p => p.date.startsWith(period));
  const visible = inPeriod.filter(p => !topic || p.topics.includes(topic.id));
  const state = { searchOpen: false, query: '' };

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;').replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  }

  const paths = {
    fde: 'M3 20V5l6-2 6 2 6-2v15l-6 2-6-2-6 2M9 3v15m6-13v15',
    ontology: 'M12 2l4 3v4l-4 2-4-2V5zM8 8l-5 4v6l5 3 4-3v-7m0 7 4 3 5-3v-6l-5-4M3 12l5 3 4-2 4 2 5-3',
    agent: 'M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2M12 7V3H9m-1 9v3m8-3v3',
    coding: 'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
    langgraph: 'M3 3h6v6H3zM15 15h6v6h-6zM9 6h9v9M6 9v9h5',
    enterprise: 'M4 21V4h10v17M2 21h20M14 9h6v12M8 8h2m-2 4h2m-2 4h2',
    research: 'M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 6v15',
    all: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    theme: 'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 3v18M15 5v14m3-13v12'
  };
  function icon(name) {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[name] || paths.research}"/></svg>`;
  }

  function url(path, selected = topic, from = '') {
    const query = new URLSearchParams();
    if (selected) query.set('topic', selected.id);
    if (from) query.set('from', from);
    return escapeHtml(path + (query.size ? '?' + query : ''));
  }

  const archivePath = period ? '/archives/' + period.replace('-', '/') + '/' : '/archives/';
  const from = params.get('from');
  const back = /^archives(\/\d{4}(\/\d{2})?)?$/.test(from) ? '/' + from + '/' : '/';
  const postHref = p => url(p.url, topic, archive ? archivePath.slice(1, -1) : '');
  const postTopics = p => p.topics.map(id => topics.find(t => t.id === id));

  function links(p) {
    return `<span class="topic-links">${postTopics(p).map(t =>
      `<a href="${url(archive ? archivePath : '/', t)}">${escapeHtml(t.name)}</a>`).join('')}</span>`;
  }

  function sidebar() {
    const items = [null, ...topics].map(t => {
      const count = t ? inPeriod.filter(p => p.topics.includes(t.id)).length : inPeriod.length;
      if (!count && t !== topic) return '';
      return `<a class="topic-option" href="${url(archive ? archivePath : '/', t)}" ${(topic || null) === t ? 'aria-current="true"' : ''}>
        ${icon(t?.id || 'all')}${escapeHtml(t?.name || '全部文章')}<span>${count}</span></a>`;
    }).join('');
    const years = [...new Set(posts.map(p => p.date.slice(0, 4)))];
    return `<aside class="topic-panel">
      <nav aria-label="文章分组"><h2 class="utility-title">按主题浏览</h2><div class="topic-menu">${items}</div></nav>
      ${article ? toc() : archive ? `<nav class="periods" aria-label="按时间浏览">
        <a href="${url('/archives/')}">全部年份</a>
        ${years.map(y => `<a href="${url('/archives/' + y + '/')}">${y} 年</a>`).join('')}
      </nav>` : ''}
    </aside>`;
  }

  function toc() {
    const doc = new DOMParser().parseFromString(article.contentHtml, 'text/html');
    const headings = [...doc.querySelectorAll('h2[id]')];
    return headings.length ? `<section class="toc"><h2 class="utility-title">文章目录</h2><ol class="toc-list">
      ${headings.map(h => `<li><a href="#${escapeHtml(h.id)}">${escapeHtml(h.textContent)}</a></li>`).join('')}
    </ol></section>` : '';
  }

  function card(p) {
    return `<article class="post-card">
      <div class="meta-line"><time class="post-date" datetime="${p.datetime}">${p.date}</time>${links(p)}</div>
      <h2><a href="${postHref(p)}">${escapeHtml(p.title)}</a></h2>
      <p>${escapeHtml(p.summary)}</p>
      <div class="post-card-foot"><span>${p.minutes} 分钟阅读</span>
        <a href="${postHref(p)}" aria-label="阅读${escapeHtml(p.title)}">阅读全文 ${icon('arrow')}</a></div>
    </article>`;
  }

  function timeline() {
    const months = [...new Set(visible.map(p => p.date.slice(0, 7)))];
    return `<div class="archive-list">${months.map(m => `
      <section class="month-group">
        <h2><a href="${url('/archives/' + m.replace('-', '/') + '/')}">${m.replace('-', ' 年 ')} 月</a></h2>
        ${visible.filter(p => p.date.startsWith(m)).map(p => `
          <article class="archive-item">
            <time datetime="${p.datetime}">${p.date.slice(5)}</time>
            <div><a href="${postHref(p)}">${escapeHtml(p.title)}</a>${links(p)}</div>
          </article>`).join('')}
      </section>`).join('')}</div>`;
  }

  function listing() {
    const title = archive ? (period ? period.replace('-', ' 年 ') + (archiveMonth ? ' 月归档' : ' 年归档') : '文章归档') : '最新文章';
    return `<section><header class="section-head"><div>
      <h1>${topic ? escapeHtml(topic.name) : title}<span class="total">${visible.length} 篇</span></h1>
      ${topic ? `<p>${archive ? title + ' · ' : ''}${escapeHtml(topic.description)}</p>` : ''}
    </div></header>
    ${!visible.length ? `<p class="empty-state">这段时间没有相关文章。<a href="${url('/archives/')}">查看全部年份</a></p>`
      : archive ? timeline() : `<div class="post-list">${visible.map(card).join('')}</div>`}
    </section>`;
  }

  function reading() {
    const p = article;
    return `<article class="article">
      <header class="article-header">
        <div class="meta-line"><time class="post-date" datetime="${p.datetime}">${p.date}</time>${links(p)}</div>
        <h1>${escapeHtml(p.title)}</h1>
        <p class="site-desc">${escapeHtml(p.summary)}</p>
        <div class="meta-line byline">${p.minutes} 分钟阅读 · 更新于 ${p.updated}
          <button class="plain-action" type="button" data-action="copy-link">复制链接</button>
        </div>
      </header>
      <div class="article-body">${p.contentHtml}</div>
      <footer class="article-footer">
        <ul class="pill-list">${p.tags.map(tag => `<li class="pill">${escapeHtml(tag)}</li>`).join('')}</ul>
        <a class="plain-action" href="${url(back)}">← 返回${back !== '/' ? '归档' : escapeHtml(topic?.name || '首页')}</a>
      </footer>
    </article>`;
  }

  function renderSearchResults(query) {
    const words = query.trim().toLowerCase().split(/\s+/);
    const matches = visible.filter(p => {
      const text = [p.title, p.summary, p.date, p.updated, ...p.tags, ...postTopics(p).map(t => t.name)].join(' ').toLowerCase();
      return words.every(word => text.includes(word));
    });
    if (!matches.length) return '<p class="site-desc">没有找到匹配的文章。</p>';
    return matches.map(p => `<article class="search-result">
      <h3><a href="${postHref(p)}">${escapeHtml(p.title)}</a></h3>
      <p>${escapeHtml(p.summary)}</p><div class="meta-line">${p.date}${links(p)}</div>
    </article>`).join('');
  }

  function shell() {
    return `
      <header class="masthead">
        <a class="identity" href="/"><img class="avatar" src="/images/image.jpg" alt="">${escapeHtml(site.name)}</a>
        <nav class="site-nav" aria-label="主导航">
          <a href="${url('/')}" ${route === 'home' ? 'aria-current="page"' : ''}>首页</a>
          <a href="${url('/archives/')}" ${archive ? 'aria-current="page"' : ''}>归档</a>
          <button type="button" data-action="open-search" aria-label="搜索">${icon('search')}<span>搜索</span></button>
          <button type="button" data-action="toggle-theme" aria-label="切换浅色">${icon('theme')}</button>
        </nav>
      </header>
      <div class="site-layout">
        ${sidebar()}
        <main class="content-panel" id="main-content">
          ${article ? reading() : listing()}
          <footer class="site-footer">© 2026 ${escapeHtml(site.author)} · <a href="https://github.com/yinghanpeng/yinghanpeng.github.io">GitHub</a></footer>
        </main>
      </div>
      <section class="search-panel" id="search-panel" aria-hidden="true">
        <div class="search-dialog" role="dialog" aria-modal="true" aria-label="搜索文章">
          <div class="search-head">
            <input class="search-box" aria-label="搜索文章" id="search-box" type="search" placeholder="在${escapeHtml([period, topic?.name].filter(Boolean).join(' · ') || '全部文章')}中搜索" autocomplete="off">
            <button class="button" type="button" data-action="close-search">关闭</button>
          </div>
          <div class="search-results" id="search-results" aria-live="polite">${renderSearchResults('')}</div>
        </div>
      </section>
      <button class="back-top" type="button" data-action="back-top" aria-label="回到顶部">↑</button>
    `;
  }

  function applyTheme(theme) {
    const mode = theme === 'light' ? 'light' : 'dark';
    root.classList.toggle('theme-light', mode === 'light');
    root.classList.toggle('theme-dark', mode === 'dark');
    const themeButton = document.querySelector('[data-action="toggle-theme"]');
    if (themeButton) {
      themeButton.title = mode === 'dark' ? '切换浅色' : '切换深色';
      themeButton.setAttribute('aria-label', themeButton.title);
    }
    try {
      localStorage.setItem('blog-theme', mode);
    } catch {
      // Keep rendering even when storage is disabled.
    }
  }

  function openSearch() {
    state.searchOpen = true;
    state.trigger = document.activeElement;
    const panel = document.getElementById('search-panel');
    const input = document.getElementById('search-box');
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    window.setTimeout(() => input.focus(), 30);
  }

  function closeSearch() {
    state.searchOpen = false;
    const panel = document.getElementById('search-panel');
    state.trigger?.focus();
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
  }

  function copyCurrentLink(button) {
    const url = window.location.href;
    const done = (message = '已复制') => {
      const original = '复制链接';
      button.textContent = message;
      window.setTimeout(() => {
        button.textContent = original;
      }, 1200);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => done()).catch(() => done('请复制地址栏链接'));
    } else {
      done('请复制地址栏链接');
    }
  }

  function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = max > 0 ? `${Math.min(100, (window.scrollY / max) * 100)}%` : '0';
  }

  function bindEvents() {
    document.addEventListener('click', (event) => {
      const actionElement = event.target.closest('[data-action]');
      if (!actionElement) return;

      const action = actionElement.dataset.action;
      if (action === 'open-search') {
        event.preventDefault();
        openSearch();
      }
      if (action === 'close-search') {
        closeSearch();
      }
      if (action === 'toggle-theme') {
        const next = root.classList.contains('theme-dark') ? 'light' : 'dark';
        applyTheme(next);
      }
      if (action === 'copy-link') {
        copyCurrentLink(actionElement);
      }
      if (action === 'back-top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.searchOpen) {
        closeSearch();
      }
      if (event.key === '/' && !state.searchOpen && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        event.preventDefault();
        openSearch();
      }
    });

    document.addEventListener('input', (event) => {
      if (event.target.id !== 'search-box') return;
      state.query = event.target.value;
      document.getElementById('search-results').innerHTML = renderSearchResults(state.query);
    });

    document.getElementById('search-panel').addEventListener('click', (event) => {
      if (event.target.id === 'search-panel') {
        closeSearch();
      }
    });

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
  }

  function boot() {
    let preferredTheme = 'dark';
    try {
      preferredTheme = localStorage.getItem('blog-theme') || 'dark';
    } catch {
      preferredTheme = 'dark';
    }
    applyTheme(preferredTheme);
    if (topic && !article) document.title = topic.name + ' | ' + document.title;
    app.innerHTML = shell();
    applyTheme(preferredTheme);
    bindEvents();
    updateProgress();
  }

  boot();
})();
