(() => {
  'use strict';

  /* ---------- Sticky Header Shadow ---------- */
  const header = document.getElementById('siteHeader');
  const handleScroll = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ---------- Mobile Menu Toggle ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  menuToggle?.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Segment Tabs (Residential vs Industrial) ---------- */
  const segmentTabs = document.querySelectorAll('.segment-tab');
  const segmentPanels = document.querySelectorAll('.segment-panel');

  function activateSegment(segment) {
    segmentTabs.forEach((tab) => {
      const active = tab.dataset.segment === segment;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    segmentPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `panel-${segment}`);
    });
  }

  segmentTabs.forEach((tab) => {
    tab.addEventListener('click', () => activateSegment(tab.dataset.segment));
  });

  // Hero quick-router buttons
  document.querySelectorAll('[data-jump-segment]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const seg = btn.dataset.jumpSegment;
      activateSegment(seg);
      setCalcMode(seg);
      document.getElementById('giai-phap')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ---------- Interactive Solar Savings Calculator ---------- */
  const CALC_CONFIG = {
    industrial: {
      label: 'Nhà máy / Nhà xưởng',
      min: 20,
      max: 1000,
      step: 10,
      defaultValue: 150,
      presets: [30, 80, 150, 300, 600],
      // Reference blended tariff ~2.900 VND/kWh, solar offset daytime 43%-60%, ~120 kWh/kWp/mo, ~5.2 m2/kWp
      minOffset: 0.43,
      maxOffset: 0.60,
      kwpPerMillion: 1.32,
      m2PerKwp: 5.2,
    },
    residential: {
      label: 'Hộ gia đình',
      min: 1,
      max: 20,
      step: 0.5,
      defaultValue: 4,
      presets: [2, 3.5, 5, 8, 12],
      // Reference upper-tier residential tariff ~3.000 VND/kWh, daytime offset 48%-68%, ~115 kWh/kWp/mo, ~5.5 m2/kWp
      minOffset: 0.48,
      maxOffset: 0.68,
      kwpPerMillion: 1.48,
      m2PerKwp: 5.5,
    },
  };

  let currentCalcMode = 'industrial';

  const modeBtns = document.querySelectorAll('[data-calc-mode]');
  const billSlider = document.getElementById('billSlider');
  const billValueEl = document.getElementById('billValue');
  const sliderMinLabel = document.getElementById('sliderMinLabel');
  const sliderMaxLabel = document.getElementById('sliderMaxLabel');
  const calcPresets = document.getElementById('calcPresets');
  const monthlySavingsEl = document.getElementById('monthlySavings');
  const yearlySavingsEl = document.getElementById('yearlySavings');
  const suggestedCapacityEl = document.getElementById('suggestedCapacity');
  const roofAreaEl = document.getElementById('roofArea');
  const offsetRateEl = document.getElementById('offsetRate');
  const calcCtaBtn = document.getElementById('calcCtaBtn');

  const formatVN = (num, maxDecimals = 0) =>
    new Intl.NumberFormat('vi-VN', { maximumFractionDigits: maxDecimals }).format(num);

  function formatMoneyMillion(million) {
    if (million >= 1000) {
      return `${formatVN(million / 1000, 2)} tỷ`;
    }
    if (million >= 10) {
      return `${formatVN(Math.round(million))} triệu`;
    }
    return `${formatVN(million, 1)} triệu`;
  }

  function renderPresets(cfg) {
    calcPresets.innerHTML = '';
    cfg.presets.forEach((val) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-pill';
      btn.textContent = formatMoneyMillion(val);
      btn.addEventListener('click', () => {
        billSlider.value = String(val);
        updateCalculator();
      });
      calcPresets.appendChild(btn);
    });
  }

  function updateCalculator() {
    const cfg = CALC_CONFIG[currentCalcMode];
    const bill = parseFloat(billSlider.value);

    billValueEl.textContent = `${formatMoneyMillion(bill)}/tháng`;

    const lowSave = bill * cfg.minOffset;
    const highSave = bill * cfg.maxOffset;
    monthlySavingsEl.textContent = `${formatMoneyMillion(lowSave)} – ${formatMoneyMillion(highSave)}`;
    yearlySavingsEl.textContent = `Tương đương khoảng ${formatMoneyMillion(lowSave * 12)} – ${formatMoneyMillion(highSave * 12)} / năm`;

    const kwpLow = Math.max(3, Math.round(bill * cfg.kwpPerMillion * 0.88));
    const kwpHigh = Math.max(kwpLow + 1, Math.round(bill * cfg.kwpPerMillion * 1.12));
    suggestedCapacityEl.textContent = `~${formatVN(kwpLow)} – ${formatVN(kwpHigh)} kWp`;

    const areaLow = Math.round(kwpLow * cfg.m2PerKwp);
    const areaHigh = Math.round(kwpHigh * cfg.m2PerKwp);
    roofAreaEl.textContent = `~${formatVN(areaLow)} – ${formatVN(areaHigh)} m²`;

    offsetRateEl.textContent = `${Math.round(cfg.minOffset * 100)}% – ${Math.round(cfg.maxOffset * 100)}%`;
  }

  function setCalcMode(mode) {
    if (!CALC_CONFIG[mode]) return;
    currentCalcMode = mode;
    const cfg = CALC_CONFIG[mode];

    modeBtns.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.calcMode === mode);
    });

    billSlider.min = String(cfg.min);
    billSlider.max = String(cfg.max);
    billSlider.step = String(cfg.step);
    billSlider.value = String(cfg.defaultValue);

    sliderMinLabel.textContent = formatMoneyMillion(cfg.min);
    sliderMaxLabel.textContent = formatMoneyMillion(cfg.max);

    renderPresets(cfg);
    updateCalculator();
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setCalcMode(btn.dataset.calcMode));
  });

  billSlider?.addEventListener('input', updateCalculator);

  document.querySelectorAll('[data-sync-calc]').forEach((link) => {
    link.addEventListener('click', () => {
      setCalcMode(link.dataset.syncCalc);
    });
  });

  setCalcMode('industrial');

  /* ---------- Prefill Contact Form ---------- */
  const segmentSelect = document.getElementById('segment');
  const billInput = document.getElementById('billInput');
  const notesInput = document.getElementById('notes');

  function prefillAndScroll(segmentLabel, billText = '', noteText = '') {
    if (segmentSelect && segmentLabel) segmentSelect.value = segmentLabel;
    if (billInput && billText) billInput.value = billText;
    if (notesInput && noteText) notesInput.value = noteText;
    document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => document.getElementById('fullName')?.focus({ preventScroll: true }), 450);
  }

  document.querySelectorAll('[data-prefill-segment]').forEach((btn) => {
    btn.addEventListener('click', () => {
      prefillAndScroll(btn.dataset.prefillSegment);
    });
  });

  calcCtaBtn?.addEventListener('click', () => {
    const cfg = CALC_CONFIG[currentCalcMode];
    const billText = billValueEl.textContent;
    const capText = suggestedCapacityEl.textContent;
    const areaText = roofAreaEl.textContent;
    prefillAndScroll(
      cfg.label,
      billText,
      `Tham khảo từ công cụ dự toán: công suất gợi ý ${capText}, diện tích mái ước tính ${areaText}. Nhờ kỹ sư Trường Phúc Solar tư vấn chi tiết.`
    );
  });

  /* ---------- Lead Form Handling (FormSubmit AJAX -> Gmail + Zalo backup) ---------- */
  const leadForm = document.getElementById('leadForm');
  const leadSubmitBtn = document.getElementById('leadSubmitBtn');
  const formFeedback = document.getElementById('formFeedback');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackSummary = document.getElementById('feedbackSummary');
  const copyRequestBtn = document.getElementById('copyRequestBtn');
  const FORMSUBMIT_AJAX_URL = 'https://formsubmit.co/ajax/54dfa5c2a114a0a0e89045135eacf17b';
  let latestSummaryText = '';

  leadForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fullName = document.getElementById('fullName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const segment = segmentSelect.value;
    const bill = billInput.value.trim() || 'Chưa cung cấp';
    const location = document.getElementById('location').value.trim() || 'Chưa cung cấp';
    const notes = notesInput.value.trim() || 'Không có';
    const honey = leadForm.querySelector('[name="_honey"]')?.value || '';

    if (honey) return; // Anti-spam honeypot

    if (!fullName || !phone) {
      alert('Vui lòng nhập đầy đủ Họ tên và Số điện thoại để Trường Phúc Solar có thể liên hệ lại.');
      if (!fullName) document.getElementById('fullName').focus();
      else document.getElementById('phone').focus();
      return;
    }

    latestSummaryText =
      `Đăng ký khảo sát điện mặt trời áp mái - Trường Phúc Solar\n` +
      `- Họ tên: ${fullName}\n` +
      `- SĐT/Zalo: ${phone}\n` +
      `- Nhu cầu: ${segment}\n` +
      `- Tiền điện TB/tháng: ${bill}\n` +
      `- Khu vực: ${location}\n` +
      `- Ghi chú: ${notes}`;

    const originalBtnText = leadSubmitBtn.textContent;
    leadSubmitBtn.disabled = true;
    leadSubmitBtn.textContent = 'Đang gửi yêu cầu...';
    formFeedback.classList.remove('is-visible');

    try {
      const formData = new FormData();
      formData.append('_subject', `[Trường Phúc Solar] Yêu cầu khảo sát từ ${fullName} (${segment})`);
      formData.append('_template', 'table');
      formData.append('_captcha', 'false');
      formData.append('Họ và tên', fullName);
      formData.append('Số điện thoại / Zalo', phone);
      formData.append('Nhu cầu lắp đặt', segment);
      formData.append('Tiền điện TB/tháng', bill);
      formData.append('Địa chỉ / Tỉnh thành', location);
      formData.append('Ghi chú', notes);
      formData.append('Thời gian gửi', new Date().toLocaleString('vi-VN'));

      const response = await fetch(FORMSUBMIT_AJAX_URL, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      const msg = String(data.message || '').toLowerCase();

      if (response.ok && (data.success === true || data.success === 'true')) {
        feedbackTitle.textContent = 'Đã gửi yêu cầu thành công!';
        feedbackSummary.textContent =
          `Cảm ơn ${fullName}! Thông tin khảo sát đã được gửi đến Trường Phúc Solar. Kỹ sư sẽ liên hệ qua số ${phone} sớm nhất — hoặc bạn có thể nhắn Zalo/gọi ngay 0903 109 685 nếu cần tư vấn gấp.`;
        leadForm.reset();
      } else if (msg.includes('activate') || msg.includes('confirm')) {
        feedbackTitle.textContent = 'Cần xác nhận kích hoạt lần đầu';
        feedbackSummary.textContent =
          `Hệ thống FormSubmit đã gửi email kích hoạt về hộp thư nhận đơn. Chủ trang vui lòng mở email và bấm "Activate Form" một lần duy nhất để các đơn sau tự động vào Gmail. Hiện bạn vẫn có thể sao chép nội dung bên dưới gửi qua Zalo 0903 109 685.`;
      } else {
        throw new Error(data.message || 'Gửi yêu cầu chưa thành công');
      }
    } catch {
      feedbackTitle.textContent = 'Chưa gửi tự động được — vui lòng gửi qua Zalo';
      feedbackSummary.textContent =
        `Kết nối gửi email đang tạm gián đoạn. Bạn hãy bấm "Sao chép nội dung gửi Zalo" rồi gửi qua Zalo/Hotline 0903 109 685 để Trường Phúc Solar hỗ trợ ngay nhé!`;
    } finally {
      leadSubmitBtn.disabled = false;
      leadSubmitBtn.textContent = originalBtnText;
      formFeedback.classList.add('is-visible');
      formFeedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  copyRequestBtn?.addEventListener('click', async () => {
    if (!latestSummaryText) return;
    try {
      await navigator.clipboard.writeText(latestSummaryText);
      const original = copyRequestBtn.textContent;
      copyRequestBtn.textContent = 'Đã sao chép ✓';
      setTimeout(() => (copyRequestBtn.textContent = original), 2200);
    } catch {
      window.prompt('Sao chép nội dung bên dưới để gửi Zalo 0903 109 685:', latestSummaryText);
    }
  });

  /* ---------- FAQ Accordion ---------- */
  const faqItems = document.querySelectorAll('.faq-item');

  function updateFaqHeights() {
    faqItems.forEach((item) => {
      const answer = item.querySelector('.faq-answer');
      if (!answer) return;
      answer.style.maxHeight = item.classList.contains('is-open') ? `${answer.scrollHeight}px` : '0px';
    });
  }

  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    btn?.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      faqItems.forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
      updateFaqHeights();
    });
  });

  window.addEventListener('resize', updateFaqHeights);
  updateFaqHeights();

  /* ---------- Scroll Reveal ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
})();
