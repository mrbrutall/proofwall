(function () {
  'use strict';

  var stageEl = document.getElementById('hero-preview-stage');
  var widgetEl = document.getElementById('hero-live-widget');
  var previewTitleEl = document.getElementById('live-preview-title');
  var themeBtns = document.querySelectorAll('[data-preview-theme]');
  var layoutBtns = document.querySelectorAll('[data-preview-layout]');

  var params = new URLSearchParams(window.location.search);
  var brandParam = (params.get('brand') || '').trim();

  var state = {
    theme: 'light',
    layout: 'grid',
    borderRadius: 12,
    starColor: '#F59E0B',
    showBranding: true
  };

  function buildBrandTestimonials(brand) {
    return [
      {
        id: 'demo_1',
        name: 'Elena Rostova',
        role: 'VP of Growth',
        company: 'MetricFlow',
        rating: 5,
        text: 'Switching to ' + brand + ' cut our onboarding time in half. Our team shipped twice as fast in the very first month.',
        highlight: 'cut our onboarding time in half',
        source: 'linkedin',
        approved: true,
        avatarColor: '#4F46E5'
      },
      {
        id: 'demo_2',
        name: 'Marcus Chen',
        role: 'Founder & CEO',
        company: 'StackPulse',
        rating: 5,
        text: brand + ' is the rare B2B tool that delivers immediate ROI. Support is responsive and the workflow is effortless.',
        highlight: 'delivers immediate ROI',
        source: 'x',
        approved: true,
        avatarColor: '#10B981'
      },
      {
        id: 'demo_3',
        name: 'Sarah Jenkins',
        role: 'Head of Product',
        company: 'CloudHarbor',
        rating: 5,
        text: 'We evaluated four alternatives before picking ' + brand + '. Nothing else came close on reliability and speed.',
        highlight: 'Nothing else came close on reliability and speed.',
        source: 'direct',
        approved: true,
        avatarColor: '#0EA5E9'
      },
      {
        id: 'demo_4',
        name: 'David Lindqvist',
        role: 'Revenue Operations',
        company: 'NordicScale',
        rating: 5,
        text: 'Every stakeholder on our team loves ' + brand + '. It paid for itself within the first week of rollout.',
        highlight: 'paid for itself within the first week',
        source: 'linkedin',
        approved: true,
        avatarColor: '#8B5CF6'
      }
    ];
  }

  function render() {
    var testimonials;
    if (brandParam) {
      if (previewTitleEl) {
        previewTitleEl.innerHTML = '<span class="live-dot"></span>Live Demo for ' + window.ProofWall.escapeHtml(brandParam);
      }
      testimonials = buildBrandTestimonials(brandParam);
    } else {
      testimonials = window.ProofWall.loadData().testimonials;
    }
    stageEl.className = 'live-preview-stage ' + (state.theme === 'dark' ? 'stage-dark' : 'stage-light');
    window.ProofWall.renderWidget(widgetEl, testimonials, state, { limit: 4 });
  }

  themeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.theme = btn.getAttribute('data-preview-theme');
      themeBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      render();
    });
  });

  layoutBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.layout = btn.getAttribute('data-preview-layout');
      layoutBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      render();
    });
  });

  // Legal Modals for Polar Payment Review
  var legalModal = document.getElementById('legal-modal');
  var legalTitle = document.getElementById('legal-modal-title');
  var legalBody = document.getElementById('legal-modal-body');

  var LEGAL_DOCS = {
    terms: {
      title: 'Terms of Service',
      body: '<p><strong>Effective Date:</strong> December 2026</p>' +
        '<p>By accessing or using ProofWall ("Service"), you agree to be bound by these Terms of Service. ProofWall provides testimonial collection forms and embeddable social proof widgets for businesses.</p>' +
        '<p><strong>Subscriptions &amp; Lifetime Licenses:</strong> Paid plans (Pro at $19/month and Founder Lifetime at $49 one-time) are processed securely via Polar. You retain full ownership of all testimonials and data you collect or import.</p>' +
        '<p><strong>Acceptable Use:</strong> You agree not to publish fabricated, defamatory, or unlawful testimonials through ProofWall widgets.</p>' +
        '<p>Questions? Contact <a href="mailto:ercirpan@gmail.com">ercirpan@gmail.com</a>.</p>'
    },
    privacy: {
      title: 'Privacy Policy',
      body: '<p><strong>Effective Date:</strong> December 2026</p>' +
        '<p>ProofWall respects your privacy. Testimonial data and widget configurations created in the Studio are stored locally in your browser via <code>localStorage</code> unless exported by you as JSON.</p>' +
        '<p><strong>Payments:</strong> Billing and checkout are handled by Polar as Merchant of Record. ProofWall does not store your credit card details.</p>' +
        '<p><strong>Contact &amp; Data Requests:</strong> For any privacy or data deletion inquiries, reach out to <a href="mailto:ercirpan@gmail.com">ercirpan@gmail.com</a>.</p>'
    },
    refund: {
      title: '14-Day Refund Policy',
      body: '<p><strong>100% Risk-Free Guarantee:</strong> We want you to love using ProofWall on your website.</p>' +
        '<p>If you are not satisfied with your ProofWall Pro or Founder Lifetime purchase for any reason, you can request a full refund within <strong>14 days</strong> of your original purchase date—no questions asked.</p>' +
        '<p>To request a refund, simply email <a href="mailto:ercirpan@gmail.com">ercirpan@gmail.com</a> with your Polar checkout ID or receipt email.</p>'
    }
  };

  if (legalModal) {
    document.querySelectorAll('[data-legal]').forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        var key = trigger.getAttribute('data-legal');
        var doc = LEGAL_DOCS[key];
        if (!doc) return;
        legalTitle.textContent = doc.title;
        legalBody.innerHTML = doc.body;
        legalModal.classList.add('is-open');
      });
    });

    document.getElementById('legal-modal-close').addEventListener('click', function () {
      legalModal.classList.remove('is-open');
    });

    legalModal.addEventListener('click', function (e) {
      if (e.target === legalModal) legalModal.classList.remove('is-open');
    });
  }

  window.addEventListener('storage', render);
  render();
})();
