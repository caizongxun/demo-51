/* ==========================================================================
   SORAIA BATHHOUSE — Interactive Sanctuary Engine
   - Persistent 3-theme switcher (limestone / hinoki / basalt)
   - Mobile accessible drawer
   - Bespoke Ritual & Tension Matcher -> live prescription & pricing -> Booking handoff
   - 3-Step Thermal Circuit interactive guide
   - Validated Sanctuary Appointment Desk issuing SR-XXXX confirmation code
   ========================================================================== */

(function () {
  'use strict';

  var THEME_KEY = 'soraia_theme';

  /* ---------- 1. Persistent Themes ---------- */
  function applyTheme(name) {
    var valid = name === 'hinoki' || name === 'basalt' ? name : 'limestone';
    document.documentElement.setAttribute('data-theme', valid);
    try { localStorage.setItem(THEME_KEY, valid); } catch (e) {}
    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-set') === valid ? 'true' : 'false');
    });
  }

  function initThemes() {
    var saved = 'limestone';
    try { saved = localStorage.getItem(THEME_KEY) || 'limestone'; } catch (e) {}
    applyTheme(saved);
    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-theme-set]');
      if (!btn) return;
      applyTheme(btn.getAttribute('data-theme-set'));
    });
  }

  /* ---------- 2. Mobile Drawer ---------- */
  function initDrawer() {
    var toggle = document.getElementById('menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    var closeBtn = document.getElementById('drawer-close');
    if (!toggle || !drawer || !closeBtn) return;

    function close() {
      drawer.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    toggle.addEventListener('click', function () {
      drawer.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    });
    closeBtn.addEventListener('click', close);
    drawer.addEventListener('click', function (ev) {
      if (ev.target === drawer || ev.target.closest('.nav-link')) close();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && drawer.classList.contains('is-open')) {
        close();
        toggle.focus();
      }
    });
  }

  /* ---------- 3. Bespoke Ritual & Tension Matcher ---------- */
  var BASE_PRICES = { 60: 145, 90: 205, 120: 265 };
  var OIL_LABELS = {
    hinoki: 'Hinoki & Atlas Cedarwood',
    bergamot: 'Bergamot & Bitter Orange Neroli',
    lavender: 'Wild Highland Lavender & Vetiver',
    unscented: 'Cold-Pressed Unscented Jojoba'
  };

  var currentPrescription = {
    title: 'Balanced Botanical Swedish Ritual',
    duration: 90,
    pressure: 'Medium Balanced',
    oil: OIL_LABELS.hinoki,
    zones: ['Neck & Shoulders'],
    total: 205
  };

  function initMatcher() {
    var state = {
      zones: ['neck'],
      pressure: 'medium',
      duration: 90,
      oil: 'hinoki',
      morningRate: false,
      enhancements: {
        stones: false,
        guasha: false,
        soak: false,
        scalp: false
      }
    };

    var ZONE_NAMES = {
      neck: 'Neck & Shoulders',
      back: 'Lower Back & Hips',
      feet: 'Feet & Calves',
      nervous: 'Full Nervous System'
    };

    var PRESSURE_INFO = {
      light: { label: 'Feather-Light Lymphatic', title: 'Restorative Lymphatic Calm Ritual', note: 'Slow rhythmic sweeping strokes to quiet cortisol and encourage lymphatic drainage.' },
      medium: { label: 'Balanced Swedish', title: 'Soraia Signature Botanical Ritual', note: 'Long, grounded forearm glides paired with warm linen compression to unwind daily tension.' },
      deep: { label: 'Deep Myofascial', title: 'Deep Myofascial & Trigger-Point Release', note: 'Slow sustained elbow and knuckle work targeting entrenched fascia along your chosen focus zones.' }
    };

    var ENHANCE_PRICES = { stones: 35, guasha: 45, soak: 40, scalp: 30 };

    function renderPrescription() {
      var pInfo = PRESSURE_INFO[state.pressure] || PRESSURE_INFO.medium;
      var base = BASE_PRICES[state.duration] || 205;
      var extras = 0;
      var extraNames = [];

      Object.keys(ENHANCE_PRICES).forEach(function (k) {
        if (state.enhancements[k]) {
          extras += ENHANCE_PRICES[k];
          if (k === 'stones') extraNames.push('Warm Basalt Stones');
          if (k === 'guasha') extraNames.push('Gua Sha Facial');
          if (k === 'soak') extraNames.push('Private Mineral Soak');
          if (k === 'scalp') extraNames.push('Herbal Scalp Steam');
        }
      });

      var subtotal = base + extras;
      var savings = state.morningRate ? Math.round(subtotal * 0.10) : 0;
      var total = subtotal - savings;

      var warmup = Math.round(state.duration * 0.2);
      var focusMin = Math.round(state.duration * 0.6);
      var finishMin = state.duration - warmup - focusMin;

      var zoneList = state.zones.map(function (z) { return ZONE_NAMES[z]; });
      var oilName = OIL_LABELS[state.oil] || OIL_LABELS.hinoki;

      currentPrescription = {
        title: pInfo.title,
        duration: state.duration,
        pressure: pInfo.label,
        oil: oilName,
        zones: zoneList,
        extras: extraNames,
        total: total
      };

      var setTxt = function (id, val) {
        var el = document.getElementById(id);
        if (el) el.textContent = val;
      };

      setTxt('rx-title', pInfo.title);
      setTxt('rx-note', pInfo.note + ' Focus: ' + zoneList.join(', ') + '.');
      setTxt('rx-oil', oilName);
      setTxt('rx-p1', warmup + ' min');
      setTxt('rx-p2', focusMin + ' min');
      setTxt('rx-p3', finishMin + ' min');
      setTxt('rx-base', '$' + base);
      setTxt('rx-extras', '$' + extras);
      setTxt('rx-total', '$' + total);

      var savRow = document.getElementById('rx-savings-row');
      if (savRow) {
        savRow.style.display = savings > 0 ? 'flex' : 'none';
        setTxt('rx-savings', '-$' + savings);
      }
      updateBookingBanner();
    }

    document.querySelectorAll('[data-zone]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var z = btn.getAttribute('data-zone');
        var idx = state.zones.indexOf(z);
        if (idx === -1) {
          state.zones.push(z);
        } else if (state.zones.length > 1) {
          state.zones.splice(idx, 1);
        }
        document.querySelectorAll('[data-zone]').forEach(function (b) {
          b.setAttribute('aria-pressed', state.zones.indexOf(b.getAttribute('data-zone')) !== -1 ? 'true' : 'false');
        });
        renderPrescription();
      });
    });

    document.querySelectorAll('[data-pressure]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.pressure = btn.getAttribute('data-pressure');
        document.querySelectorAll('[data-pressure]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderPrescription();
      });
    });

    document.querySelectorAll('[data-duration]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.duration = parseInt(btn.getAttribute('data-duration'), 10) || 90;
        document.querySelectorAll('[data-duration]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderPrescription();
      });
    });

    var oilSel = document.getElementById('matcher-oil');
    if (oilSel) {
      oilSel.addEventListener('change', function () {
        state.oil = oilSel.value;
        renderPrescription();
      });
    }

    ['stones', 'guasha', 'soak', 'scalp'].forEach(function (k) {
      var cb = document.getElementById('enh-' + k);
      if (cb) {
        cb.addEventListener('change', function () {
          state.enhancements[k] = cb.checked;
          renderPrescription();
        });
      }
    });

    var morningCb = document.getElementById('enh-morning');
    if (morningCb) {
      morningCb.addEventListener('change', function () {
        state.morningRate = morningCb.checked;
        renderPrescription();
      });
    }

    var applyBtn = document.getElementById('apply-rx-btn');
    if (applyBtn) {
      applyBtn.addEventListener('click', function () {
        updateBookingBanner();
        var sec = document.getElementById('reserve');
        if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      });
    }

    renderPrescription();
  }

  function updateBookingBanner() {
    var box = document.getElementById('applied-rx-summary');
    var totalOut = document.getElementById('book-est-total');
    if (box) {
      var ext = currentPrescription.extras && currentPrescription.extras.length
        ? ' + ' + currentPrescription.extras.join(', ')
        : '';
      box.textContent =
        currentPrescription.title + ' (' + currentPrescription.duration + ' min · ' +
        currentPrescription.pressure + ') · Oil: ' + currentPrescription.oil + ext;
    }
    if (totalOut) {
      totalOut.textContent = '$' + currentPrescription.total;
    }
  }

  /* ---------- 4. Thermal Circuit Stepper ---------- */
  var CIRCUIT_STEPS = {
    soak: {
      title: '01 · Warm Mineral Soak',
      desc: 'Begin in our magnesium-rich limestone bath heated to a steady 39°C. Fifteen quiet minutes dilate peripheral vessels and soften surface muscle guarding before bodywork begins.',
      temp: '39°C / 102°F',
      time: '15 Minutes',
      breath: '4s inhale · 6s exhale',
      benefit: 'Vascular warmth & calm'
    },
    sauna: {
      title: '02 · Slatted Hinoki Dry Sauna',
      desc: 'Gentle radiant heat over aromatic Japanese cypress slats encourages deep perspiration and endorphin release without harsh steam fatigue.',
      temp: '82°C / 180°F',
      time: '12 Minutes',
      breath: 'Slow nasal cadence',
      benefit: 'Deep muscular release'
    },
    plunge: {
      title: '03 · Cool Plunge & Herbal Tea Rest',
      desc: 'Brief 45-second immersion in our 11°C mineral trough followed by ten unhurried minutes in the limestone lounge with roasted barley and chamomile infusion.',
      temp: '11°C / 52°F',
      time: '10 Minutes',
      breath: 'Steady unhurried exhale',
      benefit: 'Nervous system reset'
    }
  };

  function initCircuit() {
    var tabs = document.querySelectorAll('[data-circuit-step]');
    if (!tabs.length) return;

    function showStep(key) {
      var s = CIRCUIT_STEPS[key] || CIRCUIT_STEPS.soak;
      var setTxt = function (id, val) {
        var el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      setTxt('cir-title', s.title);
      setTxt('cir-desc', s.desc);
      setTxt('cir-temp', s.temp);
      setTxt('cir-time', s.time);
      setTxt('cir-breath', s.breath);
      setTxt('cir-benefit', s.benefit);

      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', t.getAttribute('data-circuit-step') === key ? 'true' : 'false');
      });
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        showStep(t.getAttribute('data-circuit-step'));
      });
    });
    showStep('soak');
  }

  /* ---------- 5. Sanctuary Appointment Desk ---------- */
  function initBookingForm() {
    var form = document.getElementById('sanctuary-booking-form');
    if (!form) return;

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var nameEl = document.getElementById('book-name');
      var emailEl = document.getElementById('book-email');
      var dateEl = document.getElementById('book-date');
      var slotEl = document.getElementById('book-slot');
      var errEl = document.getElementById('book-error');
      var confBox = document.getElementById('book-confirmation');

      var gName = nameEl ? nameEl.value.trim() : '';
      var gEmail = emailEl ? emailEl.value.trim() : '';
      var gDate = dateEl ? dateEl.value.trim() : '';
      var gSlot = slotEl ? slotEl.options[slotEl.selectedIndex].text : 'Morning Quiet';

      if (gName.length < 2) {
        if (errEl) errEl.textContent = 'Please enter your full name to reserve a suite.';
        if (nameEl) nameEl.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gEmail)) {
        if (errEl) errEl.textContent = 'Please provide a valid email address for confirmation.';
        if (emailEl) emailEl.focus();
        return;
      }
      if (!gDate) {
        if (errEl) errEl.textContent = 'Please select your preferred date.';
        if (dateEl) dateEl.focus();
        return;
      }
      if (errEl) errEl.textContent = '';

      var codeNum = 1000 + ((gName.length * 421 + gDate.length * 173 + Date.now()) % 8999);
      var code = 'SR-' + codeNum;

      var codeEl = document.getElementById('conf-code');
      var detEl = document.getElementById('conf-details');
      if (codeEl) codeEl.textContent = code;
      if (detEl) {
        detEl.textContent =
          'Reserved for ' + gName + ' (' + gEmail + ') on ' + gDate + ' · ' + gSlot +
          ' — ' + currentPrescription.title + ' (' + currentPrescription.duration + ' min, Est. $' +
          currentPrescription.total + '). Arrive 20 minutes early for complimentary mineral soaking.';
      }
      if (confBox) {
        confBox.classList.add('is-visible');
        confBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemes();
    initDrawer();
    initMatcher();
    initCircuit();
    initBookingForm();
  });
})();
