(function () {
  'use strict';

  var PW = window.ProofWall;

  var listEl = document.getElementById('testimonial-list');
  var countEl = document.getElementById('testimonial-count');
  var previewStageEl = document.getElementById('studio-preview-stage');
  var previewWidgetEl = document.getElementById('studio-preview-widget');
  var embedCodeEl = document.getElementById('embed-code-output');
  var collectUrlEl = document.getElementById('collect-link-url');

  var modalEl = document.getElementById('testimonial-modal');
  var modalTitleEl = document.getElementById('modal-title');
  var formEl = document.getElementById('testimonial-form');
  var toastEl = document.getElementById('studio-toast');

  var radiusInput = document.getElementById('ctrl-radius');
  var radiusValEl = document.getElementById('ctrl-radius-val');
  var starPickerInput = document.getElementById('ctrl-star-picker');
  var brandingCheckbox = document.getElementById('ctrl-branding');
  var planStatusPill = document.getElementById('plan-status-pill');
  var upgradeBarEl = document.getElementById('studio-upgrade-bar');
  var importInput = document.getElementById('import-json-input');

  var embedMode = 'iframe';

  // Polar Checkout Return Unlock (?checkout_id=...)
  (function checkPolarReturn() {
    var params = new URLSearchParams(window.location.search);
    var checkoutId = params.get('checkout_id');
    if (checkoutId && checkoutId.trim()) {
      PW.unlockPro(checkoutId.trim());
      setTimeout(function () {
        showToast('Pro / Founder access unlocked! Branding toggle enabled.');
      }, 250);
    }
  })();

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function getCollectUrl() {
    var base = window.location.href.replace(/app\.html.*$/, '');
    return base + 'collect.html';
  }

  function getEmbedUrl(cfg) {
    var base = window.location.href.replace(/app\.html.*$/, '');
    var params = new URLSearchParams({
      layout: cfg.layout,
      theme: cfg.theme,
      radius: String(cfg.borderRadius),
      star: cfg.starColor,
      branding: cfg.showBranding ? '1' : '0'
    });
    return base + 'embed.html?' + params.toString();
  }

  function buildEmbedCode(cfg) {
    var url = getEmbedUrl(cfg);
    if (embedMode === 'iframe') {
      var height = cfg.layout === 'carousel' ? '310' : '540';
      return '<iframe\n  src="' + url + '"\n  title="Client Testimonials - ProofWall"\n  style="width:100%;min-height:' + height + 'px;border:none;border-radius:' + cfg.borderRadius + 'px;overflow:hidden;"\n  loading="lazy"\n></iframe>';
    }
    return '<div id="proofwall-widget"></div>\n<script>\n(function(){\n  var f=document.createElement("iframe");\n  f.src="' + url + '";\n  f.style.cssText="width:100%;min-height:' + (cfg.layout === 'carousel' ? '310' : '540') + 'px;border:0;overflow:hidden;";\n  f.loading="lazy";\n  window.addEventListener("message",function(e){if(e.data&&e.data.type==="proofwall:resize")f.style.height=e.data.height+"px";});\n  document.getElementById("proofwall-widget").appendChild(f);\n})();\n</script>';
  }

  function renderTestimonialsList(data) {
    var items = data.testimonials;
    countEl.textContent = items.length + ' total · ' + items.filter(function (t) { return t.approved !== false; }).length + ' visible';

    if (!items.length) {
      listEl.innerHTML = '<div class="pw-empty">No testimonials yet. Click "+ Add Testimonial" or share your collection form.</div>';
      return;
    }

    listEl.innerHTML = items.map(function (t) {
      var isApproved = t.approved !== false;
      return '<div class="t-item' + (isApproved ? '' : ' is-hidden') + '" data-id="' + PW.escapeHtml(t.id) + '">' +
        '<div class="t-item-top">' +
          '<div class="t-item-author">' +
            '<div class="pw-avatar" style="background:' + PW.escapeHtml(t.avatarColor || '#4F46E5') + '">' + PW.escapeHtml(PW.getInitials(t.name)) + '</div>' +
            '<div class="t-item-meta">' +
              '<strong>' + PW.escapeHtml(t.name) + '</strong>' +
              '<span>' + PW.escapeHtml(t.role) + (t.company ? ' · ' + PW.escapeHtml(t.company) : '') + '</span>' +
            '</div>' +
          '</div>' +
          '<span class="status-pill ' + (isApproved ? 'approved' : 'hidden') + '">' + (isApproved ? 'Visible' : 'Hidden') + '</span>' +
        '</div>' +
        '<p class="t-item-quote">"' + PW.escapeHtml(t.text) + '"</p>' +
        '<div class="t-item-footer">' +
          '<span style="font-size:0.78rem;color:#64748B;">' + '★'.repeat(t.rating) + '☆'.repeat(5 - t.rating) + ' · ' + PW.escapeHtml(t.date || '') + '</span>' +
          '<div class="t-item-btns">' +
            '<button type="button" class="icon-btn" data-action="toggle">' + (isApproved ? 'Hide' : 'Approve') + '</button>' +
            '<button type="button" class="icon-btn" data-action="edit">Edit</button>' +
            '<button type="button" class="icon-btn danger" data-action="delete">Delete</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function syncControls(cfg, plan) {
    var isPro = Boolean(plan && plan.proUnlocked);
    document.querySelectorAll('[data-ctrl-layout]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-ctrl-layout') === cfg.layout);
    });
    document.querySelectorAll('[data-ctrl-theme]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-ctrl-theme') === cfg.theme);
    });
    radiusInput.value = cfg.borderRadius;
    radiusValEl.textContent = cfg.borderRadius + 'px';
    starPickerInput.value = cfg.starColor;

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
    var data = PW.loadData();
    var isPro = Boolean(data.plan && data.plan.proUnlocked);
    var cfg = Object.assign({}, data.config, {
      showBranding: isPro ? data.config.showBranding !== false : true
    });
    collectUrlEl.textContent = getCollectUrl();

    renderTestimonialsList(data);
    syncControls(cfg, data.plan);

    previewStageEl.className = 'studio-preview-stage ' + (cfg.theme === 'dark' ? 'stage-dark' : 'stage-light');
    PW.renderWidget(previewWidgetEl, data.testimonials, cfg);
    embedCodeEl.textContent = buildEmbedCode(cfg);
  }

  // Modal Helpers
  function openModal(item) {
    if (item) {
      modalTitleEl.textContent = 'Edit Testimonial';
      formEl.elements.id.value = item.id;
      formEl.elements.name.value = item.name;
      formEl.elements.role.value = item.role;
      formEl.elements.company.value = item.company;
      formEl.elements.rating.value = String(item.rating);
      formEl.elements.source.value = item.source || 'direct';
      formEl.elements.highlight.value = item.highlight || '';
      formEl.elements.text.value = item.text;
    } else {
      modalTitleEl.textContent = 'Add New Testimonial';
      formEl.reset();
      formEl.elements.id.value = '';
      formEl.elements.rating.value = '5';
      formEl.elements.source.value = 'direct';
      formEl.elements.highlight.value = '';
    }
    modalEl.classList.add('is-open');
    formEl.elements.name.focus();
  }

  function closeModal() {
    modalEl.classList.remove('is-open');
  }

  document.getElementById('btn-add-testimonial').addEventListener('click', function () {
    openModal(null);
  });

  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeModal);
  modalEl.addEventListener('click', function (e) {
    if (e.target === modalEl) closeModal();
  });

  formEl.addEventListener('submit', function (e) {
    e.preventDefault();
    var id = formEl.elements.id.value;
    var payload = {
      name: formEl.elements.name.value,
      role: formEl.elements.role.value,
      company: formEl.elements.company.value,
      rating: Number(formEl.elements.rating.value),
      source: formEl.elements.source.value,
      highlight: formEl.elements.highlight.value.trim(),
      text: formEl.elements.text.value
    };
    if (id) {
      PW.updateTestimonial(id, payload);
      showToast('Testimonial updated');
    } else {
      PW.addTestimonial(payload);
      showToast('Testimonial added');
    }
    closeModal();
    renderAll();
  });

  // List Actions
  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var card = btn.closest('.t-item');
    var id = card.getAttribute('data-id');
    var action = btn.getAttribute('data-action');
    var data = PW.loadData();
    var item = data.testimonials.find(function (t) { return t.id === id; });
    if (!item) return;

    if (action === 'toggle') {
      PW.updateTestimonial(id, { approved: item.approved === false });
      renderAll();
    } else if (action === 'edit') {
      openModal(item);
    } else if (action === 'delete') {
      PW.deleteTestimonial(id);
      showToast('Testimonial deleted');
      renderAll();
    }
  });

  // Widget Controls
  document.querySelectorAll('[data-ctrl-layout]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      PW.updateConfig({ layout: btn.getAttribute('data-ctrl-layout') });
      renderAll();
    });
  });

  document.querySelectorAll('[data-ctrl-theme]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      PW.updateConfig({ theme: btn.getAttribute('data-ctrl-theme') });
      renderAll();
    });
  });

  radiusInput.addEventListener('input', function () {
    PW.updateConfig({ borderRadius: Number(radiusInput.value) });
    renderAll();
  });

  document.querySelectorAll('[data-star-color]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      PW.updateConfig({ starColor: btn.getAttribute('data-star-color') });
      renderAll();
    });
  });

  starPickerInput.addEventListener('input', function () {
    PW.updateConfig({ starColor: starPickerInput.value });
    renderAll();
  });

  brandingCheckbox.addEventListener('change', function () {
    PW.updateConfig({ showBranding: brandingCheckbox.checked });
    renderAll();
  });

  // Embed Mode & Copy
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
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      });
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

  // Backup / Restore JSON
  document.getElementById('btn-export-json').addEventListener('click', function () {
    var data = PW.loadData();
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'proofwall-backup-' + new Date().toISOString().slice(0, 10) + '.json';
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
        if (!parsed || !Array.isArray(parsed.testimonials)) {
          throw new Error('Invalid backup format');
        }
        PW.saveData({
          testimonials: parsed.testimonials,
          config: Object.assign({}, PW.DEFAULT_CONFIG, parsed.config || {})
        });
        showToast('Backup restored successfully!');
        renderAll();
      } catch (err) {
        showToast('Invalid JSON backup file');
      }
      importInput.value = '';
    };
    reader.readAsText(file);
  });

  // Sync across tabs (e.g., when collect.html submits a new testimonial)
  window.addEventListener('storage', function (e) {
    if (e.key === PW.STORAGE_KEY) {
      renderAll();
    }
  });

  renderAll();
})();
