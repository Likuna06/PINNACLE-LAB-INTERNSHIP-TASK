/* ═══════════════════════════════════════════════════════════════
   NEWSHIVE — Complete Application JavaScript
   Pages: Home, Article, Category, Search, Login, Register,
   Profile, Bookmarks, About, Contact, Privacy, Terms
   ═══════════════════════════════════════════════════════════════ */
const App = {
  currentPage: 'home', currentCategory: 'top',
  currentArticle: null, articles: [], relatedArticles: [],
  user: JSON.parse(localStorage.getItem('nh_user') || 'null'),
  bookmarks: JSON.parse(localStorage.getItem('nh_bookmarks') || '[]'),
};

async function callClaude(prompt, system, max_tokens) {

  let category = "general";

  const p = (prompt || "").toLowerCase();

  if (p.includes("sports")) category = "sports";
  else if (p.includes("science")) category = "science";
  else if (p.includes("technology")) category = "technology";
  else if (p.includes("business")) category = "business";
  else if (p.includes("health")) category = "health";
  else if (p.includes("entertainment")) category = "entertainment";

  const url =
    "https://gnews.io/api/v4/top-headlines?country=in&lang=en&max=10&category=" +
    category +
    "&apikey=032f725822ca1a8cb037bc1b18aee186";

  const res = await fetch(url);
  const data = await res.json();

  const articles = (data.articles || []).map(function(item, index) {
    return {
      id: index + 1,
      category: category.toUpperCase(),
      title: item.title,
      summary: item.description || "No summary available.",
      body: item.content || item.description || "Full content unavailable.",
      source: item.source?.name || "GNews",
      author: item.source?.name || "GNews",
      time: "Latest",
      readTime: "3 min read",
      isBreaking: false,
      tags: [category, "news"],
      image: item.image || ""
    };
  });

  return JSON.stringify(articles);
}
function parseJSON(raw) {
   return JSON.parse(raw);
}

/* ── ROUTER ── */
function navigate(page, params) {
  params = params || {};
  App.currentPage = page;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  history.pushState({ page, params }, '', '#' + page);
  renderPage(page, params);
}
window.addEventListener('popstate', function(e) {
  if (e.state) renderPage(e.state.page, e.state.params || {});
  else renderPage('home', {});
});
function renderPage(page, params) {
  params = params || {};
  renderHeader();
  switch(page) {
    case 'home':       renderHome(); break;
    case 'article':    renderArticlePage(params.article); break;
    case 'category':   renderCategoryPage(params.cat); break;
    case 'search':     renderSearchPage(params.query || ''); break;
    case 'login':      renderAuthPage('login'); break;
    case 'register':   renderAuthPage('register'); break;
    case 'profile':    renderProfilePage(); break;
    case 'bookmarks':  renderBookmarksPage(); break;
    case 'about':      renderAboutPage(); break;
    case 'contact':    renderContactPage(); break;
    case 'privacy':    renderLegalPage('privacy'); break;
    case 'terms':      renderLegalPage('terms'); break;
    default:           renderHome();
  }
}

/* ── HEADER ── */
function renderHeader() {
  var ph = document.getElementById('header-placeholder');
  if (!ph) return;
  ph.innerHTML =
    '<div class="topbar"><div class="topbar-inner">' +
    '<span id="topbar-time"></span>' +
    '<div class="ticker-wrap"><div class="ticker">' +
    '<span>AI investment hits record $500B globally in 2025 </span>' +
    '<span>World leaders meet at climate summit in Geneva </span>' +
    '<span>Markets steady as Fed holds rates unchanged </span>' +
    '<span>SpaceX announces next Mars mission timeline </span>' +
    '<span>India GDP outpaces global average at 6.8% growth </span>' +
    '<span>WHO issues new health advisory for Southeast Asia </span>' +
    '<span>AI investment hits record $500B globally in 2025 </span>' +
    '<span>World leaders meet at climate summit in Geneva </span>' +
    '<span>Markets steady as Fed holds rates unchanged </span>' +
    '<span>SpaceX announces next Mars mission timeline </span>' +
    '<span>India GDP outpaces global average at 6.8% growth </span>' +
    '<span>WHO issues new health advisory for Southeast Asia </span>' +
    '</div></div>' +
    '<div class="topbar-links">' +
    (App.user
      ? '<a onclick="navigate(\'profile\')">👤 ' + App.user.name + '</a>'
      : '<a onclick="navigate(\'login\')">Sign In</a><a onclick="navigate(\'register\')">Subscribe</a>') +
    '</div></div></div>' +

    '<div class="masthead"><div class="masthead-inner">' +
    '<div onclick="navigate(\'home\')" style="cursor:pointer">' +
    '<div class="logo">News<span>Hive</span></div>' +
    '<div class="logo-tagline">Global News Aggregator</div></div>' +
    '<div class="masthead-center"><div class="masthead-date" id="mastdate"></div><div class="masthead-edition" id="mastedition"></div></div>' +
    '<div class="masthead-right">' +
    '<form class="search-form" onsubmit="doSearch(event)">' +
    '<input type="text" id="search-input" placeholder="Search stories…">' +
    '<button type="submit">Search</button></form>' +
    '<div class="masthead-actions">' +
    (App.user
      ? '<button class="btn-sm btn-outline" onclick="navigate(\'bookmarks\')">☆ Saved (' + App.bookmarks.length + ')</button><button class="btn-sm btn-outline" onclick="navigate(\'profile\')">Profile</button><button class="btn-sm btn-filled" onclick="logout()">Sign Out</button>'
      : '<button class="btn-sm btn-outline" onclick="navigate(\'login\')">Sign In</button><button class="btn-sm btn-filled" onclick="navigate(\'register\')">Subscribe Free</button>') +
    '</div></div></div></div>' +

    '<nav class="main-nav"><div class="nav-inner">' +
    navItem('Home', 'top', "navigate('home')") +
    navItem('World', 'world', "goCategory('world')") +
    navItem('Politics', 'politics', "goCategory('politics')") +
    navItem('Technology', 'technology', "goCategory('technology')") +
    navItem('Business', 'business', "goCategory('business')") +
    navItem('Science', 'science', "goCategory('science')") +
    navItem('Health', 'health', "goCategory('health')") +
    navItem('Sports', 'sports', "goCategory('sports')") +
    navItem('Entertainment', 'entertainment', "goCategory('entertainment')") +
    '<a class="nav-item" onclick="navigate(\'about\')">About</a>' +
    '<a class="nav-item" onclick="navigate(\'contact\')">Contact</a>' +
    '</div></nav>' +

    '<div class="breaking-bar"><div class="breaking-inner">' +
    '<span class="breaking-badge">Breaking</span>' +
    '<span id="breaking-text">UN Security Council convenes emergency session on escalating global tensions</span>' +
    '</div></div>';
  startClock(); startBreaking();
}
function navItem(label, cat, action) {
  return '<a class="nav-item ' + (App.currentCategory === cat ? 'active' : '') + '" onclick="' + action + '">' + label + '</a>';
}

/* ── CLOCK ── */
function startClock() {
  clearInterval(window._clk);
  function tick() {
    var n = new Date();
    var t = document.getElementById('topbar-time');
    var d = document.getElementById('mastdate');
    var e = document.getElementById('mastedition');
    if (t) t.textContent = n.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST';
    if (d) d.textContent = n.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (e) e.textContent = 'Edition No. ' + String(Math.floor(n.getTime() / 86400000) % 9999).padStart(4,'0');
  }
  tick(); window._clk = setInterval(tick, 1000);
}

/* ── BREAKING ── */
var BREAKING = [
  'UN Security Council convenes emergency session on escalating global tensions',
  'Global AI summit reaches landmark accord on safety standards and governance',
  'IMF raises global growth forecast to 3.2% as inflation eases worldwide',
  'Scientists achieve 1,000-qubit quantum computing milestone — a historic breakthrough',
  'G20 finance ministers agree historic framework for taxing multinational corporations',
  'India launches largest renewable energy initiative — 500GW target by 2030',
];
var bIdx = 0;
function startBreaking() {
  clearInterval(window._brk);
  window._brk = setInterval(function() {
    bIdx = (bIdx + 1) % BREAKING.length;
    var el = document.getElementById('breaking-text');
    if (!el) return;
    el.style.opacity = 0;
    setTimeout(function() { el.textContent = BREAKING[bIdx]; el.style.transition = 'opacity .5s'; el.style.opacity = 1; }, 400);
  }, 7000);
}

/* ── SIDEBAR ── */
function sidebarHTML() {
  return '<aside class="sidebar">' +
    '<div class="ai-box">' +
    '<div class="ai-label"><span class="ai-dot"></span> AI News Assistant</div>' +
    '<div class="ai-input-row">' +
    '<input class="ai-input" id="ai-q" placeholder="Ask about today\'s news…" onkeydown="if(event.key===\'Enter\')askAI()">' +
    '<button class="ai-btn" onclick="askAI()">Ask</button></div>' +
    '<div class="ai-response" id="ai-resp"></div></div>' +

    '<div class="sidebar-box"><div class="sidebar-head">🔥 Trending Now</div>' +
    '<div id="trending-list"><div class="loading-wrap"><div class="spinner"></div></div></div></div>' +

    '<div class="sidebar-box"><div class="sidebar-head">Topics</div>' +
    '<div class="tags-wrap" id="tags-cloud"><div class="loading-wrap" style="padding:8px"><div class="spinner"></div></div></div></div>' +

    '<div class="sidebar-box"><div class="sidebar-head">🌤 Weather · Chennai</div>' +
    '<div class="weather-body">' +
    '<div class="w-city">Chennai, Tamil Nadu, IN</div>' +
    '<div class="w-temp">34°C</div>' +
    '<div class="w-cond">Partly Cloudy · Humid</div>' +
    '<div class="w-detail"><span>💧 78%</span><span>💨 18 km/h</span><span>☀️ UV High</span></div>' +
    '</div></div>' +

    '<div class="sidebar-box"><div class="sidebar-head red">📬 Daily Digest</div>' +
    '<div class="newsletter-body">' +
    '<p>Top stories delivered to your inbox every morning.</p>' +
    '<input type="email" id="nl-email" placeholder="your@email.com">' +
    '<button class="btn-full" onclick="subscribe()">Subscribe Free →</button>' +
    '<div class="sub-success" id="sub-ok">✓ Subscribed! Check your inbox.</div>' +
    '</div></div>' +
    '</aside>';
}

/* ── HOME ── */
function renderHome() {
  App.currentCategory = 'top';
  document.getElementById('main-content').innerHTML =
    '<div class="page-wrapper"><div class="home-grid">' +
    '<div class="articles-area" id="articles-col"><div class="loading-wrap"><div class="spinner"></div> Fetching top stories…</div></div>' +
    sidebarHTML() +
    '</div></div>';
  fetchArticles('top', '');
}

/* ── FETCH ARTICLES ── */
async function fetchArticles(category, searchTerm) {
  var col = document.getElementById('articles-col');
  if (!col) return;
  var label = searchTerm ? 'about "' + searchTerm + '"' : 'for the "' + category + '" news section';
  col.innerHTML = '<div class="loading-wrap"><div class="spinner"></div> Loading stories…</div>';
  try {
    var raw = await callClaude(
      'Generate 8 realistic, timely, diverse news articles ' + label + ' as of April 2025. Include global perspectives.\n' +
      'Return ONLY a JSON array:\n' +
      '[{"id":1,"category":"Technology","title":"Headline","summary":"2-3 sentences.","body":"Para 1.\\n\\nPara 2.\\n\\nPara 3.\\n\\nPara 4.\\n\\nPara 5.","source":"Reuters","author":"Jane Smith","time":"2 hours ago","readTime":"4 min read","isBreaking":false,"tags":["tag1","tag2","tag3"]}]',
      '', 2500
    );
    App.articles = parseJSON(raw);
    renderFeed(App.articles);
    fillSidebar(App.articles);
  } catch(err) {
    col.innerHTML =
      '<div style="text-align:center;padding:40px">' +
      '<p style="color:var(--text3);font-size:15px;margin-bottom:16px">Could not load articles. Check your connection.</p>' +
      '<button class="btn-load" onclick="fetchArticles(\'' + category + '\',\'' + searchTerm + '\')">Try Again</button>' +
      '</div>';
  }
}

function renderFeed(arts) {
  var col = document.getElementById('articles-col');
  if (!col || !arts.length) return;
  var hero = arts[0], grid = arts.slice(1,5), list = arts.slice(5);
  var html =
    '<div class="section-heading"><h2>Top Stories</h2><div class="section-line"></div></div>' +
    '<div class="hero-article" onclick="openArticle(0)">' +
    '<div class="hero-image" style="background-image:url(' + hero.image + ');background-size:cover;background-position:center"><div class="hero-image-label">' + hero.category + '</div></div>' +
    '<div class="hero-body">' +
    (hero.isBreaking ? '<span class="badge">Breaking</span>' : '') +
    '<div class="hero-category">' + hero.category + '</div>' +
    '<h2 class="hero-title">' + hero.title + '</h2>' +
    '<p class="hero-summary">' + hero.summary + '</p>' +
    '<div class="hero-meta"><span class="meta-source">' + hero.source + '</span><span>·</span><span>' + hero.author + '</span><span>·</span><span>' + hero.time + '</span><span>·</span><span>' + hero.readTime + '</span></div>' +
    '</div></div>' +
    '<div class="section-heading"><h2>Latest</h2><div class="section-line"></div></div>' +
    '<div class="news-grid">';
  grid.forEach(function(a,i) {
    html += '<div class="news-card" onclick="openArticle(' + (i+1) + ')">' +
'<div style="height:180px;background:url(' + a.image + ') center/cover no-repeat;border-radius:10px;margin-bottom:12px;"></div>' +
      (a.isBreaking ? '<span class="badge">Breaking</span>' : '') +
      '<div class="cat">' + a.category + '</div>' +
      '<div class="title">' + a.title + '</div>' +
      '<div class="summary">' + a.summary + '</div>' +
      '<div class="meta"><span class="src">' + a.source + '</span><span>' + a.time + '</span></div>' +
      '</div>';
  });
  html += '</div>';
  if (list.length) {
    html += '<div class="section-heading"><h2>More Stories</h2><div class="section-line"></div></div>';
    list.forEach(function(a,i) {
      html += '<div class="article-list-item" onclick="openArticle(' + (i+5) + ')">' +
        '<div class="list-num">0' + (i+1) + '</div>' +
        '<div class="list-content">' +
        '<div class="cat">' + a.category + '</div>' +
        '<div class="title">' + a.title + '</div>' +
        '<div class="meta">' + a.source + ' · ' + a.author + ' · ' + a.time + ' · ' + a.readTime + '</div>' +
        '</div></div>';
    });
  }
  html += '<div class="load-more-wrap"><button class="btn-load" onclick="loadMore()">Load More Stories →</button></div>';
  col.innerHTML = html;
}

function fillSidebar(arts) {
  var tEl = document.getElementById('trending-list');
  var cEl = document.getElementById('tags-cloud');
  if (tEl) {
    tEl.innerHTML = arts.slice(0,5).map(function(a,i) {
      return '<div class="trend-item" onclick="openArticle(' + i + ')">' +
        '<div class="trend-n">0' + (i+1) + '</div>' +
        '<div><div class="trend-title">' + a.title.substring(0,60) + (a.title.length>60?'…':'') + '</div>' +
        '<div class="trend-src">' + a.source + '</div>' +
        '<div class="trend-count">' + (Math.floor(Math.random()*9000)+1000).toLocaleString() + ' readers</div>' +
        '</div></div>';
    }).join('');
  }
  if (cEl) {
    var tags = [];
    arts.forEach(function(a) { (a.tags||[]).forEach(function(t) { if (tags.indexOf(t)<0) tags.push(t); }); });
    cEl.innerHTML = tags.slice(0,20).map(function(t) {
      return '<span class="tag" onclick="doTagSearch(\'' + t.replace(/'/g,"\\'") + '\')">' + t + '</span>';
    }).join('');
  }
}

/* ── OPEN ARTICLE ── */
function openArticle(idx) {
  var a = App.articles[idx];
  if (!a) return;
  App.currentArticle = a;
  navigate('article', { article: a });
}

/* ── ARTICLE PAGE ── */
function renderArticlePage(article) {
  if (!article) { navigate('home'); return; }
  var a = article;
  var saved = App.bookmarks.some(function(b) { return b.title === a.title; });
  document.getElementById('main-content').innerHTML =
    '<div class="page-wrapper"><div class="article-page">' +
    '<main class="article-main">' +
    '<div class="article-hero-img"><div class="art-text">' + a.category + '</div></div>' +
    '<div class="article-content">' +
    '<div class="article-cat">' + a.category + '</div>' +
    '<h1 class="article-title">' + a.title + '</h1>' +
    '<p class="article-subtitle">' + a.summary + '</p>' +
    '<div class="article-meta">' +
    '<span class="author">' + (a.author||'Staff Reporter') + '</span><span>·</span>' +
    '<span class="source">' + a.source + '</span><span>·</span>' +
    '<span>' + a.time + '</span><span>·</span><span>' + (a.readTime||'3 min read') + '</span>' +
    '<div class="article-share">' +
    '<button class="share-btn share-twitter" onclick="shareArt(\'twitter\')">Twitter</button>' +
    '<button class="share-btn share-fb" onclick="shareArt(\'facebook\')">Facebook</button>' +
    '<button class="share-btn share-copy" onclick="copyLink()">Copy Link</button>' +
    '<button class="share-btn" style="border-color:var(--gold);color:var(--gold)" id="bm-btn" onclick="toggleBookmark()">' + (saved?'★ Saved':'☆ Save') + '</button>' +
    '</div></div>' +
    '<div class="article-body">' + bodyHTML(a.body||a.summary) + '</div>' +
    ((a.tags||[]).length ? '<div class="article-tags">' + (a.tags).map(function(t) { return '<span class="article-tag" onclick="doTagSearch(\'' + t + '\')">' + t + '</span>'; }).join('') + '</div>' : '') +
    '<div class="ai-summary-box">' +
    '<div class="ai-summary-head"><span class="ai-dot"></span> AI Analysis</div>' +
    '<div class="ai-summary-content" id="ai-art-summary"><div class="loading-wrap" style="padding:0"><div class="spinner"></div> Generating…</div></div>' +
    '</div></div></main>' +
    sidebarHTML() +
    '</div>' +
    '<div style="margin-top:36px">' +
    '<div class="section-heading"><h2>Related Stories</h2><div class="section-line"></div></div>' +
    '<div class="related-grid" id="related-grid"><div class="loading-wrap"><div class="spinner"></div> Loading…</div></div>' +
    '</div></div>';

  fillSidebar(App.articles);
  genAISummary(a);
  genRelated(a);
}

function bodyHTML(body) {
  if (!body) return '<p>Full content loading…</p>';
  var paras = body.split(/\n\n+/).filter(function(p) { return p.trim(); });
  return paras.map(function(p, i) {
    if (i===1 && p.length>60) return '<blockquote>"' + p.trim() + '"</blockquote>';
    if (i===3 && p.length>60) return '<div class="pullquote">"' + p.trim().substring(0,120) + '…"</div>';
    return '<p>' + p.trim() + '</p>';
  }).join('');
}

async function genAISummary(a) {
  var el = document.getElementById('ai-art-summary');
  try {
    var txt = await callClaude(
      'Analyze this news:\nTitle: ' + a.title + '\nSummary: ' + a.summary + '\n\nProvide:\n• Key Fact 1\n• Key Fact 2\n• Key Fact 3\nKey Impact: one sentence\nSentiment: Positive / Neutral / Negative',
      'Be concise. Plain text only.', 350
    );
    if (el) el.innerHTML = txt.replace(/\n/g,'<br>');
  } catch(e) { if (el) el.textContent = 'AI analysis unavailable.'; }
}

async function genRelated(a) {
  var grid = document.getElementById('related-grid');
  try {
    var raw = await callClaude(
      'Generate 3 related news articles similar to: "' + a.title + '" (' + a.category + '). Return ONLY JSON array:\n[{"category":"...","title":"...","summary":"...","source":"...","time":"...","readTime":"...","body":"3 paragraphs"}]',
      '', 1000
    );
    App.relatedArticles = parseJSON(raw);
    if (grid) grid.innerHTML = App.relatedArticles.map(function(r,i) {
      return '<div class="related-card" onclick="openRelated(' + i + ')">' +
        '<div class="cat">' + r.category + '</div>' +
        '<div class="title">' + r.title + '</div>' +
        '<div class="meta">' + r.source + ' · ' + r.time + '</div></div>';
    }).join('');
  } catch(e) {
    if (grid) grid.innerHTML = '<p style="color:var(--text3);padding:16px;font-size:13px">Related stories unavailable.</p>';
  }
}

function openRelated(idx) {
  var r = App.relatedArticles[idx];
  if (!r) return;
  App.currentArticle = r;
  App.articles.push(r);
  navigate('article', { article: r });
}

/* ── CATEGORY PAGE ── */
async function renderCategoryPage(cat) {
  App.currentCategory = cat;
  var names = { world:'World News', politics:'Politics & Government', technology:'Technology', business:'Business & Finance', science:'Science & Environment', health:'Health & Medicine', sports:'Sports', entertainment:'Entertainment & Culture' };
  var name = names[cat] || cat;
  document.getElementById('main-content').innerHTML =
    '<div class="category-banner"><div class="page-wrapper" style="padding-top:0;padding-bottom:0">' +
    '<h1>' + name + '</h1><p>Live coverage from global sources</p>' +
    '<div id="cat-count">Loading articles…</div></div></div>' +
    '<div class="page-wrapper">' +
    '<div class="section-heading"><h2>Latest in ' + name + '</h2><div class="section-line"></div>' +
    '<span class="section-link" onclick="navigate(\'home\')">← All News</span></div>' +
    '<div class="category-grid" id="cat-grid">' +
    [1,2,3,4,5,6].map(function(){ return '<div class="cat-card"><div class="skeleton" style="height:14px;width:60%;margin-bottom:10px"></div><div class="skeleton" style="height:20px;margin-bottom:8px"></div><div class="skeleton" style="height:60px;margin-bottom:10px"></div><div class="skeleton" style="height:12px;width:40%"></div></div>'; }).join('') +
    '</div>' +
    '<div class="load-more-wrap"><button class="btn-load" id="cat-more-btn" style="display:none" onclick="loadMoreCat(\'' + cat + '\')">Load More →</button></div>' +
    '</div>';

  try {
    var raw = await callClaude(
      'Generate 9 diverse, realistic ' + name + ' news articles from April 2025. Return ONLY JSON array:\n' +
      '[{"id":1,"category":"' + name + '","title":"...","summary":"2-3 sentences","body":"4 paragraphs with double newlines","source":"...","author":"...","time":"...","readTime":"...","isBreaking":false,"tags":["a","b","c"]}]',
      '', 3000
    );
    App.articles = parseJSON(raw);
    var cnt = document.getElementById('cat-count');
    var grid = document.getElementById('cat-grid');
    var btn = document.getElementById('cat-more-btn');
    if (cnt) cnt.textContent = App.articles.length + ' articles';
    if (grid) grid.innerHTML = App.articles.map(function(a,i) {
      return '<div class="cat-card" onclick="openArticle(' + i + ')">' +
        (a.isBreaking ? '<span class="badge">Breaking</span>' : '') +
        '<div class="cat-label">' + a.category + '</div>' +
        '<div class="cat-title">' + a.title + '</div>' +
        '<div class="cat-summary">' + a.summary + '</div>' +
        '<div class="cat-meta"><span>' + a.source + '</span><span>' + a.time + '</span></div></div>';
    }).join('');
    if (btn) btn.style.display = 'inline-block';
  } catch(e) {
    var g = document.getElementById('cat-grid');
    if (g) g.innerHTML = '<div style="padding:32px;text-align:center;color:var(--text3)"><p>Could not load.</p><button class="btn-load" style="margin-top:12px" onclick="renderCategoryPage(\'' + cat + '\')">Try Again</button></div>';
  }
}

async function loadMoreCat(cat) {
  var btn = document.getElementById('cat-more-btn');
  var grid = document.getElementById('cat-grid');
  if (btn) btn.textContent = 'Loading…';
  try {
    var raw = await callClaude('Generate 6 more ' + cat + ' news articles. Different topics. Return ONLY JSON array same format.', '', 1500);
    var more = parseJSON(raw);
    var start = App.articles.length;
    App.articles = App.articles.concat(more);
    more.forEach(function(a,i) {
      var el = document.createElement('div');
      el.className = 'cat-card';
      el.onclick = (function(idx){ return function(){ openArticle(idx); }; })(start+i);
      el.innerHTML = '<div class="cat-label">' + a.category + '</div><div class="cat-title">' + a.title + '</div><div class="cat-summary">' + a.summary + '</div><div class="cat-meta"><span>' + a.source + '</span><span>' + a.time + '</span></div>';
      grid.appendChild(el);
    });
  } catch(e) { showToast('Could not load more', 'error'); }
  if (btn) btn.textContent = 'Load More →';
}

/* ── SEARCH PAGE ── */
async function renderSearchPage(query) {
  if (!query) { navigate('home'); return; }
  document.getElementById('main-content').innerHTML =
    '<div class="search-header"><div class="page-wrapper" style="padding-top:0;padding-bottom:0">' +
    '<h2>Search Results</h2>' +
    '<p id="search-status">Searching for "<strong>' + query + '</strong>"…</p>' +
    '<form class="search-big" onsubmit="doSearch(event)">' +
    '<input type="text" id="search-big-input" value="' + query + '" placeholder="Search all news…">' +
    '<button type="submit">Search</button></form>' +
    '</div></div>' +
    '<div class="page-wrapper"><div class="search-results" id="search-results">' +
    '<div class="loading-wrap"><div class="spinner"></div> Searching global sources…</div>' +
    '</div></div>';

  try {
    var raw = await callClaude(
      'Search news about: "' + query + '". Generate 8 highly relevant articles from April 2025. Return ONLY JSON array:\n' +
      '[{"id":1,"category":"...","title":"...","summary":"2-3 sentences","body":"4 paragraphs","source":"...","author":"...","time":"...","readTime":"...","tags":["a","b"]}]',
      '', 2500
    );
    App.articles = parseJSON(raw);
    var st = document.getElementById('search-status');
    var res = document.getElementById('search-results');
    if (st) st.innerHTML = 'Found <strong>' + App.articles.length + ' results</strong> for "<strong>' + query + '</strong>"';
    if (res) res.innerHTML = App.articles.map(function(a,i) {
      return '<div class="search-result-item" onclick="openArticle(' + i + ')">' +
        '<div class="result-num">0' + (i+1) + '</div>' +
        '<div class="result-content">' +
        '<div class="cat">' + a.category + '</div>' +
        '<div class="title">' + a.title + '</div>' +
        '<div class="summary">' + a.summary + '</div>' +
        '<div class="meta">' + a.source + ' · ' + a.author + ' · ' + a.time + ' · ' + a.readTime + '</div>' +
        '</div></div>';
    }).join('');
  } catch(e) {
    var r = document.getElementById('search-results');
    if (r) r.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text3)">Search failed. Please try again.</div>';
  }
}

/* ── AUTH PAGES ── */
function renderAuthPage(mode) {
  var isLogin = mode === 'login';
  document.getElementById('main-content').innerHTML =
    '<div class="auth-page"><div class="auth-card">' +
    '<div class="auth-logo">News<span>Hive</span></div>' +
    '<div class="auth-subtitle">' + (isLogin ? 'Welcome back! Sign in to continue.' : 'Create your free account today.') + '</div>' +
    (isLogin ? loginFormHTML() : registerFormHTML()) +
    '<div class="auth-switch">' +
    (isLogin
      ? 'Don\'t have an account? <a onclick="navigate(\'register\')">Sign up free →</a>'
      : 'Already have an account? <a onclick="navigate(\'login\')">Sign in →</a>') +
    '</div></div></div>';
}
function loginFormHTML() {
  return '<div class="form-group"><label>Email Address</label><input type="email" id="l-email" placeholder="you@example.com"></div>' +
    '<div class="form-group"><label>Password</label><input type="password" id="l-pw" placeholder="••••••••"></div>' +
    '<div style="text-align:right;margin-top:-8px;margin-bottom:14px"><a style="font-size:12px;color:var(--red);cursor:pointer" onclick="showToast(\'Password reset email sent!\',\'success\')">Forgot password?</a></div>' +
    '<div class="form-error" id="l-err">Please enter valid email and password.</div>' +
    '<button class="btn-auth" onclick="doLogin()">Sign In →</button>' +
    '<div class="divider"><span>or continue as</span></div>' +
    '<button class="btn-auth" style="background:var(--red)" onclick="guestLogin()">Continue as Guest</button>' +
    '<div class="form-success" id="l-ok">✓ Signed in! Redirecting…</div>';
}
function registerFormHTML() {
  return '<div class="form-group"><label>Full Name</label><input type="text" id="r-name" placeholder="Your full name"></div>' +
    '<div class="form-group"><label>Email Address</label><input type="email" id="r-email" placeholder="you@example.com"></div>' +
    '<div class="form-group"><label>Password</label><input type="password" id="r-pw" placeholder="Minimum 6 characters"></div>' +
    '<div class="form-group"><label>Preferred Topic</label>' +
    '<select id="r-topic" style="width:100%;padding:10px 14px;border:1.5px solid var(--border);font-size:14px;border-radius:var(--radius);background:var(--bg);color:var(--text)">' +
    '<option>Technology</option><option>World News</option><option>Business</option><option>Sports</option><option>Science</option><option>Health</option><option>Politics</option></select></div>' +
    '<div class="form-group" style="display:flex;gap:10px;align-items:flex-start;justify-content:flex-start;width:100%;">' +
    '<input type="checkbox" id="r-agree" style="margin-top:3px;flex-shrink:0;width:16px;height:16px;">' +
    '<label for="r-agree" style="font-size:13px;color:var(--text2);font-weight:400;text-transform:none;letter-spacing:0;line-height:1.6;flex:1;">' +
    'I agree to the <a onclick="navigate(\'terms\')" style="color:var(--red);cursor:pointer">Terms</a> and <a onclick="navigate(\'privacy\')" style="color:var(--red);cursor:pointer">Privacy Policy</a></label></div>' +
    '<div class="form-error" id="r-err">Please fill all fields and accept the terms.</div>' +
    '<button class="btn-auth" onclick="doRegister()">Create Account →</button>' +
    '<div class="form-success" id="r-ok">✓ Account created! Welcome to NewsHive!</div>';
}

function doLogin() {
  var email = document.getElementById('l-email') && document.getElementById('l-email').value.trim();
  var pw = document.getElementById('l-pw') && document.getElementById('l-pw').value || '';
  if (!email || !email.includes('@') || pw.length < 4) { document.getElementById('l-err').style.display='block'; return; }
  document.getElementById('l-err').style.display='none';
  App.user = { name: email.split('@')[0], email: email, joinedAt: new Date().toLocaleDateString() };
  localStorage.setItem('nh_user', JSON.stringify(App.user));
  document.getElementById('l-ok').style.display='block';
  setTimeout(function() { showToast('Welcome back, ' + App.user.name + '!', 'success'); navigate('home'); }, 1200);
}
function doRegister() {
  var name = document.getElementById('r-name') && document.getElementById('r-name').value.trim();
  var email = document.getElementById('r-email') && document.getElementById('r-email').value.trim();
  var pw = document.getElementById('r-pw') && document.getElementById('r-pw').value || '';
  var agree = document.getElementById('r-agree') && document.getElementById('r-agree').checked;
  if (!name || !email || pw.length < 6 || !agree) { document.getElementById('r-err').style.display='block'; return; }
  document.getElementById('r-err').style.display='none';
  App.user = { name: name, email: email, joinedAt: new Date().toLocaleDateString(), topic: document.getElementById('r-topic') && document.getElementById('r-topic').value };
  localStorage.setItem('nh_user', JSON.stringify(App.user));
  document.getElementById('r-ok').style.display='block';
  setTimeout(function() { showToast('Welcome to NewsHive, ' + name + '! 🎉','success'); navigate('home'); }, 1300);
}
function guestLogin() { App.user = { name: 'Guest Reader', email: '', joinedAt: new Date().toLocaleDateString() }; showToast('Browsing as Guest'); navigate('home'); }
function logout() { App.user = null; localStorage.removeItem('nh_user'); showToast('Signed out.'); navigate('home'); }

/* ── PROFILE PAGE ── */
function renderProfilePage() {
  if (!App.user) { navigate('login'); return; }
  var u = App.user;
  document.getElementById('main-content').innerHTML =
    '<div class="profile-header"><div class="profile-inner">' +
    '<div class="profile-avatar">' + u.name.charAt(0).toUpperCase() + '</div>' +
    '<div class="profile-info"><h2>' + u.name + '</h2><p>' + (u.email||'Guest account') + ' · Member since ' + u.joinedAt + '</p></div>' +
    '</div></div>' +
    '<div class="page-wrapper"><div class="profile-grid">' +
    '<nav class="profile-nav">' +
    '<a class="profile-nav-item active" onclick="switchTab(\'account\',this)">👤 My Account</a>' +
    '<a class="profile-nav-item" onclick="switchTab(\'prefs\',this)">🗞 Preferences</a>' +
    '<a class="profile-nav-item" onclick="switchTab(\'notif\',this)">🔔 Notifications</a>' +
    '<a class="profile-nav-item" onclick="navigate(\'bookmarks\')">☆ Saved Articles (' + App.bookmarks.length + ')</a>' +
    '<a class="profile-nav-item" onclick="navigate(\'contact\')">✉ Contact Support</a>' +
    '<a class="profile-nav-item" style="color:var(--red)" onclick="logout()">← Sign Out</a>' +
    '</nav>' +
    '<div class="profile-panel" id="profile-panel">' + accountTabHTML() + '</div>' +
    '</div></div>';
}
function accountTabHTML() {
  var u = App.user;
  return '<h3>Account Details</h3>' +
    '<div class="form-group"><label>Full Name</label><input class="form-ctrl" type="text" id="p-name" value="' + u.name + '"></div>' +
    '<div class="form-group"><label>Email</label><input class="form-ctrl" type="email" id="p-email" value="' + (u.email||'') + '"></div>' +
    '<div class="form-group"><label>New Password</label><input class="form-ctrl" type="password" placeholder="Leave blank to keep current"></div>' +
    '<button class="btn-full" style="margin-top:8px" onclick="saveProfile()">Save Changes</button>' +
    '<div class="form-success" id="p-saved">✓ Profile updated!</div>';
}
function prefsTabHTML() {
  var items = ['Breaking news alerts','Daily digest email','Weekly newsletter','Market updates','Sports scores','Health advisories','Entertainment news','Tech roundup'];
  return '<h3>News Preferences</h3>' +
    items.map(function(p) {
      return '<div class="pref-row"><div><div class="pref-label">' + p + '</div><div class="pref-desc">Receive ' + p.toLowerCase() + '</div></div>' +
        '<label class="toggle"><input type="checkbox"' + (Math.random()>0.4?' checked':'') + '><span class="toggle-slider"></span></label></div>';
    }).join('') +
    '<button class="btn-full" style="margin-top:16px" onclick="showToast(\'Preferences saved!\',\'success\')">Save Preferences</button>';
}
function notifTabHTML() {
  var items = ['Push notifications','Email alerts','SMS alerts (Premium)','Breaking news only','Weekly summary','Personalized digest'];
  return '<h3>Notification Settings</h3>' +
    items.map(function(o) {
      return '<div class="pref-row"><div><div class="pref-label">' + o + '</div></div>' +
        '<label class="toggle"><input type="checkbox"' + (Math.random()>0.5?' checked':'') + '><span class="toggle-slider"></span></label></div>';
    }).join('') +
    '<button class="btn-full" style="margin-top:16px" onclick="showToast(\'Notification settings saved!\',\'success\')">Save Settings</button>';
}
function switchTab(tab, el) {
  document.querySelectorAll('.profile-nav-item').forEach(function(i) { i.classList.remove('active'); });
  el.classList.add('active');
  var p = document.getElementById('profile-panel');
  if (tab==='account') p.innerHTML = accountTabHTML();
  else if (tab==='prefs') p.innerHTML = prefsTabHTML();
  else if (tab==='notif') p.innerHTML = notifTabHTML();
}
function saveProfile() {
  var n = document.getElementById('p-name') && document.getElementById('p-name').value.trim();
  var e = document.getElementById('p-email') && document.getElementById('p-email').value.trim();
  if (n) { App.user.name = n; if(e) App.user.email = e; localStorage.setItem('nh_user', JSON.stringify(App.user)); }
  var s = document.getElementById('p-saved'); if(s) s.style.display='block';
  renderHeader();
  setTimeout(function(){ var s2=document.getElementById('p-saved'); if(s2) s2.style.display='none'; }, 3000);
}

/* ── BOOKMARKS ── */
function renderBookmarksPage() {
  document.getElementById('main-content').innerHTML =
    '<div class="page-wrapper">' +
    '<div class="section-heading"><h2>☆ Saved Articles</h2><div class="section-line"></div><span class="section-link" onclick="navigate(\'home\')">← Back</span></div>' +
    (App.bookmarks.length === 0
      ? '<div style="text-align:center;padding:80px 40px">' +
        '<div style="font-size:60px;margin-bottom:16px">☆</div>' +
        '<h3 style="font-family:var(--font-serif);font-size:24px;color:var(--accent);margin-bottom:8px">No saved articles yet</h3>' +
        '<p style="color:var(--text3);margin-bottom:24px">Click ☆ Save on any article to bookmark it.</p>' +
        '<button class="btn-load" onclick="navigate(\'home\')">Browse News</button></div>'
      : '<div class="search-results">' + App.bookmarks.map(function(a,i) {
          return '<div class="search-result-item" onclick="openBookmark(' + i + ')">' +
            '<div class="result-num">0' + (i+1) + '</div>' +
            '<div class="result-content">' +
            '<div class="cat">' + a.category + '</div>' +
            '<div class="title">' + a.title + '</div>' +
            '<div class="summary">' + (a.summary||'') + '</div>' +
            '<div class="meta">' + a.source + ' · ' + a.time +
            ' <button onclick="event.stopPropagation();removeBookmark(' + i + ')" style="margin-left:12px;color:var(--red);background:none;border:none;font-size:12px;cursor:pointer;font-weight:700">✕ Remove</button>' +
            '</div></div></div>';
        }).join('') + '</div>') +
    '</div>';
}
function toggleBookmark() {
  var a = App.currentArticle; if (!a) return;
  var idx = App.bookmarks.findIndex(function(b) { return b.title === a.title; });
  if (idx > -1) { App.bookmarks.splice(idx,1); showToast('Removed from bookmarks'); var b=document.getElementById('bm-btn'); if(b) b.textContent='☆ Save'; }
  else { App.bookmarks.push(a); showToast('✓ Article saved!','success'); var b2=document.getElementById('bm-btn'); if(b2) b2.textContent='★ Saved'; }
  localStorage.setItem('nh_bookmarks', JSON.stringify(App.bookmarks));
}
function openBookmark(idx) {
  var a = App.bookmarks[idx]; if (!a) return;
  App.currentArticle = a; App.articles = [a];
  navigate('article', { article: a });
}
function removeBookmark(idx) {
  App.bookmarks.splice(idx,1);
  localStorage.setItem('nh_bookmarks', JSON.stringify(App.bookmarks));
  renderBookmarksPage(); showToast('Removed from bookmarks');
}

/* ── ABOUT PAGE ── */
function renderAboutPage() {
  document.getElementById('main-content').innerHTML =
    '<div class="about-hero"><div class="page-wrapper" style="padding-top:0;padding-bottom:0">' +
    '<h1>About NewsHive</h1>' +
    '<p>Your trusted global news aggregator — powered by AI and verified by humans. Bringing the world\'s most important stories to your fingertips.</p>' +
    '</div></div>' +
    '<div class="page-wrapper">' +
    '<div class="about-grid">' +
    [['🌍','Global Coverage','We aggregate news from over 500 trusted sources across 80+ countries, giving you a truly global perspective on every story.'],
     ['🤖','AI-Powered','Our AI reads, summarizes, and contextualizes complex news so you can understand what happened and why it matters — in seconds.'],
     ['🔒','Trustworthy','We partner only with verified, reputable news organizations. Every article is source-verified before appearing.'],
     ['⚡','Real-Time','Breaking news delivered within minutes of publication. Our 24/7 monitoring ensures you\'re always first to know.'],
     ['🎯','Personalized','Tell us what topics interest you and we\'ll curate a personalized feed matching your reading preferences.'],
     ['📱','Everywhere','Read on desktop, tablet, or mobile. Our responsive design ensures a great experience on every device.']
    ].map(function(c) {
      return '<div class="about-card"><div class="about-icon">' + c[0] + '</div><h3>' + c[1] + '</h3><p>' + c[2] + '</p></div>';
    }).join('') +
    '</div>' +
    '<div class="stat-row">' +
    [['500+','News Sources'],['2M+','Monthly Readers'],['80+','Countries'],['24/7','Live Coverage']].map(function(s) {
      return '<div class="stat-item"><div class="stat-num">' + s[0] + '</div><div class="stat-label">' + s[1] + '</div></div>';
    }).join('') +
    '</div>' +
    '<div class="section-heading"><h2>Our Team</h2><div class="section-line"></div></div>' +
    '<div class="team-grid">' +
    [['A','Arjun Sharma','Editor in Chief','15 years in journalism'],['P','Priya Mehta','Head of Technology','Ex-Google engineer'],['D','David Chen','Senior Journalist','Pulitzer nominee'],['F','Fatima Al-Rashid','Global Affairs','UN correspondent']].map(function(t) {
      return '<div class="team-card"><div class="team-avatar">' + t[0] + '</div><h4>' + t[1] + '</h4><p>' + t[2] + '</p><p style="font-size:11px;color:var(--text3);margin-top:3px">' + t[3] + '</p></div>';
    }).join('') +
    '</div>' +
    '<div style="background:var(--surface);border:1px solid var(--border);border-left:4px solid var(--red);padding:32px;margin-top:40px;border-radius:var(--radius);text-align:center">' +
    '<p style="font-family:var(--font-serif);font-size:22px;color:var(--accent);line-height:1.5;font-style:italic">"To make quality journalism accessible to everyone — everywhere, in every language, at any time."</p>' +
    '<p style="font-size:13px;color:var(--text3);margin-top:12px">— NewsHive Editorial Charter, 2024</p></div>' +
    '<div style="text-align:center;margin-top:32px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap">' +
    '<button class="btn-load" onclick="navigate(\'contact\')">Contact Us</button>' +
    '<button class="btn-load" onclick="navigate(\'register\')">Join Free</button>' +
    '<button class="btn-load" onclick="navigate(\'home\')">Read News</button>' +
    '</div></div>';
}

/* ── CONTACT PAGE ── */
function renderContactPage() {
  document.getElementById('main-content').innerHTML =
    '<div class="page-wrapper">' +
    '<div class="section-heading"><h2>Contact Us</h2><div class="section-line"></div></div>' +
    '<div class="contact-layout">' +
    '<div class="contact-info">' +
    '<h2>Get in Touch</h2>' +
    '<p>Have a story tip, feedback, correction request, or press inquiry? We\'d love to hear from you. Our editorial team monitors all messages and responds within 24 hours.</p>' +
    [['📧','Editorial Team','editorial@newshive.com'],['📰','Press & Media','press@newshive.com'],['💼','Advertising','ads@newshive.com'],['🐛','Technical Support','support@newshive.com'],['📍','Headquarters','Mumbai, Maharashtra, India 400001'],['🕐','Business Hours','Mon–Fri, 9AM–7PM IST']].map(function(c) {
      return '<div class="contact-item"><span class="contact-icon">' + c[0] + '</span><div><strong>' + c[1] + '</strong><p>' + c[2] + '</p></div></div>';
    }).join('') +
    '</div>' +
    '<div class="contact-form"><h3>Send Us a Message</h3>' +
    '<div class="form-row">' +
    '<div class="form-group"><label>First Name</label><input class="form-ctrl" type="text" id="cf-fn" placeholder="First name"></div>' +
    '<div class="form-group"><label>Last Name</label><input class="form-ctrl" type="text" placeholder="Last name"></div>' +
    '</div>' +
    '<div class="form-group"><label>Email</label><input class="form-ctrl" type="email" id="cf-em" placeholder="your@email.com"></div>' +
    '<div class="form-group"><label>Subject</label>' +
    '<select class="form-ctrl" style="width:100%;padding:10px 14px;border:1.5px solid var(--border);font-size:14px;border-radius:var(--radius);background:var(--bg);color:var(--text)">' +
    '<option>Story Tip</option><option>Correction</option><option>Press Inquiry</option><option>Technical Issue</option><option>Advertising</option><option>Partnership</option><option>Other</option>' +
    '</select></div>' +
    '<div class="form-group"><label>Message</label><textarea class="form-ctrl" id="cf-msg" rows="5" placeholder="Write your message here…"></textarea></div>' +
    '<div class="form-group" style="display:flex;gap:8px;align-items:flex-start">' +
    '<input type="checkbox" id="cf-chk" style="margin-top:4px;flex-shrink:0">' +
    '<label for="cf-chk" style="font-size:12px;color:var(--text2);font-weight:400;text-transform:none;letter-spacing:0">I agree to the <a onclick="navigate(\'privacy\')" style="color:var(--red);cursor:pointer">Privacy Policy</a></label></div>' +
    '<div class="form-error" id="cf-err">Please fill all required fields.</div>' +
    '<button class="btn-full" onclick="submitContact()">Send Message →</button>' +
    '<div class="form-success" id="cf-ok">✓ Message sent! We\'ll respond within 24 hours.</div>' +
    '</div></div></div>';
}
function submitContact() {
  var fn = document.getElementById('cf-fn') && document.getElementById('cf-fn').value.trim();
  var em = document.getElementById('cf-em') && document.getElementById('cf-em').value.trim();
  var msg = document.getElementById('cf-msg') && document.getElementById('cf-msg').value.trim();
  var chk = document.getElementById('cf-chk') && document.getElementById('cf-chk').checked;
  if (!fn || !em || !msg || !chk) { var e=document.getElementById('cf-err'); if(e) e.style.display='block'; return; }
  var e2=document.getElementById('cf-err'); if(e2) e2.style.display='none';
  var ok=document.getElementById('cf-ok'); if(ok) ok.style.display='block';
  showToast('Message sent successfully!', 'success');
}

/* ── LEGAL PAGES ── */
function renderLegalPage(type) {
  document.getElementById('main-content').innerHTML = '<div class="page-wrapper"><div class="legal-content">' + (type==='privacy' ? privacyHTML() : termsHTML()) + '</div></div>';
}
function privacyHTML() {
  return '<h1>Privacy Policy</h1><div class="updated">Last updated: April 25, 2025</div>' +
    '<p>NewsHive is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information.</p>' +
    '<h2>1. Information We Collect</h2><p>We collect: (a) information you provide — name, email, password; (b) automatic data — IP address, browser type, pages visited; (c) third-party analytics data.</p>' +
    '<h2>2. How We Use Your Information</h2><ul><li>To provide and improve our services</li><li>To send newsletters (with consent)</li><li>To personalize your news feed</li><li>To analyze usage and improve UX</li><li>To comply with legal obligations</li></ul>' +
    '<h2>3. Data Sharing</h2><p>We do not sell personal data. We share data with trusted service providers under confidentiality agreements. We may disclose when required by law.</p>' +
    '<h2>4. Data Security</h2><p>We implement SSL encryption, secure servers, and regular security audits. Passwords are hashed and never stored in plain text.</p>' +
    '<h2>5. Cookies</h2><p>We use essential cookies for site functionality and optional analytics cookies. Disable non-essential cookies in browser settings.</p>' +
    '<h2>6. Your Rights</h2><p>You have the right to access, correct, or delete your data. Email privacy@newshive.com for requests.</p>' +
    '<h2>7. Children\'s Privacy</h2><p>Our service is not directed to children under 13.</p>' +
    '<h2>8. Contact</h2><p>Questions? Email <a href="mailto:privacy@newshive.com" style="color:var(--red)">privacy@newshive.com</a> or <a onclick="navigate(\'contact\')" style="color:var(--red);cursor:pointer">Contact Us</a>.</p>';
}
function termsHTML() {
  return '<h1>Terms of Service</h1><div class="updated">Last updated: April 25, 2025</div>' +
    '<p>By accessing NewsHive, you agree to these Terms of Service. If you disagree, please discontinue use.</p>' +
    '<h2>1. Acceptance of Terms</h2><p>These terms constitute a legally binding agreement. You confirm you are at least 13 years old and have legal capacity to enter this agreement.</p>' +
    '<h2>2. User Accounts</h2><ul><li>Maintain security of your account credentials</li><li>Provide accurate information during registration</li><li>One account per person</li><li>Notify us immediately of unauthorized access</li></ul>' +
    '<h2>3. Content & IP</h2><p>All content on NewsHive is for personal, non-commercial use. Reproduction or scraping requires written permission.</p>' +
    '<h2>4. Prohibited Activities</h2><ul><li>Automated data scraping</li><li>Attempting to breach security</li><li>Posting false information</li><li>Using the platform unlawfully</li></ul>' +
    '<h2>5. Third-Party Content</h2><p>NewsHive aggregates third-party content. We are not responsible for accuracy of external sources.</p>' +
    '<h2>6. Limitation of Liability</h2><p>NewsHive shall not be liable for indirect or consequential damages arising from use of our service.</p>' +
    '<h2>7. Governing Law</h2><p>Governed by the laws of India. Disputes resolved in courts of Mumbai, Maharashtra.</p>' +
    '<h2>8. Contact</h2><p>Questions? Email <a href="mailto:legal@newshive.com" style="color:var(--red)">legal@newshive.com</a></p>';
}

/* ── UTILITIES ── */
function doSearch(event) {
  if (event) event.preventDefault();
  var q = (document.getElementById('search-input') || document.getElementById('search-big-input'));
  if (q && q.value.trim()) navigate('search', { query: q.value.trim() });
}
function doTagSearch(tag) { navigate('search', { query: tag }); }
function goCategory(cat) { App.currentCategory = cat; navigate('category', { cat: cat }); }

async function askAI() {
  var q = document.getElementById('ai-q') && document.getElementById('ai-q').value.trim();
  var resp = document.getElementById('ai-resp');
  if (!q || !resp) return;
  resp.style.display = 'block';
  resp.innerHTML = '<div class="loading-wrap" style="padding:4px 0"><div class="spinner"></div> Thinking…</div>';
  var ctx = App.articles.slice(0,5).map(function(a){ return a.title; }).join('; ');
  try {
    var ans = await callClaude('You are a helpful news assistant. Headlines: ' + ctx + '. Answer in 3 sentences: ' + q, 'Be concise and helpful.', 300);
    resp.innerHTML = ans;
  } catch(e) { resp.innerHTML = 'Could not connect. Please try again.'; }
}

async function loadMore() {
  var wrap = document.querySelector('.load-more-wrap');
  var col = document.getElementById('articles-col');
  if (wrap) wrap.innerHTML = '<div class="loading-wrap"><div class="spinner"></div> Loading…</div>';
  try {
    var raw = await callClaude('Generate 4 more news articles for the "' + App.currentCategory + '" section. Different topics. Return ONLY JSON array, same format as before.', '', 1000);
    var more = parseJSON(raw);
    var start = App.articles.length;
    App.articles = App.articles.concat(more);
    more.forEach(function(a, i) {
      var el = document.createElement('div');
      el.className = 'article-list-item';
      el.onclick = (function(idx){ return function(){ openArticle(idx); }; })(start+i);
      el.innerHTML = '<div class="list-num">' + String(start+i+1).padStart(2,'0') + '</div><div class="list-content"><div class="cat">' + a.category + '</div><div class="title">' + a.title + '</div><div class="meta">' + a.source + ' · ' + a.time + ' · ' + a.readTime + '</div></div>';
      if (wrap && col) col.insertBefore(el, wrap);
    });
    if (wrap) wrap.innerHTML = '<button class="btn-load" onclick="loadMore()">Load More Stories →</button>';
  } catch(e) {
    if (wrap) wrap.innerHTML = '<button class="btn-load" onclick="loadMore()">Load More Stories →</button>';
    showToast('Could not load more', 'error');
  }
}

function subscribe() {
  var el = document.getElementById('nl-email');
  if (!el || !el.value.includes('@')) { showToast('Please enter a valid email','error'); return; }
  el.value = '';
  var ok = document.getElementById('sub-ok'); if(ok) ok.style.display='block';
  showToast('✓ Subscribed to Daily Digest!', 'success');
}

function shareArt(platform) {
  var a = App.currentArticle; if (!a) return;
  var t = encodeURIComponent(a.title), u = encodeURIComponent(window.location.href);
  var urls = { twitter: 'https://twitter.com/intent/tweet?text=' + t + '&url=' + u, facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + u };
  window.open(urls[platform], '_blank', 'width=600,height=400');
}
function copyLink() {
  if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).then(function(){ showToast('Link copied!','success'); });
  else showToast('Copy link: ' + window.location.href);
}

function showToast(msg, type) {
  var t = document.getElementById('global-toast'); if (!t) return;
  t.className = 'toast ' + (type||''); t.textContent = msg;
  requestAnimationFrame(function(){ t.classList.add('show'); });
  setTimeout(function(){ t.classList.remove('show'); }, 3500);
}

window.addEventListener('scroll', function() {
  var btn = document.getElementById('back-to-top');
  if (btn) btn.classList.toggle('show', window.scrollY > 500);
});

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', function() {
  var hash = window.location.hash.replace('#','');
  if (hash==='login') navigate('login');
  else if (hash==='register') navigate('register');
  else if (hash==='about') navigate('about');
  else if (hash==='contact') navigate('contact');
  else renderPage('home', {});
});