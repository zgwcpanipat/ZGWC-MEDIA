(function () {
  const cfg = window.PROGRAM_CONFIG || {};

  // Sticky Header & Mobile Quick-Action Bar
  const header = document.getElementById('site-header');
  const stickyBar = document.getElementById('mobile-sticky-bar');
  const regSection = document.getElementById('register');
  let regInView = false;

  function updateStickyUI() {
    if (window.scrollY > 24) header.classList.add('scrolled');
    else header.classList.remove('scrolled');

    if (stickyBar) {
      const modalOpen =
        document.getElementById('confirm-modal')?.classList.contains('open') || false;
      const shouldShow = window.scrollY > 420 && !regInView && !modalOpen;
      stickyBar.classList.toggle('visible', shouldShow);
    }
  }

  if (regSection && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        regInView = entries[0] ? entries[0].isIntersecting : false;
        updateStickyUI();
      },
      { threshold: 0.1 }
    );
    observer.observe(regSection);
  }

  window.addEventListener('scroll', updateStickyUI, { passive: true });

  // Mobile Menu
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      drawer.classList.toggle('open');
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        drawer.classList.remove('open');
      });
    });
  }

  // Dynamic Config Injection
  document.querySelectorAll('[data-monthly-fee]').forEach(function (el) {
    el.textContent = (cfg.currencySymbol || '₹') + (cfg.monthlyFee ?? 500);
  });
  document.querySelectorAll('[data-reg-fee]').forEach(function (el) {
    el.textContent = (cfg.currencySymbol || '₹') + (cfg.registrationFee ?? 0);
  });

  if (cfg.googleFormUrl) {
    const gfWrap = document.getElementById('google-form-link-wrap');
    const gfLink = document.getElementById('google-form-link');
    if (gfWrap && gfLink) {
      gfLink.href = cfg.googleFormUrl;
      gfWrap.style.display = 'block';
    }
  }

  // Countdown Timer to Dec 12, 2026 3:00 PM IST
  const cdWrap = document.getElementById('countdown-wrap');
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');

  function updateCountdown() {
    if (!cdWrap) return;
    const target = new Date(cfg.startDateISO || '2026-12-12T15:00:00+05:30').getTime();
    const diff = target - Date.now();
    if (diff <= 0) {
      cdWrap.style.display = 'none';
      return;
    }
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    cdDays.textContent = String(d).padStart(2, '0');
    cdHours.textContent = String(h).padStart(2, '0');
    cdMins.textContent = String(m).padStart(2, '0');
    cdSecs.textContent = String(s).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // FAQ Accordion
  document.querySelectorAll('.faq-item').forEach(function (item) {
    const btn = item.querySelector('.faq-q');
    btn.addEventListener('click', function () {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(function (i) {
        i.classList.remove('open');
      });
      if (!wasOpen) item.classList.add('open');
    });
  });

  // Form State Management
  const state = {
    branch: 'Panipat',
    attendanceMode: 'Offline (In-Person)',
    experienceLevel: 'Complete Beginner',
    tracks: ['Graphic Design & Visual Communication'],
    devices: ['Smartphone'],
  };

  function syncChipGroup(groupSelector, key, isMulti) {
    const buttons = document.querySelectorAll(groupSelector + ' .chip-btn');
    buttons.forEach(function (btn) {
      const val = btn.getAttribute('data-value');
      const refresh = function () {
        if (isMulti) {
          btn.classList.toggle('active', state[key].includes(val));
        } else {
          btn.classList.toggle('active', state[key] === val);
        }
      };
      refresh();

      btn.addEventListener('click', function () {
        if (isMulti) {
          if (state[key].includes(val)) {
            state[key] = state[key].filter(function (item) {
              return item !== val;
            });
          } else {
            state[key].push(val);
          }
          buttons.forEach(function (b) {
            b.classList.toggle('active', state[key].includes(b.getAttribute('data-value')));
          });
        } else {
          state[key] = val;
          buttons.forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-value') === state[key]);
          });
          if (key === 'branch') {
            const otherWrap = document.getElementById('other-branch-wrap');
            if (otherWrap) {
              otherWrap.style.display = val === 'Other' ? 'block' : 'none';
            }
          }
        }
      });
    });
  }

  syncChipGroup('#branch-chips', 'branch', false);
  syncChipGroup('#mode-chips', 'attendanceMode', false);
  syncChipGroup('#exp-chips', 'experienceLevel', false);
  syncChipGroup('#track-chips', 'tracks', true);
  syncChipGroup('#device-chips', 'devices', true);

  // Branch quick-pick from Requirements section
  document.querySelectorAll('[data-pick-branch]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const b = btn.getAttribute('data-pick-branch');
      state.branch = b;
      document.querySelectorAll('#branch-chips .chip-btn').forEach(function (cb) {
        cb.classList.toggle('active', cb.getAttribute('data-value') === b);
      });
      const otherWrap = document.getElementById('other-branch-wrap');
      if (otherWrap) otherWrap.style.display = b === 'Other' ? 'block' : 'none';
    });
  });

  // Track quick-pick from Curriculum cards
  document.querySelectorAll('[data-pick-track]').forEach(function (link) {
    link.addEventListener('click', function () {
      const t = link.getAttribute('data-pick-track');
      if (!state.tracks.includes(t)) state.tracks.push(t);
      document.querySelectorAll('#track-chips .chip-btn').forEach(function (cb) {
        cb.classList.toggle('active', state.tracks.includes(cb.getAttribute('data-value')));
      });
    });
  });

  // Form Submission
  const regForm = document.getElementById('registration-form');
  const modal = document.getElementById('confirm-modal');
  const closeModal = document.getElementById('modal-close');

  if (closeModal && modal) {
    closeModal.addEventListener('click', function () {
      modal.classList.remove('open');
    });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) modal.classList.remove('open');
    });
  }

  function setError(id, msg) {
    const el = document.getElementById('err-' + id);
    if (el) el.textContent = msg || '';
  }

  if (regForm) {
    regForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const fullName = document.getElementById('fullName').value.trim();
      const ageVal = document.getElementById('age').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const email = document.getElementById('email').value.trim();
      const otherBranch = document.getElementById('otherBranch').value.trim();
      const coordinator = document.getElementById('coordinator').value.trim();
      const motivation = document.getElementById('motivation').value.trim();
      const commit1 = document.getElementById('commit1').checked;
      const commit2 = document.getElementById('commit2').checked;

      let valid = true;
      setError('fullName', '');
      setError('age', '');
      setError('phone', '');
      setError('email', '');
      setError('otherBranch', '');
      setError('tracks', '');
      setError('devices', '');
      setError('consent', '');

      if (!fullName) {
        setError('fullName', 'Please enter your full name.');
        valid = false;
      }
      const ageNum = Number(ageVal);
      if (!ageVal || Number.isNaN(ageNum) || ageNum < (cfg.minAge || 16)) {
        setError('age', 'Minimum age required is ' + (cfg.minAge || 16) + '+ years.');
        valid = false;
      }
      if (!phone || phone.replace(/\D/g, '').length < 10) {
        setError('phone', 'Enter a valid 10+ digit phone / WhatsApp number.');
        valid = false;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('email', 'Enter a valid email address.');
        valid = false;
      }
      if (state.branch === 'Other' && !otherBranch) {
        setError('otherBranch', 'Please enter your church or city name.');
        valid = false;
      }
      if (state.tracks.length === 0) {
        setError('tracks', 'Select at least one media track.');
        valid = false;
      }
      if (state.devices.length === 0) {
        setError('devices', 'Select at least one device you will bring/use.');
        valid = false;
      }
      if (!commit1 || !commit2) {
        setError('consent', 'Please check both commitment and fee boxes above.');
        valid = false;
      }

      if (!valid) return;

      const submitBtn = document.getElementById('submit-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting Registration...';

      let regId = 'KP-2026-' + Math.floor(1000 + Math.random() * 9000);
      let synced = false;

      const payload = {
        fullName,
        age: ageVal,
        phone,
        email,
        branch: state.branch,
        otherBranch,
        coordinator,
        attendanceMode: state.attendanceMode,
        tracks: state.tracks,
        experienceLevel: state.experienceLevel,
        devices: state.devices,
        motivation,
        commitmentAccepted: true,
      };

      if (cfg.googleSheetWebhookUrl) {
        try {
          const res = await fetch(cfg.googleSheetWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (data && data.status === 'success') {
            synced = true;
            if (data.registrationId) regId = data.registrationId;
          }
        } catch (err) {
          // Smooth fallback to WhatsApp coordinator pass
        }
      }

      submitBtn.disabled = false;
      submitBtn.textContent = 'Complete Registration (₹0 Entry)';

      document.getElementById('modal-name').textContent = fullName;
      document.getElementById('modal-reg-id').textContent = 'ID: ' + regId;
      document.getElementById('modal-sync-note').style.display = synced ? 'none' : 'block';

      const branchLabel =
        state.branch === 'Other' ? 'Other (' + otherBranch + ')' : state.branch;
      const waText = [
        '*Kingdom Purpose — Church Media Training Registration*',
        'Reg ID: ' + regId,
        'Name: ' + fullName + ' (Age: ' + ageVal + ')',
        'Phone: ' + phone,
        'Email: ' + email,
        'Branch: ' + branchLabel,
        coordinator ? 'Coordinator: ' + coordinator : null,
        'Mode: ' + state.attendanceMode,
        'Tracks: ' + state.tracks.join(', '),
        'Experience: ' + state.experienceLevel,
        'Devices: ' + state.devices.join(', '),
      ]
        .filter(Boolean)
        .join('\n');

      const waNum = (cfg.enquiries && cfg.enquiries.whatsappNumber) || '919996733689';
      document.getElementById('modal-wa-send').href =
        'https://wa.me/' + waNum + '?text=' + encodeURIComponent(waText);

      modal.classList.add('open');
    });
  }
})();
