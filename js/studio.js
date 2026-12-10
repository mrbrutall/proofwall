(function () {
  'use strict';

  var PW = window.ProofWall;
  var SB = window.ProofWallSupabase;
  var PROD_ORIGIN = 'https://proofwall-app.vercel.app';
  var WALL_ID_KEY = 'proofwall_wall_id';

  var listEl = document.getElementById('testimonial-list');
  var countEl = document.getElementById('testimonial-count');
  var previewStageEl = document.getElementById('studio-preview-stage');
  var previewWidgetEl = document.getElementById('studio-preview-widget');
  var embedCodeEl = document.getElementById('embed-code-output');
  var collectUrlEl = document.getElementById('collect-link-url');
  var topbarCollectLink = document.getElementById('topbar-collect-link');
  var previewCollectBtn = document.getElementById('btn-preview-collect');
  var cloudBadgeEl = document.getElementById('cloud-sync-badge');

  var modalEl = document.getElementById('testimonial-modal');
  var modalTitleEl = document.getElementById('modal-title');
  var formEl = document.getElementById('testimonial-form');
  var toastEl = document.getElementById('studio-toast');

  var radiusInput = document.getElementById('ctrl-radius');
  var radiusValEl = document.getElementById('ctrl-radius-val');
  var starPickerInput = document.getElementById('ctrl-star-picker');
  var brandingCheckbox = document.getElementById('ctrl-branding');
  var summaryCheckbox = document.getElementById('ctrl-summary');
  var planStatusPill = document.getElementById('plan-status-pill');
  var upgradeBarEl = document.getElementById('studio-upgrade-bar');
  var importInput = document.getElementById('import-json-input');

  var avatarInput = document.getElementById('f-avatar');
  var avatarPreview = document.getElementById('f-avatar-preview');
  var avatarClearBtn = document.getElementById('f-avatar-clear');
  var currentAvatarData = '';

  var embedMode = 'script';
  var cloudAvailable = true;

  var state = {
    wallId: '',
    wall: {
      id: '',
      brand_name: 'ProofWall',
      plan: 'free',
      checkout_id: null,
      theme: 'light',
      layout: 'grid',
      accent_color: '#4F46E5',
      border_radius: 12,
      star_color: '#F59E0B',
      show_branding: true,
      show_summary_bar: true
    },
    testimonials: []
  };

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  function setCloudStatus(ok, label) {
    cloudAvailable = ok;
    if (!cloudBadgeEl) return;
    cloudBadgeEl.textContent = label || (ok ? 'Supabase Synced' : 'Local Fallback');
    cloudBadgeEl.style.background = ok ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.18)';
    cloudBadgeEl.style.color = ok ? '#34D399' : '#FBBF24';
  }

  function generateWallId() {
    var chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    var out = 'pw_';
    for (var i = 0; i < 8; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  function resolveWallId() {
    var params = new URLSearchParams(window.location.search);
    var urlWall = (params.get('wall') || '').trim();
    var storedWall = localStorage.getItem(WALL_ID_KEY) || '';
    var wallId = urlWall || storedWall || generateWallId();

    localStorage.setItem(WALL_ID_KEY, wallId);
    if (!urlWall) {
      params.set('wall', wallId);
      var newUrl = window.location.pathname + '?' + params.toString();
      window.history.replaceState({}, '', newUrl);
    }
    return wallId;
  }

  function getCollectUrl() {
    return PROD_ORIGIN + '/collect.html?wall=' + encodeURIComponent(state.wallId);
  }

  function getLocalCollectHref() {
    return 'collect.html?wall=' + encodeURIComponent(state.wallId);
  }

  function getEmbedUrl(cfg) {
    var base = window.location.href.replace(/app\.html.*$/, '');
    var params = new URLSearchParams({
      wall: state.wallId,
      layout: cfg.layout,
      theme: cfg.theme,
      radius: String(cfg.borderRadius),
      star: cfg.starColor,
      branding: cfg.showBranding ? '1' : '0',
      summary: cfg.showSummaryBar ? '1' : '0'
    });
    return base + 'embed.html?' + params.toString();
  }

  function buildEmbedCode(cfg) {
    if (embedMode === 'script') {
      return '<div id="proofwall-widget" data-wall="' + state.wallId + '"></div>\n' +
        '<script src="' + PROD_ORIGIN + '/widget.js" async></script>';
    }
    var url = getEmbedUrl(cfg);
    var height = cfg.layout === 'carousel' ? '340' : '580';
    return '<iframe\n  src="' + url + '"\n  title="Client Testimonials - ProofWall"\n  style="width:100%;min-height:' + height + 'px;border:none;border-radius:' + cfg.borderRadius + 'px;overflow:hidden;"\n  loading="lazy"\n></iframe>';
  }

  function getWidgetConfig() {
    var isPro = state.wall.plan === 'pro';
    return {
      layout: state.wall.layout || 'grid',
      theme: state.wall.theme || 'light',
      borderRadius: Number(state.wall.border_radius !== undefined ? state.wall.border_radius : 12),
      starColor: state.wall.star_color || '#F59E0B',
      showBranding: isPro ? state.wall.show_branding !== false : true,
      showSummaryBar: state.wall.show_summary_bar !== false
    };
  }

  function renderTestimonialsList() {
    var items = state.testimonials;
    var visibleCount = items.filter(function (t) { return t.approved !== false; }).length;
    countEl.textContent = items.length + ' total · ' + visibleCount + ' visible';

    if (!items.length) {
      listEl.innerHTML = '<div class="pw-empty">No testimonials yet. Click "+ Add Testimonial" or share your collection link.</div>';
      return;
    }

    listEl.innerHTML = items.map(function (t, idx) {
      var isApproved = t.approved !== false;
      var authorName = t.author_name || t.name || 'Client';
      var authorRole = t.author_role || (t.role ? (t.role + (t.company ? ' · ' + t.company : '')) : '');
      var content = t.content || t.text || '';
      var avatarHtml = t.avatar_data
        ? '<img class="pw-avatar-img" src="' + PW.escapeHtml(t.avatar_data) + '" alt="' + PW.escapeHtml(authorName) + '" />'
        : '<div class="pw-avatar" style="background:' + PW.escapeHtml(t.avatarColor || '#4F46E5') + '">' + PW.escapeHtml(PW.getInitials(authorName)) + '</div>';
      var dateStr = t.created_at ? String(t.created_at).slice(0, 10) : (t.date || '');

      return '<div class="t-item' + (isApproved ? '' : ' is-hidden') + '" data-id="' + PW.escapeHtml(String(t.id)) + '">' +
        '<div class="t-item-top">' +
          '<div class="t-item-author">' +
            avatarHtml +
            '<div class="t-item-meta">' +
              '<strong>' + PW.escapeHtml(authorName) + '</strong>' +
              '<span>' + PW.escapeHtml(authorRole) + '</span>' +
            '</div>' +
          '</div>' +
          '<span class="status-pill ' + (isApproved ? 'approved' : 'hidden') + '">' + (isApproved ? 'Visible' : 'Hidden') + '</span>' +
        '</div>' +
        '<p class="t-item-quote">"' + PW.escapeHtml(content) + '"</p>' +
        '<div class="t-item-footer">' +
          '<span style="font-size:0.78rem;color:#64748B;">' + '★'.repeat(t.rating) + '☆'.repeat(5 - t.rating) + (dateStr ? ' · ' + PW.escapeHtml(dateStr) : '') + '</span>' +
          '<div class="t-item-btns">' +
            '<button type="button" class="icon-btn" data-action="toggle">' + (isApproved ? 'Hide' : 'Approve') + '</button>' +
            '<button type="button" class="icon-btn" data-action="edit">Edit</button>' +
            '<button type="button" class="icon-btn danger" data-action="delete">Delete</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function syncControls(cfg) {
    var isPro = state.wall.plan === 'pro';
    document.querySelectorAll('[data-ctrl-layout]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-ctrl-layout') === cfg.layout);
    });
    document.querySelectorAll('[data-ctrl-theme]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-ctrl-theme') === cfg.theme);
    });
    radiusInput.value = cfg.borderRadius;
    radiusValEl.textContent = cfg.borderRadius + 'px';
    starPickerInput.value = cfg.starColor;

    if (summaryCheckbox) {
      summaryCheckbox.checked = cfg.showSummaryBar !== false;
    }

    brandingCheckbox.disabled = !isPro;
    brandingCheckbox.checked = isPro ? cfg.showBranding !== false : true;
    if (planStatusPill) {
      planStatusPill.textContent = isPro ? 'Pro / Founder Unlocked' : 'Free Plan (Pro to hide)';
      planStatusPill.className = 'status-pill ' + (isPro ? 'approved' : 'hidden');
    }
    if (upgradeBarEl) {
      upgradeBarEl.style.display = isPro ? 'none' : 'flex';
    }
    document.querySelectorAll('[data-star-color]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-star-color').toLowerCase() === cfg.starColor.toLowerCase());
    });
  }

  function renderAll() {
    var cfg = getWidgetConfig();
    collectUrlEl.textContent = getCollectUrl();
    if (topbarCollectLink) topbarCollectLink.href = getLocalCollectHref();
    if (previewCollectBtn) previewCollectBtn.href = getLocalCollectHref();

    renderTestimonialsList();
    syncControls(cfg);

    previewStageEl.className = 'studio-preview-stage ' + (cfg.theme === 'dark' ? 'stage-dark' : 'stage-light');
    PW.renderWidget(previewWidgetEl, state.testimonials, cfg);
    embedCodeEl.textContent = buildEmbedCode(cfg);
  }

  function syncLocalBackup() {
    PW.saveData({
      testimonials: state.testimonials,
      config: getWidgetConfig(),
      plan: { proUnlocked: state.wall.plan === 'pro', checkoutId: state.wall.checkout_id }
    });
  }

  function patchWall(patch) {
    Object.assign(state.wall, patch);
    syncLocalBackup();
    renderAll();
    if (cloudAvailable) {
      SB.updateWall(state.wallId, patch).catch(function (err) {
        console.warn('Cloud wall update skipped:', err.message);
      });
    }
  }

  function seedDefaultTestimonials(wallId) {
    var samples = PW.DEFAULT_TESTIMONIALS.map(function (t) {
      return {
        wall_id: wallId,
        author_name: t.name,
        author_role: t.role + (t.company ? ' · ' + t.company : ''),
        avatar_data: null,
        rating: t.rating,
        content: t.text,
        highlight_text: t.highlight || null,
        source: t.source || 'direct',
        approved: true
      };
    });
    return Promise.all(samples.map(function (s) { return SB.createTestimonial(s); }));
  }

  function initCloud() {
    state.wallId = resolveWallId();
    var params = new URLSearchParams(window.location.search);
    var checkoutId = (params.get('checkout_id') || '').trim();

    SB.getWall(state.wallId).then(function (wall) {
      if (wall) {
        state.wall = wall;
        return SB.listTestimonials(state.wallId, false).then(function (rows) {
          state.testimonials = rows;
        });
      }
      var newWall = {
        id: state.wallId,
        brand_name: 'ProofWall',
        plan: checkoutId ? 'pro' : 'free',
        checkout_id: checkoutId || null,
        theme: 'light',
        layout: 'grid',
        accent_color: '#4F46E5',
        border_radius: 12,
        star_color: '#F59E0B',
        show_branding: true,
        show_summary_bar: true
      };
      return SB.createWall(newWall).then(function (created) {
        state.wall = created || newWall;
        return seedDefaultTestimonials(state.wallId).then(function (seeded) {
          state.testimonials = seeded;
        });
      });
    }).then(function () {
      if (checkoutId && state.wall.plan !== 'pro') {
        return SB.updateWall(state.wallId, { plan: 'pro', checkout_id: checkoutId }).then(function (updated) {
          if (updated) state.wall = updated;
          else {
            state.wall.plan = 'pro';
            state.wall.checkout_id = checkoutId;
          }
          showToast('Pro / Founder access unlocked & saved to cloud!');
        });
      } else if (checkoutId) {
        showToast('Pro / Founder access active!');
      }
    }).then(function () {
      setCloudStatus(true, 'Supabase Synced');
      syncLocalBackup();
      renderAll();
    }).catch(function (err) {
      console.warn('Supabase unavailable, using localStorage fallback:', err.message);
      setCloudStatus(false, 'Local Fallback');
      var local = PW.loadData();
      state.wall.id = state.wallId;
      state.wall.layout = local.config.layout;
      state.wall.theme = local.config.theme;
      state.wall.border_radius = local.config.borderRadius;
      state.wall.star_color = local.config.starColor;
      state.wall.show_branding = local.config.showBranding;
      state.wall.show_summary_bar = local.config.showSummaryBar !== false;
      if (checkoutId) {
        PW.unlockPro(checkoutId);
        state.wall.plan = 'pro';
        state.wall.checkout_id = checkoutId;
        showToast('Pro / Founder access unlocked!');
      } else if (local.plan && local.plan.proUnlocked) {
        state.wall.plan = 'pro';
      }
      state.testimonials = local.testimonials;
      renderAll();
    });
  }

  // Avatar upload inside modal
  function setAvatarPreview(dataUrl) {
    currentAvatarData = dataUrl || '';
    if (currentAvatarData) {
      avatarPreview.src = currentAvatarData;
      avatarPreview.style.display = 'block';
      avatarClearBtn.style.display = 'inline-block';
    } else {
      avatarPreview.src = '';
      avatarPreview.style.display = 'none';
      avatarClearBtn.style.display = 'none';
      avatarInput.value = '';
    }
  }

  if (avatarInput) {
    avatarInput.addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;
      SB.compressAvatarFile(file).then(function (dataUrl) {
        setAvatarPreview(dataUrl);
      }).catch(function (err) {
        showToast(err.message);
      });
    });
  }

  if (avatarClearBtn) {
    avatarClearBtn.addEventListener('click', function () {
      setAvatarPreview('');
    });
  }

  function openModal(item) {
    if (item) {
      modalTitleEl.textContent = 'Edit Testimonial';
      formEl.elements.id.value = item.id;
      formEl.elements.name.value = item.author_name || item.name || '';
      var roleParts = (item.author_role || '').split(' · ');
      formEl.elements.role.value = item.role || roleParts[0] || '';
      formEl.elements.company.value = item.company || roleParts[1] || '';
      formEl.elements.rating.value = String(item.rating || 5);
      formEl.elements.source.value = item.source || 'direct';
      formEl.elements.highlight.value = item.highlight_text || item.highlight || '';
      formEl.elements.text.value = item.content || item.text || '';
      setAvatarPreview(item.avatar_data || '');
    } else {
      modalTitleEl.textContent = 'Add New Testimonial';
      formEl.reset();
      formEl.elements.id.value = '';
      formEl.elements.rating.value = '5';
      formEl.elements.source.value = 'direct';
      formEl.elements.highlight.value = '';
      setAvatarPreview('');
    }
    modalEl.classList.add('is-open');
    formEl.elements.name.focus();
  }

  function closeModal() {
    modalEl.classList.remove('is-open');
  }

  document.getElementById('btn-add-testimonial').addEventListener('click', function () { openModal(null); });
  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeModal);
  modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeModal(); });

  formEl.addEventListener('submit', function (e) {
    e.preventDefault();
    var id = formEl.elements.id.value;
    var roleLine = formEl.elements.role.value.trim() +
      (formEl.elements.company.value.trim() ? ' · ' + formEl.elements.company.value.trim() : '');

    var dbPayload = {
      wall_id: state.wallId,
      author_name: formEl.elements.name.value.trim(),
      author_role: roleLine,
      avatar_data: currentAvatarData || null,
      rating: Number(formEl.elements.rating.value),
      source: formEl.elements.source.value,
      highlight_text: formEl.elements.highlight.value.trim() || null,
      content: formEl.elements.text.value.trim()
    };

    if (id) {
      var idx = state.testimonials.findIndex(function (t) { return String(t.id) === String(id); });
      if (idx !== -1) Object.assign(state.testimonials[idx], dbPayload);
      renderAll();
      closeModal();
      if (cloudAvailable) {
        SB.updateTestimonial(id, dbPayload).then(function () {
          showToast('Testimonial updated in cloud');
        }).catch(function () { showToast('Updated locally'); });
      } else {
        syncLocalBackup();
        showToast('Testimonial updated');
      }
    } else {
      closeModal();
      if (cloudAvailable) {
        SB.createTestimonial(dbPayload).then(function (created) {
          state.testimonials.unshift(created);
          syncLocalBackup();
          renderAll();
          showToast('Testimonial saved to cloud');
        }).catch(function () {
          dbPayload.id = 'local_' + Date.now();
          state.testimonials.unshift(dbPayload);
          syncLocalBackup();
          renderAll();
          showToast('Saved locally');
        });
      } else {
        dbPayload.id = 'local_' + Date.now();
        state.testimonials.unshift(dbPayload);
        syncLocalBackup();
        renderAll();
        showToast('Testimonial added');
      }
    }
  });

  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var id = btn.closest('.t-item').getAttribute('data-id');
    var action = btn.getAttribute('data-action');
    var item = state.testimonials.find(function (t) { return String(t.id) === String(id); });
    if (!item) return;

    if (action === 'toggle') {
      var nextApproved = item.approved === false;
      item.approved = nextApproved;
      renderAll();
      if (cloudAvailable) {
        SB.updateTestimonial(id, { approved: nextApproved }).catch(function () {});
      } else {
        syncLocalBackup();
      }
    } else if (action === 'edit') {
      openModal(item);
    } else if (action === 'delete') {
      state.testimonials = state.testimonials.filter(function (t) { return String(t.id) !== String(id); });
      renderAll();
      if (cloudAvailable) {
        SB.deleteTestimonial(id).then(function () {
          showToast('Testimonial deleted');
        }).catch(function () {});
      } else {
        syncLocalBackup();
        showToast('Testimonial deleted');
      }
    }
  });

  document.querySelectorAll('[data-ctrl-layout]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      patchWall({ layout: btn.getAttribute('data-ctrl-layout') });
    });
  });

  document.querySelectorAll('[data-ctrl-theme]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      patchWall({ theme: btn.getAttribute('data-ctrl-theme') });
    });
  });

  radiusInput.addEventListener('input', function () {
    patchWall({ border_radius: Number(radiusInput.value) });
  });

  document.querySelectorAll('[data-star-color]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      patchWall({ star_color: btn.getAttribute('data-star-color') });
    });
  });

  starPickerInput.addEventListener('input', function () {
    patchWall({ star_color: starPickerInput.value });
  });

  brandingCheckbox.addEventListener('change', function () {
    patchWall({ show_branding: brandingCheckbox.checked });
  });

  if (summaryCheckbox) {
    summaryCheckbox.addEventListener('change', function () {
      patchWall({ show_summary_bar: summaryCheckbox.checked });
    });
  }

  document.querySelectorAll('[data-embed-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      embedMode = btn.getAttribute('data-embed-mode');
      document.querySelectorAll('[data-embed-mode]').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
      });
      renderAll();
    });
  });

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(successMsg); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(successMsg);
    }
  }

  document.getElementById('btn-copy-embed').addEventListener('click', function () {
    copyText(embedCodeEl.textContent, 'Embed code copied to clipboard!');
  });

  document.getElementById('btn-copy-collect').addEventListener('click', function () {
    copyText(getCollectUrl(), 'Collection link copied!');
  });

  document.getElementById('btn-export-json').addEventListener('click', function () {
    var payload = { wall: state.wall, testimonials: state.testimonials };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'proofwall-backup-' + state.wallId + '.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported');
  });

  document.getElementById('btn-import-json').addEventListener('click', function () {
    importInput.click();
  });

  importInput.addEventListener('change', function (e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      try {
        var parsed = JSON.parse(ev.target.result);
        if (!parsed || !Array.isArray(parsed.testimonials)) throw new Error('Invalid');
        state.testimonials = parsed.testimonials;
        syncLocalBackup();
        renderAll();
        showToast('Backup restored!');
      } catch (err) {
        showToast('Invalid JSON backup file');
      }
      importInput.value = '';
    };
    reader.readAsText(file);
  });

  initCloud();
})();
