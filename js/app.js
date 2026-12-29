/* ==========================================================================
   APP CONTROLLER — VĂN HIẾN HÁN LÂM CÁC (KHOA TRUNG · ULIS - VNU)
   Student: Nghiêm Thị Hồng Nhung (MSSV: 26041541) · VNU1001 Digital Portfolio
   Manages: Trilingual i18n (VI/EN/ZH), Light/Dark Theme Ripple, 6 Modals,
            Ancient Scroll Reader with Real PDF Evidence & Original PDF Links,
            3D Interior Exhibition Halls & Stone Steles, Lightbox, Ballad Audio,
            and Full A4 Academic PDF Export
   ========================================================================== */

(function () {
  const state = {
    lang: localStorage.getItem('ulis_portfolio_lang') || 'vi',
    theme: localStorage.getItem('ulis_portfolio_theme_v2') || 'light',
    atmo: localStorage.getItem('ulis_portfolio_atmo_v2') || 'dawn',
    entered: false,
    hudHidden: false,
    activeLandmark: 'mainHall',
    activePanel: null,
    activeScrollId: null,
    activeSteleIdx: null,
    activeHallExhibits: [],
    activePromptTask: 0, // Task 3 sub-task selector (0..2)
    activePromptTab: 2,  // Task 3 tier selector (0: Basic, 1: Detailed, 2: Advanced)
    audioEnabled: false,
  };

  /* ---------- Utilities ---------- */
  function t() {
    return window.I18N[state.lang] || window.I18N.vi;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  /* ---------- Ballad Soundtrack Controller (《月亮代表我的心》) ---------- */
  function syncAudioUI(playing) {
    state.audioEnabled = playing;
    const btn = document.getElementById('audio-toggle-btn');
    const icon = document.getElementById('audio-icon');
    if (btn) btn.setAttribute('aria-pressed', String(playing));
    if (icon) icon.textContent = playing ? '🎵' : '🔇';
  }

  function toggleAudio() {
    if (!window.BalladAudio) return;
    const nowPlaying = window.BalladAudio.toggle();
    syncAudioUI(nowPlaying);
    showToast(nowPlaying ? t().toastAudioOn : t().toastAudioOff);
  }

  /* ---------- Theme (Light / Dark) & 3D Atmosphere Sync with Radial Ripple ---------- */
  function triggerThemeRipple(originEl, targetTheme) {
    const overlay = document.getElementById('theme-ripple-overlay');
    if (!overlay) return;

    let x = window.innerWidth * 0.85;
    let y = 32;
    if (originEl && typeof originEl.getBoundingClientRect === 'function') {
      const rect = originEl.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;

      originEl.classList.remove('is-spinning');
      void originEl.offsetWidth;
      originEl.classList.add('is-spinning');
      setTimeout(() => originEl.classList.remove('is-spinning'), 600);
    }

    const maxDist = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    overlay.style.setProperty('--ripple-x', `${x}px`);
    overlay.style.setProperty('--ripple-y', `${y}px`);
    overlay.style.setProperty('--ripple-r', `${Math.ceil(maxDist * 1.15)}px`);

    overlay.classList.remove('to-light', 'to-dark');
    void overlay.offsetWidth;
    overlay.classList.add(targetTheme === 'light' ? 'to-light' : 'to-dark');
  }

  function applyThemeAndAtmo(theme, atmo, instant, originEl) {
    const changed = state.theme !== theme;
    state.theme = theme;
    state.atmo = atmo;
    localStorage.setItem('ulis_portfolio_theme_v2', theme);
    localStorage.setItem('ulis_portfolio_atmo_v2', atmo);

    if (changed && originEl) {
      triggerThemeRipple(originEl, theme);
    }

    document.documentElement.setAttribute('data-theme', theme);

    document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
      const iconEl = btn.querySelector('.theme-icon');
      const labelEl = btn.querySelector('.theme-label');
      if (iconEl) iconEl.textContent = theme === 'light' ? '☀' : '🌙';
      if (labelEl) {
        labelEl.textContent = theme === 'light' ? t().themeLight : t().themeDark;
      }
    });

    document.querySelectorAll('.atmo-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.atmo === atmo);
    });

    if (window.SceneEngine) {
      window.SceneEngine.setAtmosphere(atmo, true, !!instant);
      if (window.SceneEngine.inInterior && window.SceneEngine.interiorState.currentBuilding) {
        window.SceneEngine.populateInteriorExhibits(
          buildExhibitsForBuilding(window.SceneEngine.interiorState.currentBuilding)
        );
      }
    }
  }

  function toggleTheme(originEl) {
    if (state.theme === 'dark') {
      applyThemeAndAtmo('light', 'dawn', false, originEl);
    } else {
      applyThemeAndAtmo('dark', 'night', false, originEl);
    }
  }

  /* ---------- Trilingual Localization (VI / EN / ZH) ---------- */
  function applyLanguage(lang) {
    if (!window.I18N[lang]) return;
    state.lang = lang;
    localStorage.setItem('ulis_portfolio_lang', lang);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = t().pageTitle;

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    const dict = t();
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    applyThemeAndAtmo(state.theme, state.atmo, true);

    if (window.SceneEngine) {
      window.SceneEngine.updateHotspotLabels(dict.hotspots);
      if (window.SceneEngine.inInterior && window.SceneEngine.interiorState.currentBuilding) {
        const bId = window.SceneEngine.interiorState.currentBuilding;
        updateInteriorBarUI(bId);
        state.activeHallExhibits = buildExhibitsForBuilding(bId);
        window.SceneEngine.populateInteriorExhibits(state.activeHallExhibits);
        if (state.activeSteleIdx !== null) {
          openSteleReader(state.activeSteleIdx, true);
        }
      }
    }

    if (state.entered && !document.getElementById('landmark-card').classList.contains('hidden')) {
      renderLandmarkCard(state.activeLandmark);
    }
    if (state.activePanel) {
      openPanel(state.activePanel, true);
    }
    if (state.activeScrollId) {
      openScroll(state.activeScrollId, true);
    }
  }

  /* ---------- Landmark Context Card ---------- */
  function renderLandmarkCard(landmarkId) {
    const info = t().landmarks[landmarkId];
    if (!info) return;
    state.activeLandmark = landmarkId;

    const card = document.getElementById('landmark-card');
    const emblemEl = document.getElementById('landmark-emblem');
    if (landmarkId === 'gate') {
      emblemEl.classList.add('has-logo');
      emblemEl.innerHTML = '<img src="assets/images/logo-vnu.jpg" alt="VNU Logo" />';
    } else if (landmarkId === 'mainHall') {
      emblemEl.classList.add('has-logo');
      emblemEl.innerHTML = '<img src="assets/images/logo-ulis.png" alt="ULIS Logo" />';
    } else {
      emblemEl.classList.remove('has-logo');
      emblemEl.textContent = info.emblem;
    }
    document.getElementById('landmark-kicker').textContent = info.kicker;
    document.getElementById('landmark-title').textContent = info.title;
    document.getElementById('landmark-desc').textContent = info.desc;

    const actionsEl = document.getElementById('landmark-actions');
    actionsEl.innerHTML = '';

    if (landmarkId !== 'gate') {
      const enterBtn = document.createElement('button');
      enterBtn.type = 'button';
      enterBtn.className = 'btn-gold-sm';
      enterBtn.textContent = t().enterHallBtn;
      enterBtn.addEventListener('click', () => enterBuildingInterior(landmarkId));
      actionsEl.appendChild(enterBtn);
    }

    info.actions.forEach((act) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = landmarkId === 'gate' && act.primary ? 'btn-gold-sm' : 'btn-outline-sm';
      btn.textContent = act.label;
      btn.addEventListener('click', () => {
        if (act.type === 'focus') {
          window.SceneEngine.focusLandmark(act.target);
          renderLandmarkCard(act.target);
        } else if (act.type === 'panel') {
          openPanel(act.target);
        } else if (act.type === 'pdf') {
          exportFullPortfolioPDF();
        }
      });
      actionsEl.appendChild(btn);
    });

    if (!state.hudHidden && !state.activePanel && !state.activeScrollId) {
      card.classList.remove('hidden');
    }
  }

  /* ---------- Modal Panel Renderers ---------- */
  function openPanel(panelKey, isRefresh) {
    const panelData = t().panels[panelKey];
    if (!panelData) return;

    state.activePanel = panelKey;
    document.getElementById('landmark-card').classList.add('hidden');

    document.querySelectorAll('.nav-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.panel === panelKey);
    });

    if (!isRefresh && window.SceneEngine && !window.SceneEngine.inInterior) {
      const map = {
        about: 'mainHall',
        skills: 'mainHall',
        projects: 'library',
        showcase: 'showcase',
        reflection: 'reflection',
        contact: 'contact',
      };
      if (map[panelKey]) window.SceneEngine.focusLandmark(map[panelKey]);
    }

    document.getElementById('panel-icon').textContent = panelData.icon;
    document.getElementById('panel-kicker').textContent = panelData.kicker;
    document.getElementById('panel-title').textContent = panelData.title;

    const body = document.getElementById('panel-body');
    if (panelKey === 'about') body.innerHTML = renderAboutPanel(panelData);
    else if (panelKey === 'skills') body.innerHTML = renderSkillsPanel(panelData);
    else if (panelKey === 'projects') body.innerHTML = renderProjectsPanel(panelData);
    else if (panelKey === 'showcase') body.innerHTML = renderShowcasePanel(panelData);
    else if (panelKey === 'reflection') body.innerHTML = renderReflectionPanel(panelData);
    else if (panelKey === 'contact') body.innerHTML = renderContactPanel(panelData);

    bindPanelInteractions(panelKey, body);
    document.getElementById('panel-backdrop').classList.remove('hidden');
  }

  function closePanel() {
    state.activePanel = null;
    document.getElementById('panel-backdrop').classList.add('hidden');
    document.querySelectorAll('.nav-pill').forEach((btn) => btn.classList.remove('active'));
  }

  function renderAboutPanel(d) {
    return `
      <div class="about-hero">
        <img class="about-avatar zoomable-img" src="assets/images/nhung-1.jpg" alt="${escapeHtml(t().studentName)}" data-caption="${escapeHtml(t().studentName + ' — ' + d.facultyLine)}" />
        <div>
          <h3 style="font-family:var(--font-serif);font-size:22px;color:var(--text-primary);margin-bottom:4px;">${escapeHtml(t().studentName)}</h3>
          <div style="font-size:13.5px;color:var(--text-accent);font-weight:600;">${escapeHtml(d.role)}</div>
          <div style="font-size:12.5px;color:var(--text-muted);margin-top:2px;">${escapeHtml(d.facultyLine)}</div>
          <div class="about-badges">
            ${d.badges.map((b) => `<span class="tag-pill">${escapeHtml(b)}</span>`).join('')}
          </div>
          <p style="font-size:13.8px;line-height:1.68;color:var(--text-secondary);">${escapeHtml(d.bio)}</p>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:16px;">
        <div class="card-box">
          <h3>${escapeHtml(d.hobbiesTitle)}</h3>
          <ul>${d.hobbies.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="card-box">
          <h3>${escapeHtml(d.goalsTitle)}</h3>
          <ul>${d.goals.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
      </div>

      <div class="card-box">
        <h3>${escapeHtml(d.portfolioGoalTitle)}</h3>
        <ul>${d.portfolioGoals.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
      </div>

      <div class="card-box" style="margin-top:16px;">
        <h3>📸 ${state.lang === 'zh' ? '个人与校园学习风采' : state.lang === 'en' ? 'Personal & Study Moments' : 'Khoảnh Khắc Cá Nhân & Học Tập'}</h3>
        <div class="sr-photo-grid" style="grid-template-columns:repeat(4, minmax(0, 1fr));margin-top:10px;">
          ${[
            ['assets/images/nhung-1.jpg', 'Bên tác phẩm thư pháp chữ Hán'],
            ['assets/images/nhung-2.jpg', 'Áo đồng phục ĐHQGHN'],
            ['assets/images/nhung-4.jpg', 'Góc đọc sách thư viện'],
            ['assets/images/nhung-5.jpg', 'Học bài cùng bạn thân'],
            ['assets/images/nhung-6.jpg', 'Tham quan bảo tàng mỹ thuật'],
            ['assets/images/nhung-3.jpg', 'Rạng rỡ giữa công viên xanh'],
            ['assets/images/nhung-8.jpg', 'Dạo bước trong khuôn viên'],
            ['assets/images/nhung-7.jpg', 'Khoảnh khắc thư giãn cuối ngày'],
          ]
            .map(
              ([src, cap]) => `
            <figure class="sr-photo-card is-portrait zoomable-img" data-src="${src}" data-caption="${escapeHtml(cap)}">
              <img src="${src}" alt="${escapeHtml(cap)}" />
              <figcaption>${escapeHtml(cap)}</figcaption>
            </figure>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="faculty-banner">
        <img class="zoomable-img" src="assets/images/ulis-banner-real.jpg" alt="${escapeHtml(d.facultyBannerTitle)}" data-caption="${escapeHtml(d.facultyBannerTitle)}" />
        <div class="faculty-banner-overlay">
          <div class="faculty-logos-strip">
            <div class="faculty-logo-box"><img src="assets/images/logo-vnu.jpg" alt="Logo ĐHQGHN - VNU" /></div>
            <div class="faculty-logo-box"><img src="assets/images/logo-ulis.png" alt="Logo ULIS" /></div>
            <h3 style="font-family:var(--font-serif);font-size:16.5px;color:var(--text-accent);margin:0;">${escapeHtml(d.facultyBannerTitle)}</h3>
          </div>
          <p style="font-size:13.2px;line-height:1.6;color:var(--text-secondary);">${escapeHtml(d.facultyBannerDesc)}</p>
        </div>
      </div>
    `;
  }

  function renderSkillsPanel(d) {
    return `
      <div class="grid-2">
        ${d.groups
          .map((g) => {
            const barsHtml = g.bars
              ? g.bars
                  .map(
                    (b) => `
                <div class="skill-row">
                  <div class="skill-head"><span>${escapeHtml(b.name)}</span><span>${b.pct}%</span></div>
                  <div class="skill-track"><div class="skill-fill" style="width:${b.pct}%"></div></div>
                </div>`
                  )
                  .join('')
              : '';
            const chipsHtml = g.chips
              ? `<div class="tool-chips">${g.chips.map((c) => `<span class="tool-chip">${escapeHtml(c)}</span>`).join('')}</div>`
              : '';
            return `
              <div class="card-box">
                <h3>${escapeHtml(g.title)}</h3>
                ${barsHtml}
                ${chipsHtml}
                <p style="margin-top:10px;">${escapeHtml(g.desc)}</p>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function renderProjectsPanel(d) {
    const cards = window.ASSIGNMENTS.map((a) => {
      const loc = a[state.lang] || a.vi;
      return `
        <button type="button" class="scroll-card" data-open-scroll="${a.id}">
          <div class="scroll-card-seal">${a.seal}</div>
          <div class="scroll-card-content">
            <div class="scroll-card-kicker">${escapeHtml(loc.kicker)}</div>
            <div class="scroll-card-title">${escapeHtml(loc.title)}</div>
            <div class="scroll-card-desc">${escapeHtml(loc.shortDesc)}</div>
            <div class="scroll-card-foot">
              <span class="rubric-badge">✓ ${escapeHtml(d.rubricTag)}</span>
              <span class="scroll-open-cta">${escapeHtml(d.openLabel)}</span>
            </div>
          </div>
        </button>
      `;
    }).join('');

    return `
      <div class="scroll-list-intro">${escapeHtml(d.intro)}</div>
      <div class="grid-2">${cards}</div>
    `;
  }

  function renderShowcasePanel(d) {
    return `
      <div class="grid-3">
        ${d.items
          .map(
            (item) => `
          <div class="showcase-card">
            <div class="showcase-media zoomable-img" data-src="${item.img}" data-caption="${escapeHtml(item.caption)}">
              <img src="${item.img}" alt="${escapeHtml(item.title)}" />
              <span class="showcase-tier">${escapeHtml(item.tier)}</span>
            </div>
            <div class="showcase-body">
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.desc)}</p>
              <button type="button" class="btn-gold-sm showcase-act-btn" data-action="${item.actionType}">${escapeHtml(item.actionLabel)}</button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderReflectionPanel(d) {
    const secHtml = d.sections
      .map(
        (s) => `
      <div class="card-box" style="margin-bottom:14px;">
        <h3>${escapeHtml(s.title)}</h3>
        ${s.body ? `<p>${escapeHtml(s.body)}</p>` : ''}
        ${s.bullets ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
      </div>
    `
      )
      .join('');

    const rubricHtml = `
      <div class="card-box">
        <h3>🏆 ${escapeHtml(d.rubricSummaryTitle)}</h3>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${state.lang === 'zh' ? '评分维度' : state.lang === 'en' ? 'Rubric Criterion' : 'Tiêu chí Rubric'}</th>
                <th>${state.lang === 'zh' ? '目标等级' : state.lang === 'en' ? 'Target' : 'Mức đạt'}</th>
                <th>${state.lang === 'zh' ? '核心实证说明' : state.lang === 'en' ? 'Key Evidence in Portfolio' : 'Minh chứng nổi bật trong Portfolio'}</th>
              </tr>
            </thead>
            <tbody>
              ${d.rubricRows
                .map(
                  (r) => `
                <tr>
                  <td><strong>${escapeHtml(r[0])}</strong></td>
                  <td><span class="rubric-badge">${escapeHtml(r[1])}</span></td>
                  <td>${escapeHtml(r[2])}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    return secHtml + rubricHtml;
  }

  function renderContactPanel(d) {
    return `
      <div class="grid-2">
        <div class="card-box">
          <h3>🏛 ${escapeHtml(d.channelsTitle)}</h3>
          <div style="display:grid;gap:12px;margin-top:12px;">
            ${d.channels
              .map(
                (c) => `
              <div style="padding:11px 13px;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border-subtle);">
                <div style="font-size:11.5px;color:var(--text-muted);font-weight:600;">${c.icon} ${escapeHtml(c.label)}</div>
                <div style="font-size:13.8px;color:var(--text-primary);font-weight:600;margin-top:2px;">${escapeHtml(c.value)}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="card-box">
          <h3>✉ ${escapeHtml(d.formTitle)}</h3>
          <form id="contact-form" style="margin-top:10px;">
            <div class="form-group">
              <label for="cf-name">${escapeHtml(d.nameLabel)}</label>
              <input id="cf-name" type="text" class="form-input" required placeholder="${escapeHtml(d.namePlaceholder)}" />
            </div>
            <div class="form-group">
              <label for="cf-email">${escapeHtml(d.emailLabel)}</label>
              <input id="cf-email" type="email" class="form-input" required placeholder="${escapeHtml(d.emailPlaceholder)}" />
            </div>
            <div class="form-group">
              <label for="cf-msg">${escapeHtml(d.msgLabel)}</label>
              <textarea id="cf-msg" rows="4" class="form-input" required placeholder="${escapeHtml(d.msgPlaceholder)}"></textarea>
            </div>
            <button type="submit" class="btn-gold-sm" style="width:100%;justify-content:center;padding:11px;">${escapeHtml(d.submitBtn)}</button>
          </form>
        </div>
      </div>
    `;
  }

  function bindPanelInteractions(panelKey, container) {
    container.querySelectorAll('.zoomable-img').forEach((el) => {
      el.addEventListener('click', () => {
        const src = el.dataset.src || el.getAttribute('src');
        const cap = el.dataset.caption || el.getAttribute('alt') || '';
        openLightbox(src, cap);
      });
    });

    container.querySelectorAll('[data-open-scroll]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-open-scroll'));
        openScroll(id);
      });
    });

    container.querySelectorAll('.showcase-act-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if (action === 'resonance') {
          closePanel();
          triggerResonance();
        } else if (action && action.startsWith('scroll:')) {
          const id = Number(action.split(':')[1]);
          openScroll(id);
        }
      });
    });

    const form = container.querySelector('#contact-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        form.reset();
        showToast(t().toastSent);
      });
    }
  }

  /* ==========================================================================
     ANCIENT SCROLL READER MODAL (CUỘN TRÚC / 卷轴) FOR ALL 6 REAL ASSIGNMENTS
     ========================================================================== */
  function openScroll(id, isRefresh) {
    const task = window.ASSIGNMENTS.find((a) => a.id === id);
    if (!task) return;
    const loc = task[state.lang] || task.vi;
    state.activeScrollId = id;

    document.getElementById('scroll-seal').textContent = task.seal;
    document.getElementById('scroll-title').textContent = loc.title;
    document.getElementById('scroll-subtitle').textContent = loc.subtitle;

    const pdfLink = document.getElementById('scroll-pdf-link');
    if (pdfLink && task.pdfUrl) {
      pdfLink.href = task.pdfUrl;
      pdfLink.dataset.pdfTitle = loc.title;
      pdfLink.dataset.pdfSub = loc.subtitle;
      pdfLink.dataset.pdfSeal = task.seal;
      pdfLink.classList.remove('hidden');
    }

    const contentEl = document.getElementById('scroll-content');
    contentEl.innerHTML = buildAssignmentReportHTML(task, loc, false);
    if (!isRefresh) contentEl.scrollTop = 0;

    // Bind Task 3 two-level interactive switcher (3 tasks × 3 tiers)
    contentEl.querySelectorAll('.task-subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activePromptTask = Number(btn.dataset.taskIdx);
        openScroll(3, true);
      });
    });

    contentEl.querySelectorAll('.prompt-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.promptIdx);
        state.activePromptTab = idx;
        contentEl.querySelectorAll('.prompt-tab-btn').forEach((b) =>
          b.classList.toggle('active', Number(b.dataset.promptIdx) === idx)
        );
        contentEl.querySelectorAll('.prompt-panel').forEach((p) =>
          p.classList.toggle('hidden', Number(p.dataset.promptPanel) !== idx)
        );
      });
    });

    // Bind Zoomable evidence images inside Scroll
    contentEl.querySelectorAll('.zoomable-img').forEach((el) => {
      el.addEventListener('click', () => {
        const img = el.tagName === 'IMG' ? el : el.querySelector('img');
        if (!img) return;
        openLightbox(img.getAttribute('src'), el.dataset.caption || img.getAttribute('alt') || '');
      });
    });

    document.getElementById('scroll-modal').classList.remove('hidden');
  }

  function closeScroll() {
    state.activeScrollId = null;
    document.getElementById('scroll-modal').classList.add('hidden');
  }

  function renderTableHTML(headers, rows) {
    return `
      <div class="data-table-wrap">
        <table class="data-table">
          <thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${rows
              .map(
                (row) =>
                  `<tr>${row
                    .map((cell, idx) => `<td>${idx === 0 ? `<strong>${escapeHtml(cell)}</strong>` : escapeHtml(cell)}</td>`)
                    .join('')}</tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function buildAssignmentReportHTML(task, loc, forPrint) {
    const schoolBanner =
      state.lang === 'zh'
        ? '河内国家大学下属外国语大学（ULIS – VNU）· 中国语言文化系'
        : state.lang === 'en'
        ? 'VNU University of Languages & International Studies (ULIS) · Faculty of Chinese Language & Culture'
        : 'TRƯỜNG ĐẠI HỌC NGOẠI NGỮ – ĐHQGHN (ULIS – VNU) · KHOA NGÔN NGỮ & VĂN HÓA TRUNG QUỐC';

    const L =
      state.lang === 'zh'
        ? {
            obj: '一、任务目标',
            proc: '二、实施过程与方法',
            prod: '三、核心成果与实证截图',
            refl: '四、对比分析、原则与总结',
            refs: '参考文献',
            promptIn: '使用提示词（Prompt）',
            aiOut: 'AI 实测输出',
            crit: '专业点评',
          }
        : state.lang === 'en'
        ? {
            obj: 'I. Assignment Objective',
            proc: 'II. Methodology & Workflow',
            prod: 'III. Core Deliverables & Authentic Evidence',
            refl: 'IV. Analysis, Principles & Conclusion',
            refs: 'References',
            promptIn: 'Prompt Used',
            aiOut: 'AI Output',
            crit: 'Expert Evaluation',
          }
        : {
            obj: 'I. Mục Tiêu Bài Tập',
            proc: 'II. Quy Trình & Phương Pháp Thực Hiện',
            prod: 'III. Sản Phẩm Hoàn Thiện & Minh Chứng Thực Tế',
            refl: 'IV. Phân Tích Chuyên Sâu, Bài Học & Kết Luận',
            refs: 'Tài liệu tham khảo',
            promptIn: 'Câu lệnh Prompt đã sử dụng',
            aiOut: 'Kết quả đầu ra từ AI',
            crit: 'Nhận xét chuyên môn',
          };

    let bodyHtml = `
      <div class="report-header-banner">
        <div class="rh-school">${escapeHtml(schoolBanner)}</div>
        <h3>${escapeHtml(loc.title)}</h3>
        <div class="report-meta-row">
          <span>👤 ${escapeHtml(t().studentName)} (MSSV: 26041541)</span>
          <span>•</span>
          <span>📘 ${escapeHtml(task.metaClass || 'VNU1001')}</span>
          <span>•</span>
          <span>📅 ${escapeHtml(task.metaDate || '2026')}</span>
        </div>
      </div>

      <div class="report-section">
        <h4>${L.obj}</h4>
        <div class="callout-box">${escapeHtml(loc.objective)}</div>
      </div>
    `;

    /* ---------------- TASK 1: WINDOWS FILE EXPLORER ---------------- */
    if (task.id === 1) {
      bodyHtml += `
        <div class="report-section">
          <h4>${L.proc}</h4>
          <div class="step-badges-grid">
            ${loc.parts
              .map(
                (pt) => `
              <div class="step-badge-card">
                <strong>${escapeHtml(pt.title)}</strong>
                <p>${escapeHtml(pt.detail)}</p>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="naming-anatomy">
            ${loc.namingParts
              .map(
                (pt, i) => `
              <div class="anatomy-part">
                <code>${escapeHtml(pt.code)}</code>
                <small>${escapeHtml(pt.label)}</small>
              </div>${i < loc.namingParts.length - 1 ? '<span style="font-weight:700;color:var(--scroll-accent);">→</span>' : ''}
            `
              )
              .join('')}
          </div>
          <div class="explorer-mockup">
            <div class="explorer-bar">
              <div class="explorer-dots"><span></span><span></span><span></span></div>
              <span>${escapeHtml(loc.treeTitle)}</span>
            </div>
            <pre class="tree-code">${escapeHtml(loc.treeText)}</pre>
          </div>
        </div>
        <div class="report-section">
          <h4>${L.prod}</h4>
          <div class="artifact-gallery">
            ${loc.evidences
              .map(
                (ev) => `
              <figure class="artifact-figure evidence-wide zoomable-img" data-caption="${escapeHtml(ev.caption)}">
                <img src="${ev.src}" alt="${escapeHtml(ev.caption)}" />
                <figcaption>${escapeHtml(ev.caption)}</figcaption>
              </figure>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="report-section">
          <h4>${L.refl}</h4>
          ${renderTableHTML(loc.comparisonHeaders, loc.comparisonRows)}
          <div class="callout-box" style="margin-top:12px;">${escapeHtml(loc.conclusion)}</div>
        </div>
      `;

    /* ---------------- TASK 2: DIGITAL BANKING ACADEMIC SEARCH ---------------- */
    } else if (task.id === 2) {
      bodyHtml += `
        <div class="report-section">
          <h4>${L.proc}</h4>
          <p>${escapeHtml(loc.strategy)}</p>
          <div class="operator-grid">
            ${loc.operators
              .map(
                (op) => `
              <div class="operator-card">
                <strong>${escapeHtml(op.name)}</strong>
                <code class="operator-query">${escapeHtml(op.query)}</code>
                <p style="font-size:12.6px;margin-bottom:4px;">${escapeHtml(op.purpose)}</p>
                <small style="color:var(--scroll-accent);font-weight:600;">▸ ${escapeHtml(op.hits)}</small>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="report-section">
          <h4>${L.prod} (12 Sources &amp; Credibility Matrix)</h4>
          ${renderTableHTML(loc.sourcesHeaders, loc.sourcesRows)}
          <div style="margin-top:14px;">
            ${renderTableHTML(loc.evalHeaders, loc.evalRows)}
          </div>
        </div>
        <div class="report-section">
          <h4>${L.refl}</h4>
          <div class="callout-box">${escapeHtml(loc.reflection)}</div>
          <h4 style="margin-top:16px;">${L.refs} (Harvard Style)</h4>
          <ul>${loc.references.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
        </div>
      `;

    /* ---------------- TASK 3: GEMINI FLASH-LITE PROMPT LAB ---------------- */
    } else if (task.id === 3) {
      const activeTaskIdx = forPrint ? -1 : state.activePromptTask;
      const tasksToRender = forPrint ? loc.tasks : [loc.tasks[activeTaskIdx] || loc.tasks[0]];

      const taskTabsHtml = forPrint
        ? ''
        : `
          <div class="task-subtabs">
            ${loc.tasks
              .map(
                (tk, ti) => `
              <button type="button" class="task-subtab-btn ${ti === state.activePromptTask ? 'active' : ''}" data-task-idx="${ti}">
                ${escapeHtml(tk.label)}
              </button>
            `
              )
              .join('')}
          </div>
        `;

      const renderedTasksHtml = tasksToRender
        .map((tk) => {
          const tierBtns = forPrint
            ? ''
            : `
              <div class="prompt-tabs">
                ${tk.versions
                  .map(
                    (v, vi) => `
                  <button type="button" class="prompt-tab-btn ${vi === state.activePromptTab ? 'active' : ''}" data-prompt-idx="${vi}">
                    ${escapeHtml(v.tab)}
                  </button>
                `
                  )
                  .join('')}
              </div>
            `;

          const panelsHtml = tk.versions
            .map(
              (v, vi) => `
              <div class="prompt-panel ${!forPrint && vi !== state.activePromptTab ? 'hidden' : ''}" data-prompt-panel="${vi}">
                <div style="font-weight:700;color:var(--scroll-accent);margin-bottom:6px;">${escapeHtml(v.tab)}</div>
                <strong>${L.promptIn}:</strong>
                <div class="prompt-box">${escapeHtml(v.prompt)}</div>
                <strong>${L.aiOut}:</strong>
                <div class="prompt-box" style="border-left-color:var(--jade);">${escapeHtml(v.output)}</div>
                <div class="callout-box" style="margin-bottom:10px;"><strong>${L.crit}:</strong> ${escapeHtml(v.critique)}</div>
                ${
                  v.img
                    ? `<figure class="artifact-figure evidence-wide zoomable-img" data-caption="${escapeHtml(tk.title + ' — ' + v.tab)}">
                         <img src="${v.img}" alt="${escapeHtml(v.tab)}" />
                         <figcaption>Gemini Flash-Lite — ${escapeHtml(v.tab)}</figcaption>
                       </figure>`
                    : ''
                }
              </div>
            `
            )
            .join('');

          return `
            <p style="font-weight:700;color:var(--scroll-accent);margin-bottom:8px;">${escapeHtml(tk.title)}</p>
            ${tierBtns}
            ${panelsHtml}
          `;
        })
        .join('');

      bodyHtml += `
        <div class="report-section">
          <h4>${L.prod} (Gemini Flash-Lite · 3 Tasks × 3 Prompt Tiers)</h4>
          ${taskTabsHtml}
          ${renderedTasksHtml}
        </div>
        <div class="report-section">
          <h4>${L.refl} — ${escapeHtml(loc.mechanismTitle)}</h4>
          ${renderTableHTML(loc.scoreHeaders, loc.scoreRows)}
          <ul style="margin-top:12px;">${loc.mechanisms.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
          <div class="callout-box" style="margin-top:12px;">
            <ul style="margin:0;">${loc.principles6.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
          </div>
        </div>
      `;

    /* ---------------- TASK 4: 汉语学习之旅 ONLINE COLLABORATION ---------------- */
    } else if (task.id === 4) {
      bodyHtml += `
        <div class="report-section">
          <h4>${L.proc}</h4>
          <div class="kpi-grid">
            ${loc.kpis
              .map(
                (k) => `
              <div class="kpi-card">
                <div class="kpi-value">${escapeHtml(k.val)}</div>
                <div class="kpi-label">${escapeHtml(k.label)}</div>
              </div>
            `
              )
              .join('')}
          </div>
          <ul>${loc.ecosystem.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>
          <div style="margin-top:12px;">
            ${renderTableHTML(loc.teamHeaders, loc.teamRows)}
          </div>
        </div>
        <div class="report-section">
          <h4>${L.prod}</h4>
          <div class="explorer-mockup">
            <div class="explorer-bar">
              <div class="explorer-dots"><span></span><span></span><span></span></div>
              <span>${escapeHtml(loc.megaTreeTitle)}</span>
            </div>
            <pre class="tree-code">${escapeHtml(loc.megaTreeText)}</pre>
          </div>
          <div class="artifact-gallery">
            ${loc.evidences
              .map(
                (ev) => `
              <figure class="artifact-figure evidence-wide zoomable-img" data-caption="${escapeHtml(ev.caption)}">
                <img src="${ev.src}" alt="${escapeHtml(ev.caption)}" />
                <figcaption>${escapeHtml(ev.caption)}</figcaption>
              </figure>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="report-section">
          <h4>${L.refl}</h4>
          ${renderTableHTML(loc.logHeaders, loc.logRows)}
          <ul style="margin-top:12px;">${loc.challenges.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
        </div>
      `;

    /* ---------------- TASK 5: CHINESE GRAMMAR INFOGRAPHIC POSTER ---------------- */
    } else if (task.id === 5) {
      const c = loc.contribution;
      bodyHtml += `
        <div class="report-section">
          <h4>${L.proc}</h4>
          ${renderTableHTML(loc.toolsHeaders, loc.toolsRows)}
          <div class="callout-box" style="margin-top:12px;">${escapeHtml(loc.grammarBox)}</div>
        </div>
        <div class="report-section">
          <h4>${L.prod}</h4>
          <div class="contrib-compare">
            <div class="contrib-row">
              <div class="contrib-meta"><span>Draft 1 (AI-heavy)</span><span>AI ${c.draft1Ai}% · SV ${100 - c.draft1Ai}%</span></div>
              <div class="contrib-bar">
                <div class="contrib-ai" style="width:${c.draft1Ai}%"></div>
                <div class="contrib-human" style="width:${100 - c.draft1Ai}%"></div>
              </div>
            </div>
            <div class="contrib-row">
              <div class="contrib-meta"><span>Final Poster (&lt; 45% AI Target)</span><span>AI ${c.finalAi}% · SV ${c.finalHuman}%</span></div>
              <div class="contrib-bar">
                <div class="contrib-ai" style="width:${c.finalAi}%"></div>
                <div class="contrib-human" style="width:${c.finalHuman}%"></div>
              </div>
            </div>
          </div>
          ${renderTableHTML(c.headers, c.rows)}
          <div class="artifact-gallery" style="margin-top:14px;">
            ${loc.artworks
              .map(
                (art) => `
              <figure class="artifact-figure evidence-wide zoomable-img" data-caption="${escapeHtml(art.caption)}">
                <img src="${art.src}" alt="${escapeHtml(art.caption)}" />
                <figcaption>${escapeHtml(art.caption)}</figcaption>
              </figure>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="report-section">
          <h4>${L.refl}</h4>
          <ul>${loc.ethicsPoints.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>
        </div>
      `;

    /* ---------------- TASK 6: RESPONSIBLE AI & 7 PRINCIPLES ---------------- */
    } else if (task.id === 6) {
      bodyHtml += `
        <div class="report-section">
          <h4>${L.proc}</h4>
          ${renderTableHTML(loc.policyHeaders, loc.policyRows)}
          <div style="margin-top:12px;">
            ${renderTableHTML(loc.promptLogHeaders, loc.promptLogRows)}
          </div>
          <div class="contrib-compare">
            <div class="contrib-row">
              <div class="contrib-meta"><span>Essay Authorship Balance (Claude Advisor Mode)</span><span>AI ~20% · Student ~80%</span></div>
              <div class="contrib-bar">
                <div class="contrib-ai" style="width:20%"></div>
                <div class="contrib-human" style="width:80%"></div>
              </div>
            </div>
          </div>
          <div class="callout-box" style="white-space:pre-line;">${escapeHtml(loc.apaBox)}</div>
        </div>
        <div class="report-section">
          <h4>${L.prod}</h4>
          <div class="principles-grid">
            ${loc.principles
              .map(
                (p) => `
              <div class="principle-card">
                <span class="principle-num">${escapeHtml(p.num)}</span>
                <div style="font-weight:700;color:var(--scroll-accent);margin-bottom:4px;">${escapeHtml(p.title)}</div>
                <p style="font-size:12.8px;margin-bottom:0;">${escapeHtml(p.desc)}</p>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="artifact-gallery" style="margin-top:14px;">
            <figure class="artifact-figure portrait-plate zoomable-img" data-caption="${escapeHtml(loc.infographic.caption)}">
              <img src="${loc.infographic.src}" alt="${escapeHtml(loc.infographic.caption)}" />
              <figcaption>${escapeHtml(loc.infographic.caption)}</figcaption>
            </figure>
            ${loc.evidences
              .map(
                (ev) => `
              <figure class="artifact-figure evidence-wide zoomable-img" data-caption="${escapeHtml(ev.caption)}">
                <img src="${ev.src}" alt="${escapeHtml(ev.caption)}" />
                <figcaption>${escapeHtml(ev.caption)}</figcaption>
              </figure>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="report-section">
          <h4>${L.refl}</h4>
          ${renderTableHTML(loc.boundaryHeaders, loc.boundaryRows)}
        </div>
      `;
    }

    bodyHtml += `
      <div class="callout-box" style="border-left-color:var(--jade);margin-top:16px;">
        <strong>✓ ${escapeHtml(loc.rubricNote)}</strong>
      </div>
    `;

    return bodyHtml;
  }

  /* ==========================================================================
     FULL A4 ACADEMIC PDF EXPORT (REQUIRED BY SECTION VI OF RUBRIC)
     ========================================================================== */
  function exportFullPortfolioPDF() {
    const dict = t();
    const about = dict.panels.about;
    const refl = dict.panels.reflection;
    const printRoot = document.getElementById('print-portfolio-root');

    const tasksHtml = window.ASSIGNMENTS.map((a) => {
      const loc = a[state.lang] || a.vi;
      const html = buildAssignmentReportHTML(a, loc, true);
      return `<section class="print-section"><h2>${a.seal}. ${escapeHtml(loc.title)}</h2>${html}</section>`;
    }).join('');

    printRoot.innerHTML = `
      <div class="print-cover">
        <div class="print-cover-logos">
          <img src="assets/images/logo-vnu.jpg" alt="Logo VNU" />
          <img src="assets/images/logo-ulis.png" alt="Logo ULIS" />
        </div>
        <p style="text-transform:uppercase;letter-spacing:1.5px;font-weight:700;">${escapeHtml(dict.splashFaculty)}</p>
        <h1>${escapeHtml(dict.pageTitle)}</h1>
        <p style="font-size:13pt;font-weight:600;">${escapeHtml(dict.studentName)} — ${escapeHtml(dict.splashMeta)}</p>
        <p>${escapeHtml(dict.splashCourse)}</p>
        <img src="assets/images/ulis-banner-real.jpg" alt="ULIS Chinese Faculty" />
        <p style="margin-top:16pt;font-style:italic;">Digital Portfolio Archive · Nghiêm Thị Hồng Nhung (MSSV: 26041541) · ULIS – VNU</p>
      </div>

      <section class="print-section">
        <h2>1. ${escapeHtml(about.title)}</h2>
        <p><strong>${escapeHtml(dict.studentName)}</strong> — ${escapeHtml(about.role)} (${escapeHtml(about.facultyLine)})</p>
        <p>${escapeHtml(about.bio)}</p>
        <h3>${escapeHtml(about.hobbiesTitle)}</h3>
        <ul>${about.hobbies.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        <h3>${escapeHtml(about.goalsTitle)}</h3>
        <ul>${about.goals.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        <h3>${escapeHtml(about.portfolioGoalTitle)}</h3>
        <ul>${about.portfolioGoals.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
      </section>

      ${tasksHtml}

      <section class="print-section">
        <h2>${escapeHtml(refl.title)}</h2>
        ${refl.sections
          .map(
            (s) => `
          <h3>${escapeHtml(s.title)}</h3>
          ${s.body ? `<p>${escapeHtml(s.body)}</p>` : ''}
          ${s.bullets ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
        `
          )
          .join('')}
        <h3>${escapeHtml(refl.rubricSummaryTitle)}</h3>
        <table>
          <thead><tr><th>Criterion</th><th>Level</th><th>Evidence</th></tr></thead>
          <tbody>
            ${refl.rubricRows.map((r) => `<tr><td>${escapeHtml(r[0])}</td><td>${escapeHtml(r[1])}</td><td>${escapeHtml(r[2])}</td></tr>`).join('')}
          </tbody>
        </table>
      </section>
    `;

    showToast(dict.toastPdf);
    setTimeout(() => window.print(), 250);
  }

  /* ---------- Built-in PDF Viewer Modal (Xem trực tiếp PDF từ Bia Đá & Cuộn Trúc) ---------- */
  function openPdfViewer(url, title, subtitle, seal) {
    if (!url) return;
    document.getElementById('pdf-viewer-seal').textContent = seal || 'PDF';
    document.getElementById('pdf-viewer-title').textContent = title || 'Tài liệu PDF';
    document.getElementById('pdf-viewer-sub').textContent = subtitle || 'Nghiêm Thị Hồng Nhung · VNU1001';
    document.getElementById('pdf-viewer-newtab').href = url;
    document.getElementById('pdf-viewer-download').href = url;
    document.getElementById('pdf-viewer-frame').src = url;
    document.getElementById('pdf-viewer-modal').classList.remove('hidden');
  }

  function closePdfViewer() {
    document.getElementById('pdf-viewer-modal').classList.add('hidden');
    document.getElementById('pdf-viewer-frame').src = '';
  }

  /* ---------- Lightbox ---------- */
  function openLightbox(src, caption) {
    document.getElementById('lightbox-img').src = src;
    document.getElementById('lightbox-caption').textContent = caption;
    document.getElementById('lightbox-modal').classList.remove('hidden');
  }

  function closeLightbox() {
    document.getElementById('lightbox-modal').classList.add('hidden');
  }

  /* ==========================================================================
     3D BUILDING INTERIOR EXHIBITION CONTROLLER (STELES & ACHIEVEMENT WALLS)
     ========================================================================== */
  function buildExhibitsForBuilding(buildingId) {
    if (typeof window.getHallExhibits === 'function') {
      return window.getHallExhibits(buildingId, state.lang);
    }
    return [];
  }

  function updateInteriorBarUI(buildingId) {
    const badges = { mainHall: '中', library: '經', showcase: '寶', reflection: '蓮', contact: '音' };
    document.getElementById('interior-badge').textContent = badges[buildingId] || '中';
    document.getElementById('interior-hall-name').textContent =
      (t().interiorHalls && t().interiorHalls[buildingId]) || buildingId;
  }

  function openSteleReader(idx, skipCameraMove) {
    const data = state.activeHallExhibits[idx];
    if (!data) return;
    state.activeSteleIdx = idx;

    if (!skipCameraMove && window.SceneEngine && typeof window.SceneEngine.focusInteriorExhibit === 'function') {
      window.SceneEngine.focusInteriorExhibit(idx);
    }

    document.getElementById('sr-seal').textContent = data.seal || '碑';
    document.getElementById('sr-title').textContent = data.title || '';

    let html = '';
    if (data.detailHeading) {
      html += `<div class="stele-reader-kicker" style="margin-bottom:10px;line-height:1.45;">${escapeHtml(data.detailHeading)}</div>`;
    }
    if (data.isSchoolLogo) {
      html += `
        <div class="sr-logos-showcase">
          <img src="assets/images/logo-vnu.jpg" alt="Logo Đại học Quốc gia Hà Nội (ĐHQGHN - VNU)" />
          <img src="assets/images/logo-ulis.png" alt="Logo Trường Đại học Ngoại ngữ (ULIS - VNU)" />
        </div>
      `;
    }
    if (data.heroBanner) {
      html += `
        <figure class="sr-photo-card zoomable-img" style="margin-bottom:12px;" data-src="${data.heroBanner.src}" data-caption="${escapeHtml(data.heroBanner.caption)}">
          <img src="${data.heroBanner.src}" alt="${escapeHtml(data.heroBanner.caption)}" style="aspect-ratio:16/9;object-position:center 80%;" />
          <figcaption style="text-align:center;font-weight:600;color:var(--text-accent);">${escapeHtml(data.heroBanner.caption)}</figcaption>
        </figure>
      `;
    }
    if (data.heroPhoto) {
      html += `
        <div class="sr-hero-portrait">
          <img class="zoomable-img" src="${data.heroPhoto}" alt="${escapeHtml(data.title)}" data-src="${data.heroPhoto}" data-caption="${escapeHtml(data.heroCaption || data.title)}" />
          <div class="sr-hero-portrait-info">
            <strong>${escapeHtml(data.title)}</strong>
            <p>${escapeHtml(data.heroCaption || '')}</p>
          </div>
        </div>
      `;
    }
    if (data.fullParagraphs && data.fullParagraphs.length) {
      html += data.fullParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    }
    if (data.bullets && data.bullets.length) {
      html += `<ul>${data.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`;
    }
    if (data.extraList && data.extraList.length) {
      if (data.extraListTitle) html += `<h4>${escapeHtml(data.extraListTitle)}</h4>`;
      html += `<ul>${data.extraList.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`;
    }
    if (data.galleryGroups && data.galleryGroups.length) {
      const cardClass = data.isLandscapeGallery ? 'sr-photo-card zoomable-img' : 'sr-photo-card is-portrait zoomable-img';
      data.galleryGroups.forEach((grp) => {
        html += `<h4 class="sr-gallery-title">${escapeHtml(grp.title)}</h4>`;
        html += `
          <div class="sr-photo-grid">
            ${grp.photos
              .map(
                (g) => `
              <figure class="${cardClass}" data-src="${g.src}" data-caption="${escapeHtml(g.caption)}">
                <img src="${g.src}" alt="${escapeHtml(g.caption)}" />
                <figcaption>${escapeHtml(g.caption)}</figcaption>
              </figure>
            `
              )
              .join('')}
          </div>
        `;
      });
    }
    if (data.gallery && data.gallery.length) {
      if (data.galleryTitle) html += `<h4 class="sr-gallery-title">${escapeHtml(data.galleryTitle)}</h4>`;
      html += `
        <div class="sr-photo-grid">
          ${data.gallery
            .map(
              (g) => `
            <figure class="sr-photo-card zoomable-img" data-src="${g.src}" data-caption="${escapeHtml(g.caption)}">
              <img src="${g.src}" alt="${escapeHtml(g.caption)}" />
              <figcaption>${escapeHtml(g.caption)}</figcaption>
            </figure>
          `
            )
            .join('')}
        </div>
      `;
    }
    const srBody = document.getElementById('sr-body');
    srBody.innerHTML = html;
    srBody.querySelectorAll('.zoomable-img').forEach((el) => {
      el.addEventListener('click', () => {
        const src = el.dataset.src || (el.querySelector('img') && el.querySelector('img').getAttribute('src'));
        const cap = el.dataset.caption || '';
        if (src) openLightbox(src, cap);
      });
    });

    const actWrap = document.getElementById('sr-actions');
    actWrap.innerHTML = '';
    if (data.quickActions && data.quickActions.length) {
      data.quickActions.forEach((act, aIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = aIdx === 0 ? 'btn-gold-sm' : 'btn-outline-sm';
        btn.textContent = act.label;
        btn.addEventListener('click', () => {
          if (act.type === 'pdfView') openPdfViewer(act.url, act.title || data.title, act.sub || data.kicker, act.seal || data.seal);
          else if (act.type === 'download') {
            const a = document.createElement('a');
            a.href = act.url;
            a.download = '';
            a.click();
          }
          else if (act.type === 'scroll') openScroll(act.id);
          else if (act.type === 'panel') openPanel(act.target);
          else if (act.type === 'lightbox') openLightbox(act.src, act.caption || data.title);
          else if (act.type === 'pdf') exportFullPortfolioPDF();
        });
        actWrap.appendChild(btn);
      });
    }

    document.getElementById('stele-reader').classList.remove('hidden');
  }

  function closeSteleReader() {
    state.activeSteleIdx = null;
    document.getElementById('stele-reader').classList.add('hidden');
  }

  function enterBuildingInterior(buildingId) {
    if (!window.SceneEngine || typeof window.SceneEngine.enterInterior !== 'function') return;
    closePanel();
    closeScroll();
    closeSteleReader();
    document.getElementById('landmark-card').classList.add('hidden');
    showToast(t().toastEnterHall);

    state.activeHallExhibits = buildExhibitsForBuilding(buildingId);
    window.SceneEngine.enterInterior(buildingId, state.activeHallExhibits, () => {
      updateInteriorBarUI(buildingId);
      document.getElementById('interior-bar').classList.remove('hidden');
    });
  }

  function exitBuildingInterior() {
    if (!window.SceneEngine || !window.SceneEngine.inInterior) return;
    closePanel();
    closeScroll();
    closeSteleReader();
    document.getElementById('interior-bar').classList.add('hidden');
    window.SceneEngine.exitInterior(() => {
      renderLandmarkCard(state.activeLandmark || 'mainHall');
    });
  }

  function handleInteriorExhibitClick(exhibit, idx) {
    if (!exhibit) return;
    openSteleReader(idx, true);
  }

  /* ---------- HUD Visibility & Resonance ---------- */
  function toggleHud() {
    state.hudHidden = !state.hudHidden;
    document.getElementById('top-hud').classList.toggle('hidden', state.hudHidden);
    document.getElementById('bottom-dock').classList.toggle('hidden', state.hudHidden);
    document.getElementById('hotspots-layer').classList.toggle('hidden', state.hudHidden);
    document.getElementById('restore-hud-btn').classList.toggle('hidden', !state.hudHidden);
    if (state.hudHidden) {
      document.getElementById('landmark-card').classList.add('hidden');
    }
  }

  function triggerResonance() {
    if (window.SceneEngine) window.SceneEngine.triggerResonance();
    if (window.BalladAudio) window.BalladAudio.playResonanceChime();
    showToast(t().toastResonance);
  }

  /* ---------- Enter 3D Realm from Splash ---------- */
  function enterRealm() {
    if (state.entered) return;
    state.entered = true;
    const splash = document.getElementById('splash-screen');
    splash.classList.add('closing');
    setTimeout(() => splash.classList.add('hidden'), 680);

    document.getElementById('top-hud').classList.remove('hidden');
    document.getElementById('bottom-dock').classList.remove('hidden');

    if (window.SceneEngine) {
      if (typeof window.SceneEngine.playIntroFlythrough === 'function') {
        window.SceneEngine.playIntroFlythrough();
      } else {
        window.SceneEngine.focusLandmark('mainHall');
      }
      setTimeout(() => window.SceneEngine.triggerResonance(), 320);
    }
    setTimeout(() => renderLandmarkCard('mainHall'), 1100);
  }

  /* ---------- Bootstrap & Event Wiring ---------- */
  function init() {
    if (window.SceneEngine) {
      window.SceneEngine.init((landmarkId) => {
        if (!state.entered) return;
        if (landmarkId !== 'gate') {
          enterBuildingInterior(landmarkId);
        } else {
          renderLandmarkCard(landmarkId);
        }
      });
      if (window.SceneEngine.interiorState) {
        window.SceneEngine.interiorState.onBuildingEnterRequest = (bId) => {
          if (!state.entered) return;
          enterBuildingInterior(bId);
        };
        window.SceneEngine.interiorState.onExhibitActivate = (exhibit, idx) => {
          handleInteriorExhibitClick(exhibit, idx);
        };
      }
    }

    document.getElementById('exit-interior-btn').addEventListener('click', exitBuildingInterior);
    document.getElementById('sr-close-btn').addEventListener('click', closeSteleReader);
    document.getElementById('sr-prev-btn').addEventListener('click', () => {
      if (!state.activeHallExhibits.length) return;
      const cur = state.activeSteleIdx === null ? 0 : state.activeSteleIdx;
      const prev = (cur - 1 + state.activeHallExhibits.length) % state.activeHallExhibits.length;
      openSteleReader(prev);
    });
    document.getElementById('sr-next-btn').addEventListener('click', () => {
      if (!state.activeHallExhibits.length) return;
      const cur = state.activeSteleIdx === null ? -1 : state.activeSteleIdx;
      const next = (cur + 1) % state.activeHallExhibits.length;
      openSteleReader(next);
    });

    applyThemeAndAtmo(state.theme, state.atmo, true);
    applyLanguage(state.lang);

    document.getElementById('enter-realm-btn').addEventListener('click', enterRealm);

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

    document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => toggleTheme(btn));
    });

    document.querySelectorAll('.atmo-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const atmo = btn.dataset.atmo;
        const targetTheme = atmo === 'night' ? 'dark' : 'light';
        applyThemeAndAtmo(targetTheme, atmo, false, btn);
      });
    });

    document.getElementById('resonance-btn').addEventListener('click', triggerResonance);

    document.getElementById('brand-home-btn').addEventListener('click', () => {
      closePanel();
      closeScroll();
      if (window.SceneEngine && window.SceneEngine.inInterior) {
        exitBuildingInterior();
        return;
      }
      if (window.SceneEngine) window.SceneEngine.resetOverview();
      renderLandmarkCard('mainHall');
    });

    document.querySelectorAll('.nav-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const panel = btn.dataset.panel;
        if (state.activePanel === panel) closePanel();
        else openPanel(panel);
      });
    });

    document.getElementById('close-landmark-card').addEventListener('click', () => {
      document.getElementById('landmark-card').classList.add('hidden');
    });

    document.getElementById('panel-close-btn').addEventListener('click', closePanel);
    document.getElementById('panel-print-btn').addEventListener('click', exportFullPortfolioPDF);
    document.getElementById('panel-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'panel-backdrop') closePanel();
    });

    document.getElementById('scroll-close-btn').addEventListener('click', closeScroll);
    document.getElementById('scroll-print-btn').addEventListener('click', exportFullPortfolioPDF);
    document.getElementById('scroll-pdf-link').addEventListener('click', (e) => {
      e.preventDefault();
      const link = e.currentTarget;
      openPdfViewer(link.getAttribute('href'), link.dataset.pdfTitle, link.dataset.pdfSub, link.dataset.pdfSeal);
    });
    document.getElementById('pdf-viewer-close').addEventListener('click', closePdfViewer);
    document.getElementById('pdf-viewer-modal').addEventListener('click', (e) => {
      if (e.target.id === 'pdf-viewer-modal') closePdfViewer();
    });
    document.getElementById('scroll-prev-btn').addEventListener('click', () => {
      if (!state.activeScrollId) return;
      const prev = state.activeScrollId === 1 ? 6 : state.activeScrollId - 1;
      openScroll(prev);
    });
    document.getElementById('scroll-next-btn').addEventListener('click', () => {
      if (!state.activeScrollId) return;
      const next = state.activeScrollId === 6 ? 1 : state.activeScrollId + 1;
      openScroll(next);
    });
    document.getElementById('scroll-modal').addEventListener('click', (e) => {
      if (e.target.id === 'scroll-modal') closeScroll();
    });

    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    document.getElementById('lightbox-modal').addEventListener('click', (e) => {
      if (e.target.id === 'lightbox-modal') closeLightbox();
    });

    document.getElementById('export-pdf-btn').addEventListener('click', exportFullPortfolioPDF);
    document.getElementById('audio-toggle-btn').addEventListener('click', toggleAudio);
    document.getElementById('hide-hud-btn').addEventListener('click', toggleHud);
    document.getElementById('restore-hud-btn').addEventListener('click', toggleHud);

    const musicPopover = document.getElementById('music-popover');
    const musicMenuBtn = document.getElementById('music-menu-btn');
    musicMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = musicPopover.classList.contains('hidden');
      musicPopover.classList.toggle('hidden', !willOpen);
      musicMenuBtn.setAttribute('aria-expanded', String(willOpen));
    });
    document.getElementById('mp-close-btn').addEventListener('click', () => {
      musicPopover.classList.add('hidden');
      musicMenuBtn.setAttribute('aria-expanded', 'false');
    });
    document.getElementById('mp-play-btn').addEventListener('click', toggleAudio);
    document.getElementById('mp-volume-slider').addEventListener('input', (e) => {
      if (window.BalladAudio) window.BalladAudio.setVolume(Number(e.target.value) / 100);
    });
    const mpFileInput = document.getElementById('mp-file-input');
    document.getElementById('mp-upload-btn').addEventListener('click', () => mpFileInput.click());
    mpFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !window.BalladAudio) return;
      window.BalladAudio.loadLocalMp3File(file, (name) => {
        syncAudioUI(true);
        document.getElementById('mp-track-title').textContent = name;
        showToast(`🎵 ${name}`);
      });
    });

    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        if (!document.getElementById('pdf-viewer-modal').classList.contains('hidden')) closePdfViewer();
        else if (!document.getElementById('lightbox-modal').classList.contains('hidden')) closeLightbox();
        else if (state.activeScrollId) closeScroll();
        else if (state.activePanel) closePanel();
        else if (state.activeSteleIdx !== null) closeSteleReader();
        else if (window.SceneEngine && window.SceneEngine.inInterior) exitBuildingInterior();
        return;
      }

      if (!state.entered) {
        if (e.key === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          enterRealm();
        }
        return;
      }

      if (e.code === 'Space' && !state.activePanel && !state.activeScrollId) {
        e.preventDefault();
        triggerResonance();
      } else if (e.key.toLowerCase() === 'h') {
        toggleHud();
      } else if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        const order = ['about', 'skills', 'projects', 'showcase', 'reflection', 'contact'];
        openPanel(order[Number(e.key) - 1]);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
