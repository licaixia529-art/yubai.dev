// Blog system — loads markdown posts from /posts/ directory
(function () {
  // Known posts registry
  // Add new post filenames here when publishing
  var POST_FILES = [
    'hello-world.md'
  ];

  var blogListView = document.getElementById('blog-list-view');
  var articleView = document.getElementById('article-view');
  var blogListEl = document.getElementById('blog-list');
  var articleTitle = document.getElementById('article-title');
  var articleDate = document.getElementById('article-date');
  var articleTags = document.getElementById('article-tags');
  var articleContent = document.getElementById('article-content');

  // Parse YAML frontmatter from markdown string
  function parseFrontmatter(text) {
    var match = text.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
    if (!match) return { meta: {}, content: text };

    var meta = {};
    var lines = match[1].split('\n');
    lines.forEach(function (line) {
      var kv = line.match(/^(\w+)\s*:\s*(.+)$/);
      if (kv) {
        var key = kv[1].trim();
        var val = kv[2].trim();
        // Remove surrounding quotes
        val = val.replace(/^["']|["']$/g, '');
        // Parse array values like ["tag1", "tag2"]
        if (val.startsWith('[') && val.endsWith(']')) {
          val = val.slice(1, -1).split(',').map(function (s) {
            return s.trim().replace(/^["']|["']$/g, '');
          });
        }
        meta[key] = val;
      }
    });

    return { meta: meta, content: match[2] };
  }

  // Fetch a single post
  function fetchPost(filename) {
    return fetch('/posts/' + filename)
      .then(function (res) {
        if (!res.ok) throw new Error('Not found');
        return res.text();
      })
      .then(function (text) {
        var parsed = parseFrontmatter(text);
        parsed.slug = filename.replace(/\.md$/, '');
        return parsed;
      });
  }

  // Render blog list
  function renderList(posts) {
    blogListEl.innerHTML = '';

    if (posts.length === 0) {
      blogListEl.innerHTML =
        '<div class="blog-empty">' +
        '<div class="blog-empty-icon">...</div>' +
        '<p>还没有文章，但很快就会有的。</p>' +
        '</div>';
      return;
    }

    // Sort by date descending
    posts.sort(function (a, b) {
      return (b.meta.date || '').localeCompare(a.meta.date || '');
    });

    posts.forEach(function (post, i) {
      var item = document.createElement('a');
      item.className = 'blog-item fade-in fade-in-delay-' + Math.min(i + 1, 6);
      item.href = '/blog/?post=' + post.slug;
      item.onclick = function (e) {
        e.preventDefault();
        showArticle(post);
        history.pushState(null, '', '/blog/?post=' + post.slug);
      };

      var tags = '';
      if (Array.isArray(post.meta.tags)) {
        tags = post.meta.tags.map(function (t) {
          return '<span class="blog-tag">' + t + '</span>';
        }).join(' ');
      }

      item.innerHTML =
        '<span class="blog-item-title">' + (post.meta.title || post.slug) + '</span>' +
        '<div class="blog-item-meta">' +
        (tags ? tags + ' ' : '') +
        '<span class="blog-item-date">' + (post.meta.date || '') + '</span>' +
        '</div>';

      blogListEl.appendChild(item);
    });

    // Trigger fade-in
    requestAnimationFrame(function () {
      document.querySelectorAll('.blog-item.fade-in').forEach(function (el) {
        el.classList.add('visible');
      });
    });
  }

  // Show single article
  function showArticle(post) {
    blogListView.style.display = 'none';
    articleView.style.display = 'block';

    articleTitle.textContent = post.meta.title || post.slug;
    articleDate.textContent = post.meta.date || '';
    document.title = (post.meta.title || post.slug) + ' · 张予白';

    if (Array.isArray(post.meta.tags)) {
      articleTags.innerHTML = post.meta.tags.map(function (t) {
        return '<span class="blog-tag">' + t + '</span>';
      }).join(' ');
    } else {
      articleTags.innerHTML = '';
    }

    articleContent.innerHTML = marked.parse(post.content);
    window.scrollTo(0, 0);
  }

  // Show blog list
  function showList() {
    blogListView.style.display = 'block';
    articleView.style.display = 'none';
    document.title = 'Blog · 张予白';
  }

  // Back button
  document.getElementById('back-to-list').addEventListener('click', function (e) {
    e.preventDefault();
    showList();
    history.pushState(null, '', '/blog/');
  });

  // Handle browser back/forward
  window.addEventListener('popstate', function () {
    var params = new URLSearchParams(window.location.search);
    var postSlug = params.get('post');
    if (postSlug) {
      var post = allPosts.find(function (p) { return p.slug === postSlug; });
      if (post) showArticle(post);
    } else {
      showList();
    }
  });

  // Load all posts
  var allPosts = [];

  Promise.all(POST_FILES.map(fetchPost))
    .then(function (posts) {
      allPosts = posts.filter(function (p) { return p.meta.title; });
      renderList(allPosts);

      // Check URL for direct article link
      var params = new URLSearchParams(window.location.search);
      var postSlug = params.get('post');
      if (postSlug) {
        var post = allPosts.find(function (p) { return p.slug === postSlug; });
        if (post) showArticle(post);
      }
    })
    .catch(function () {
      blogListEl.innerHTML =
        '<div class="blog-empty">' +
        '<div class="blog-empty-icon">...</div>' +
        '<p>还没有文章，但很快就会有的。</p>' +
        '</div>';
    });
})();
