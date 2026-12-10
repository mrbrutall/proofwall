/**
 * ProofWall Shared Store & Widget Renderer
 * Zero-dependency localStorage state + reusable widget rendering for index, app, collect, and embed.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'proofwall_data_v1';

  const AVATAR_COLORS = [
    '#4F46E5', '#10B981', '#0EA5E9', '#8B5CF6', '#EC4899', '#F59E0B'
  ];

  const DEFAULT_TESTIMONIALS = [
    {
      id: 't_1',
      name: 'Elena Rostova',
      role: 'VP of Growth',
      company: 'MetricFlow',
      rating: 5,
      text: 'We replaced a clunky custom review section with ProofWall in 5 minutes. Our pricing page conversion rate jumped 18% in the first two weeks.',
      highlight: 'Our pricing page conversion rate jumped 18% in the first two weeks.',
      source: 'linkedin',
      date: '2026-11-18',
      approved: true,
      avatarColor: '#4F46E5'
    },
    {
      id: 't_2',
      name: 'Marcus Chen',
      role: 'Founder & CEO',
      company: 'StackPulse',
      rating: 5,
      text: 'Clients actually fill out the form because it takes 20 seconds. No logins, no friction—just clean B2B social proof ready to embed.',
      highlight: 'takes 20 seconds',
      source: 'x',
      date: '2026-11-24',
      approved: true,
      avatarColor: '#10B981'
    },
    {
      id: 't_3',
      name: 'Sarah Jenkins',
      role: 'Head of Product',
      company: 'CloudHarbor',
      rating: 5,
      text: 'The dark mode carousel fits our developer docs and landing page seamlessly. Zero external scripts slowing down our Lighthouse score.',
      highlight: 'Zero external scripts slowing down our Lighthouse score.',
      source: 'direct',
      date: '2026-12-01',
      approved: true,
      avatarColor: '#0EA5E9'
    },
    {
      id: 't_4',
      name: 'David Lindqvist',
      role: 'Revenue Operations',
      company: 'NordicScale',
      rating: 5,
      text: 'Having JSON export/import and instant iframe embeds means our marketing team ships landing page updates without waiting on engineering.',
      highlight: 'ships landing page updates without waiting on engineering.',
      source: 'linkedin',
      date: '2026-12-04',
      approved: true,
      avatarColor: '#8B5CF6'
    }
  ];

  const DEFAULT_CONFIG = {
    layout: 'grid',
    theme: 'light',
    borderRadius: 12,
    starColor: '#F59E0B',
    showBranding: true,
    showSummaryBar: true
  };

  const DEFAULT_PLAN = {
    proUnlocked: false,
    checkoutId: null
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = {
          testimonials: clone(DEFAULT_TESTIMONIALS),
          config: clone(DEFAULT_CONFIG),
          plan: clone(DEFAULT_PLAN)
        };
        saveData(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      return {
        testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : clone(DEFAULT_TESTIMONIALS),
        config: Object.assign({}, DEFAULT_CONFIG, parsed.config || {}),
        plan: Object.assign({}, DEFAULT_PLAN, parsed.plan || {})
      };
    } catch (err) {
      return {
        testimonials: clone(DEFAULT_TESTIMONIALS),
        config: clone(DEFAULT_CONFIG),
        plan: clone(DEFAULT_PLAN)
      };
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error('Failed to save to localStorage:', err);
      return false;
    }
  }

  function addTestimonial(item) {
    const data = loadData();
    const newItem = {
      id: 't_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: String(item.name || '').trim(),
      role: String(item.role || '').trim(),
      company: String(item.company || '').trim(),
      rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
      text: String(item.text || '').trim(),
      highlight: String(item.highlight || '').trim(),
      source: item.source || 'direct',
      date: item.date || new Date().toISOString().slice(0, 10),
      approved: item.approved !== undefined ? Boolean(item.approved) : true,
      avatarColor: item.avatarColor || AVATAR_COLORS[data.testimonials.length % AVATAR_COLORS.length]
    };
    data.testimonials.unshift(newItem);
    saveData(data);
    return newItem;
  }

  function unlockPro(checkoutId) {
    const data = loadData();
    data.plan = {
      proUnlocked: true,
      checkoutId: String(checkoutId || 'polar_unlocked')
    };
    saveData(data);
    return data.plan;
  }

  function updateTestimonial(id, updates) {
    const data = loadData();
    const idx = data.testimonials.findIndex(function (t) { return t.id === id; });
    if (idx === -1) return null;
    data.testimonials[idx] = Object.assign({}, data.testimonials[idx], updates);
    saveData(data);
    return data.testimonials[idx];
  }

  function deleteTestimonial(id) {
    const data = loadData();
    data.testimonials = data.testimonials.filter(function (t) { return t.id !== id; });
    saveData(data);
    return data.testimonials;
  }

  function updateConfig(partial) {
    const data = loadData();
    data.config = Object.assign({}, data.config, partial);
    saveData(data);
    return data.config;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/);
    if (!parts.length || !parts[0]) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderStars(rating, starColor) {
    var html = '<div class="pw-stars" aria-label="' + rating + ' out of 5 stars">';
    for (var i = 1; i <= 5; i++) {
      var fill = i <= rating ? starColor : 'rgba(148, 163, 184, 0.35)';
      html += '<svg width="16" height="16" viewBox="0 0 24 24" fill="' + escapeHtml(fill) + '" aria-hidden="true">' +
        '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>' +
        '</svg>';
    }
    html += '</div>';
    return html;
  }

  function renderQuoteWithHighlight(text, highlight) {
    var safeText = escapeHtml(text);
    var h = String(highlight || '').trim();
    if (!h) return safeText;
    var safeH = escapeHtml(h);
    var idx = safeText.toLowerCase().indexOf(safeH.toLowerCase());
    if (idx === -1) return safeText;
    return safeText.slice(0, idx) +
      '<mark class="pw-highlight">' + safeText.slice(idx, idx + safeH.length) + '</mark>' +
      safeText.slice(idx + safeH.length);
  }

  function renderSourceBadge(source) {
    var s = source || 'direct';
    if (s === 'x') {
      return '<span class="pw-source pw-source-x" title="Verified on X">' +
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>' +
        '<span>Verified on X</span></span>';
    }
    if (s === 'linkedin') {
      return '<span class="pw-source pw-source-li" title="Verified on LinkedIn">' +
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>' +
        '<span>Verified on LinkedIn</span></span>';
    }
    return '<span class="pw-source pw-source-direct" title="Direct Verified">' +
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>' +
      '<span>Direct</span></span>';
  }

  function normalizeItem(t, index) {
    var authorName = t.author_name || t.name || 'Client';
    var authorRole = t.author_role || (t.role ? (t.role + (t.company ? ' · ' + t.company : '')) : '');
    return {
      id: t.id || ('t_' + index),
      name: authorName,
      roleLine: authorRole,
      avatarData: t.avatar_data || t.avatarData || '',
      avatarColor: t.avatarColor || AVATAR_COLORS[index % AVATAR_COLORS.length],
      rating: Math.min(5, Math.max(1, Number(t.rating) || 5)),
      text: t.content || t.text || '',
      highlight: t.highlight_text || t.highlight || '',
      source: t.source || 'direct',
      approved: t.approved !== false
    };
  }

  function renderAvatar(norm) {
    if (norm.avatarData) {
      return '<img class="pw-avatar-img" src="' + escapeHtml(norm.avatarData) + '" alt="' + escapeHtml(norm.name) + '" />';
    }
    return '<div class="pw-avatar" style="background:' + escapeHtml(norm.avatarColor) + '">' + escapeHtml(getInitials(norm.name)) + '</div>';
  }

  function renderSummaryBar(items, starColor) {
    if (!items.length) return '';
    var sum = items.reduce(function (acc, item) { return acc + item.rating; }, 0);
    var avg = (sum / items.length).toFixed(1);
    var noun = items.length === 1 ? 'verified review' : 'verified reviews';
    return '<div class="pw-summary-bar">' +
      '<span class="pw-summary-star" style="color:' + escapeHtml(starColor) + '">★</span>' +
      '<strong>' + avg + '/5</strong>' +
      '<span>average rating from</span>' +
      '<strong>' + items.length + ' ' + noun + '</strong>' +
    '</div>';
  }

  /**
   * Renders a Wall of Love widget into a container element.
   * Supports Grid and Carousel layouts, Light and Dark themes, custom borderRadius, starColor, avatars, and Summary Trust Bar.
   */
  function renderWidget(container, testimonials, config, options) {
    if (!container) return;
    var cfg = Object.assign({}, DEFAULT_CONFIG, config || {});
    var opts = options || {};
    var items = (testimonials || []).map(normalizeItem).filter(function (t) { return t.approved !== false; });
    if (opts.limit && items.length > opts.limit) {
      items = items.slice(0, opts.limit);
    }

    var isDark = cfg.theme === 'dark';
    var radius = Number(cfg.borderRadius);
    if (isNaN(radius)) radius = 12;
    var starColor = cfg.starColor || '#F59E0B';

    container.className = 'pw-widget ' + (isDark ? 'pw-theme-dark' : 'pw-theme-light') +
      (cfg.layout === 'carousel' ? ' pw-layout-carousel' : ' pw-layout-grid');
    container.style.setProperty('--pw-radius', radius + 'px');
    container.style.setProperty('--pw-star', starColor);

    if (items.length === 0) {
      container.innerHTML = '<div class="pw-empty">No approved testimonials yet. Add or approve one to preview your Wall of Love.</div>';
      return;
    }

    var summaryHtml = (cfg.showSummaryBar !== false && cfg.show_summary_bar !== false)
      ? renderSummaryBar(items, starColor)
      : '';

    var cardsHtml = items.map(function (t, index) {
      return '<article class="pw-card" data-index="' + index + '">' +
        '<div class="pw-card-top">' +
          renderStars(t.rating, starColor) +
          renderSourceBadge(t.source) +
        '</div>' +
        '<p class="pw-quote">"' + renderQuoteWithHighlight(t.text, t.highlight) + '"</p>' +
        '<div class="pw-author">' +
          renderAvatar(t) +
          '<div class="pw-author-meta">' +
            '<div class="pw-author-name">' + escapeHtml(t.name) + '</div>' +
            '<div class="pw-author-role">' + escapeHtml(t.roleLine) + '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    var brandingHtml = cfg.showBranding !== false
      ? '<div class="pw-powered">Verified by <span>ProofWall</span></div>'
      : '';

    if (cfg.layout === 'carousel') {
      container.innerHTML =
        summaryHtml +
        '<div class="pw-carousel-wrap">' +
          '<div class="pw-carousel-viewport">' +
            '<div class="pw-carousel-track">' + cardsHtml + '</div>' +
          '</div>' +
          '<div class="pw-carousel-controls">' +
            '<button type="button" class="pw-nav-btn pw-prev" aria-label="Previous testimonial">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>' +
            '</button>' +
            '<div class="pw-dots"></div>' +
            '<button type="button" class="pw-nav-btn pw-next" aria-label="Next testimonial">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
        brandingHtml;

      var track = container.querySelector('.pw-carousel-track');
      var dotsWrap = container.querySelector('.pw-dots');
      var prevBtn = container.querySelector('.pw-prev');
      var nextBtn = container.querySelector('.pw-next');
      var activeIndex = 0;

      function updateCarousel(idx) {
        activeIndex = (idx + items.length) % items.length;
        track.style.transform = 'translateX(-' + (activeIndex * 100) + '%)';
        var dots = dotsWrap.querySelectorAll('.pw-dot');
        dots.forEach(function (d, i) {
          d.classList.toggle('is-active', i === activeIndex);
        });
      }

      dotsWrap.innerHTML = items.map(function (_, i) {
        return '<button type="button" class="pw-dot' + (i === 0 ? ' is-active' : '') + '" aria-label="Slide ' + (i + 1) + '"></button>';
      }).join('');

      dotsWrap.querySelectorAll('.pw-dot').forEach(function (dot, i) {
        dot.addEventListener('click', function () { updateCarousel(i); });
      });

      prevBtn.addEventListener('click', function () { updateCarousel(activeIndex - 1); });
      nextBtn.addEventListener('click', function () { updateCarousel(activeIndex + 1); });
    } else {
      container.innerHTML =
        summaryHtml +
        '<div class="pw-grid">' + cardsHtml + '</div>' +
        brandingHtml;
    }
  }

  global.ProofWall = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_TESTIMONIALS: DEFAULT_TESTIMONIALS,
    DEFAULT_CONFIG: DEFAULT_CONFIG,
    DEFAULT_PLAN: DEFAULT_PLAN,
    loadData: loadData,
    saveData: saveData,
    addTestimonial: addTestimonial,
    updateTestimonial: updateTestimonial,
    deleteTestimonial: deleteTestimonial,
    updateConfig: updateConfig,
    unlockPro: unlockPro,
    renderWidget: renderWidget,
    escapeHtml: escapeHtml,
    getInitials: getInitials
  };
})(window);
