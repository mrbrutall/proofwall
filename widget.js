/**
 * ProofWall Embeddable Shadow DOM Widget
 * Usage: <div id="proofwall-widget" data-wall="pw_xxxx"></div>
 *        <script src="https://proofwall-app.vercel.app/widget.js" async></script>
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://bqnknssxqrahbdmvmvmh.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_BK9AFgyk17xOoZFRae1E5A_uDY_qagI';
  var AVATAR_COLORS = ['#4F46E5', '#10B981', '#0EA5E9', '#8B5CF6', '#EC4899', '#F59E0B'];

  function headers() {
    var h = { 'apikey': SUPABASE_ANON_KEY, 'Accept': 'application/json' };
    if (SUPABASE_ANON_KEY.indexOf('eyJ') === 0) {
      h['Authorization'] = 'Bearer ' + SUPABASE_ANON_KEY;
    }
    return h;
  }

  function fetchJson(path) {
    return fetch(SUPABASE_URL + '/rest/v1/' + path, { headers: headers() }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/);
    if (!parts.length || !parts[0]) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderHighlight(text, highlight) {
    var safeText = esc(text);
    var h = String(highlight || '').trim();
    if (!h) return safeText;
    var safeH = esc(h);
    var idx = safeText.toLowerCase().indexOf(safeH.toLowerCase());
    if (idx === -1) return safeText;
    return safeText.slice(0, idx) +
      '<mark class="pw-highlight">' + safeText.slice(idx, idx + safeH.length) + '</mark>' +
      safeText.slice(idx + safeH.length);
  }

  function renderStars(rating, starColor) {
    var html = '<div class="pw-stars" aria-label="' + rating + ' out of 5 stars">';
    for (var i = 1; i <= 5; i++) {
      var fill = i <= rating ? starColor : 'rgba(148,163,184,0.35)';
      html += '<svg width="15" height="15" viewBox="0 0 24 24" fill="' + esc(fill) + '" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
    }
    return html + '</div>';
  }

  function renderSource(source) {
    var s = source || 'direct';
    if (s === 'x') {
      return '<span class="pw-source pw-source-x"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg><span>Verified on X</span></span>';
    }
    if (s === 'linkedin') {
      return '<span class="pw-source pw-source-li"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg><span>Verified on LinkedIn</span></span>';
    }
    return '<span class="pw-source pw-source-direct"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Direct</span></span>';
  }

  function buildStyles(isDark, radius, accentColor) {
    var bg = isDark ? '#1E293B' : '#FFFFFF';
    var border = isDark ? 'rgba(255,255,255,0.1)' : '#E2E8F0';
    var text = isDark ? '#F8FAFC' : '#0F172A';
    var muted = isDark ? '#CBD5E1' : '#475569';
    var subtle = isDark ? '#94A3B8' : '#64748B';
    var ctrlBg = isDark ? '#0F172A' : '#F8FAFC';
    var markBg = isDark ? 'rgba(250,204,21,0.24)' : 'rgba(250,204,21,0.34)';
    var markText = isDark ? '#FEF08A' : 'inherit';

    return ':host{all:initial;display:block;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:' + text + ';}' +
      '*{box-sizing:border-box;}' +
      '.pw-wrap{width:100%;line-height:1.55;}' +
      '.pw-summary{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;padding:9px 14px;margin-bottom:14px;border-radius:' + radius + 'px;background:' + bg + ';border:1px solid ' + border + ';color:' + muted + ';font-size:13.5px;}' +
      '.pw-summary strong{color:' + text + ';font-weight:700;}' +
      '.pw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px;}' +
      '.pw-card{background:' + bg + ';border:1px solid ' + border + ';border-radius:' + radius + 'px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;box-shadow:0 1px 2px rgba(15,23,42,0.06);}' +
      '.pw-top{display:flex;align-items:center;justify-content:space-between;gap:8px;}' +
      '.pw-stars{display:inline-flex;align-items:center;gap:3px;}' +
      '.pw-source{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:600;padding:3px 8px;border-radius:999px;white-space:nowrap;}' +
      '.pw-source-direct{background:rgba(16,185,129,0.12);color:#10B981;}' +
      '.pw-source-x{background:rgba(148,163,184,0.14);color:' + text + ';}' +
      '.pw-source-li{background:rgba(14,165,233,0.14);color:#0EA5E9;}' +
      '.pw-quote{margin:0;font-size:15px;line-height:1.6;color:' + muted + ';}' +
      '.pw-highlight{background:' + markBg + ';color:' + markText + ';padding:1px 4px;border-radius:4px;font-weight:600;}' +
      '.pw-author{display:flex;align-items:center;gap:11px;padding-top:4px;}' +
      '.pw-avatar{width:38px;height:38px;border-radius:999px;color:#fff;font-weight:700;font-size:13px;display:grid;place-items:center;flex-shrink:0;}' +
      '.pw-avatar-img{width:38px;height:38px;border-radius:999px;object-fit:cover;flex-shrink:0;border:1px solid ' + border + ';}' +
      '.pw-name{font-weight:600;font-size:14px;color:' + text + ';}' +
      '.pw-role{font-size:12.5px;color:' + subtle + ';}' +
      '.pw-viewport{overflow:hidden;border-radius:' + radius + 'px;width:100%;}' +
      '.pw-track{display:flex;width:100%;transition:transform 0.35s cubic-bezier(0.22,1,0.36,1);}' +
      '.pw-carousel .pw-card{flex:0 0 100%;min-width:0;width:100%;box-shadow:none;}' +
      '.pw-controls{display:flex;align-items:center;justify-content:space-between;margin-top:12px;gap:12px;}' +
      '.pw-nav{width:34px;height:34px;border-radius:999px;border:1px solid ' + border + ';background:' + bg + ';color:' + text + ';display:grid;place-items:center;cursor:pointer;}' +
      '.pw-nav:hover{background:' + ctrlBg + ';}' +
      '.pw-dots{display:flex;align-items:center;gap:6px;}' +
      '.pw-dot{width:8px;height:8px;padding:0;border-radius:999px;border:none;background:' + border + ';cursor:pointer;transition:width 0.2s,background 0.2s;}' +
      '.pw-dot.is-active{width:22px;background:' + accentColor + ';}' +
      '.pw-powered{margin-top:12px;text-align:right;font-size:12px;color:' + subtle + ';}' +
      '.pw-powered a{color:' + accentColor + ';font-weight:700;text-decoration:none;}' +
      '.pw-empty{padding:24px;text-align:center;border:1px dashed ' + border + ';border-radius:' + radius + 'px;color:' + subtle + ';font-size:14px;}';
  }

  function renderIntoShadow(host, wall, items) {
    var shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });
    var isDark = wall.theme === 'dark';
    var radius = Number(wall.border_radius !== undefined ? wall.border_radius : 12);
    var starColor = wall.star_color || '#F59E0B';
    var accentColor = wall.accent_color || '#4F46E5';
    var isPro = wall.plan === 'pro';
    var showBranding = isPro ? wall.show_branding !== false : true;
    var showSummary = wall.show_summary_bar !== false;

    if (!items.length) {
      shadow.innerHTML = '<style>' + buildStyles(isDark, radius, accentColor) + '</style>' +
        '<div class="pw-wrap"><div class="pw-empty">No verified testimonials yet.</div></div>';
      return;
    }

    var sum = items.reduce(function (a, b) { return a + (Number(b.rating) || 5); }, 0);
    var avg = (sum / items.length).toFixed(1);
    var noun = items.length === 1 ? 'verified review' : 'verified reviews';
    var summaryHtml = showSummary
      ? '<div class="pw-summary"><span style="color:' + esc(starColor) + '">★</span><strong>' + avg + '/5</strong><span>average rating from</span><strong>' + items.length + ' ' + noun + '</strong></div>'
      : '';

    var cardsHtml = items.map(function (t, i) {
      var avatarHtml = t.avatar_data
        ? '<img class="pw-avatar-img" src="' + esc(t.avatar_data) + '" alt="' + esc(t.author_name) + '" />'
        : '<div class="pw-avatar" style="background:' + AVATAR_COLORS[i % AVATAR_COLORS.length] + '">' + esc(initials(t.author_name)) + '</div>';
      return '<article class="pw-card">' +
        '<div class="pw-top">' + renderStars(Number(t.rating) || 5, starColor) + renderSource(t.source) + '</div>' +
        '<p class="pw-quote">"' + renderHighlight(t.content, t.highlight_text) + '"</p>' +
        '<div class="pw-author">' + avatarHtml +
          '<div><div class="pw-name">' + esc(t.author_name) + '</div>' +
          '<div class="pw-role">' + esc(t.author_role || '') + '</div></div>' +
        '</div>' +
      '</article>';
    }).join('');

    var brandingHtml = showBranding
      ? '<div class="pw-powered">Verified by <a href="https://proofwall-app.vercel.app" target="_blank" rel="noopener">ProofWall</a></div>'
      : '';

    if (wall.layout === 'carousel') {
      shadow.innerHTML = '<style>' + buildStyles(isDark, radius, accentColor) + '</style>' +
        '<div class="pw-wrap pw-carousel">' +
          summaryHtml +
          '<div class="pw-viewport"><div class="pw-track">' + cardsHtml + '</div></div>' +
          '<div class="pw-controls">' +
            '<button type="button" class="pw-nav pw-prev" aria-label="Previous">&#8249;</button>' +
            '<div class="pw-dots"></div>' +
            '<button type="button" class="pw-nav pw-next" aria-label="Next">&#8250;</button>' +
          '</div>' +
          brandingHtml +
        '</div>';

      var track = shadow.querySelector('.pw-track');
      var dotsWrap = shadow.querySelector('.pw-dots');
      var idx = 0;
      function go(n) {
        idx = (n + items.length) % items.length;
        track.style.transform = 'translateX(-' + (idx * 100) + '%)';
        dotsWrap.querySelectorAll('.pw-dot').forEach(function (d, k) { d.classList.toggle('is-active', k === idx); });
      }
      dotsWrap.innerHTML = items.map(function (_, k) {
        return '<button type="button" class="pw-dot' + (k === 0 ? ' is-active' : '') + '" aria-label="Slide ' + (k + 1) + '"></button>';
      }).join('');
      dotsWrap.querySelectorAll('.pw-dot').forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
      shadow.querySelector('.pw-prev').addEventListener('click', function () { go(idx - 1); });
      shadow.querySelector('.pw-next').addEventListener('click', function () { go(idx + 1); });
    } else {
      shadow.innerHTML = '<style>' + buildStyles(isDark, radius, accentColor) + '</style>' +
        '<div class="pw-wrap">' + summaryHtml + '<div class="pw-grid">' + cardsHtml + '</div>' + brandingHtml + '</div>';
    }
  }

  function mountWidget(el) {
    var wallId = el.getAttribute('data-wall');
    if (!wallId) return;
    Promise.all([
      fetchJson('walls?id=eq.' + encodeURIComponent(wallId) + '&limit=1'),
      fetchJson('testimonials?wall_id=eq.' + encodeURIComponent(wallId) + '&approved=eq.true&order=created_at.desc')
    ]).then(function (res) {
      var wall = (res[0] && res[0][0]) || { id: wallId, theme: 'light', layout: 'grid', plan: 'free', show_branding: true, show_summary_bar: true };
      var items = Array.isArray(res[1]) ? res[1] : [];
      renderIntoShadow(el, wall, items);
    }).catch(function (err) {
      console.warn('ProofWall widget failed to load:', err);
    });
  }

  function init() {
    var targets = document.querySelectorAll('#proofwall-widget, [data-wall]');
    var seen = [];
    targets.forEach(function (el) {
      if (seen.indexOf(el) === -1 && el.getAttribute('data-wall')) {
        seen.push(el);
        mountWidget(el);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
