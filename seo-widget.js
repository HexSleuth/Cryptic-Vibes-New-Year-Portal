/**
 * Zero-Config Auto-Detecting SEO Widget for GitHub Pages (seo-widget.js)
 * Automatically detects site name, repo slug, canonical URL, meta description,
 * featured image, Open Graph, Twitter Cards, accessibility fixes, and JSON-LD.
 */
(function autoOptimizeSEO() {
  const doc = document;
  const head = doc.head;
  const loc = window.location;

  function runSEO() {
    const cleanUrl = `${loc.origin}${loc.pathname}`.replace(/\/index\.html$/, '/');
    const pathSegments = loc.pathname.split('/').filter(Boolean);
    const isGithubDomain = loc.hostname.endsWith('.github.io');
    const githubUser = isGithubDomain ? loc.hostname.split('.')[0] : '';
    const repoName = isGithubDomain && pathSegments.length > 0 ? pathSegments[0] : '';
    const baseUrl = `${loc.origin}${repoName ? '/' + repoName + '/' : '/'}`;

    const autoSiteName =
      doc.querySelector('meta[property="og:site_name"]')?.content?.trim() ||
      doc.querySelector('header a, .navbar-brand, .site-title, nav a')?.textContent?.trim() ||
      (repoName ? repoName.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : loc.hostname);

    const firstH1 = doc.querySelector('h1')?.textContent?.trim();
    const autoTitle = (doc.title?.trim() || firstH1 || autoSiteName).slice(0, 65);
    if (!doc.title) doc.title = autoTitle;

    const firstParagraph = Array.from(doc.querySelectorAll('main p, article p, section p, p'))
      .map(p => p.textContent.replace(/\s+/g, ' ').trim())
      .find(text => text.length > 40) || '';

    const autoDescription = (
      doc.querySelector('meta[name="description"]')?.content?.trim() ||
      firstParagraph ||
      autoTitle
    ).slice(0, 160);

    const autoAuthor =
      doc.querySelector('meta[name="author"]')?.content?.trim() ||
      doc.querySelector('[rel="author"], .author')?.textContent?.trim() ||
      githubUser ||
      autoSiteName;

    const firstValidImg = Array.from(doc.querySelectorAll('img'))
      .find(img => img.src && !img.src.startsWith('data:') && (img.naturalWidth >= 200 || !img.complete));

    const autoImage =
      doc.querySelector('meta[property="og:image"]')?.content?.trim() ||
      firstValidImg?.src ||
      `${baseUrl}favicon.ico`;

    function upsertTag(selector, tagName, attrs) {
      let el = head.querySelector(selector);
      if (!el) {
        el = doc.createElement(tagName);
        head.appendChild(el);
      }
      Object.entries(attrs).forEach(([k, v]) => {
        if (v) el.setAttribute(k, v);
      });
    }

    if (!doc.documentElement.lang) doc.documentElement.lang = 'en';
    upsertTag('meta[name="viewport"]', 'meta', { name: 'viewport', content: 'width=device-width, initial-scale=1.0' });
    upsertTag('link[rel="canonical"]', 'link', { rel: 'canonical', href: cleanUrl });
    upsertTag('meta[name="description"]', 'meta', { name: 'description', content: autoDescription });
    upsertTag('meta[name="author"]', 'meta', { name: 'author', content: autoAuthor });
    upsertTag('meta[name="robots"]', 'meta', { name: 'robots', content: 'index, follow, max-image-preview:large' });

    const metaTags = [
      ['property', 'og:type', 'website'],
      ['property', 'og:site_name', autoSiteName],
      ['property', 'og:title', autoTitle],
      ['property', 'og:description', autoDescription],
      ['property', 'og:url', cleanUrl],
      ['property', 'og:image', autoImage],
      ['name', 'twitter:card', 'summary_large_image'],
      ['name', 'twitter:title', autoTitle],
      ['name', 'twitter:description', autoDescription],
      ['name', 'twitter:image', autoImage]
    ];

    metaTags.forEach(([attr, key, val]) => {
      upsertTag(`meta[${attr}="${key}"]`, 'meta', { [attr]: key, content: val });
    });

    doc.querySelectorAll('img').forEach((img, idx) => {
      if (!img.hasAttribute('alt') || !img.getAttribute('alt').trim()) {
        const cleanSrc = img.src.split('?')[0].split('#')[0];
        const fileName = cleanSrc.split('/').pop()?.split('.')[0]?.replace(/[-_]/g, ' ').trim();
        img.setAttribute('alt', fileName || `${autoTitle} image ${idx + 1}`);
      }
      if (idx > 1 && !img.hasAttribute('loading')) {
        img.setAttribute('loading', 'lazy');
      }
    });

    doc.querySelectorAll('a[target="_blank"]').forEach(link => {
      const rel = link.getAttribute('rel') || '';
      if (!rel.includes('noopener')) {
        link.setAttribute('rel', `${rel} noopener noreferrer`.trim());
      }
    });

    if (!head.querySelector('script[type="application/ld+json"]')) {
      const schema = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": autoTitle,
        "description": autoDescription,
        "url": cleanUrl,
        "inLanguage": doc.documentElement.lang || "en",
        "isPartOf": {
          "@type": "WebSite",
          "name": autoSiteName,
          "url": baseUrl
        },
        "author": {
          "@type": "Person",
          "name": autoAuthor
        }
      };

      const ldScript = doc.createElement('script');
      ldScript.type = 'application/ld+json';
      ldScript.textContent = JSON.stringify(schema);
      head.appendChild(ldScript);
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', runSEO);
  } else {
    runSEO();
  }
})();