/**
 * Kerry Wang — Bay Area Real Estate
 * Interactive behaviors: bilingual engine, scroll header, portfolio filter,
 * YouTube tour lightbox, Bay Area community explorer, QR zoom, inquiry composer,
 * and hidden birthday keepsake Easter egg (?birthday=1 or footer ✦).
 */

(function () {
  "use strict";

  const DATA = window.KERRY_DATA;
  const BIRTHDAY = window.KERRY_BIRTHDAY_NOTE;

  let currentLang = detectInitialLang();
  let currentFilter = "all";
  let activeCity = "Cupertino";
  let confettiAnimId = null;
  let candlesBlown = false;
  let celebrationPieces = [];

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get("lang");
    if (urlLang === "zh" || urlLang === "zh-CN") return "zh-CN";
    if (urlLang === "en") return "en";
    try {
      const saved = localStorage.getItem("kw_lang");
      if (saved === "zh-CN" || saved === "en") return saved;
    } catch (_) {}
    return "en";
  }

  function getNested(obj, path) {
    return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     Bilingual Rendering
     ------------------------------------------------------------------------ */
  function applyLanguage(lang) {
    currentLang = lang === "zh-CN" ? "zh-CN" : "en";
    const dict = DATA.i18n[currentLang];

    document.documentElement.lang = currentLang;
    document.title = dict.pageTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", dict.pageDesc);

    try {
      localStorage.setItem("kw_lang", currentLang);
    } catch (_) {}

    // Toggle active buttons
    document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
      const active = btn.getAttribute("data-lang-switch") === currentLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // Plain text bindings
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getNested(dict, el.getAttribute("data-i18n"));
      if (typeof val === "string") el.textContent = val;
    });

    // Rich editorial HTML bindings (for italic <em> accents)
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const val = getNested(dict, el.getAttribute("data-i18n-html"));
      if (typeof val === "string") el.innerHTML = val;
    });

    // Placeholders
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const val = getNested(dict, el.getAttribute("data-i18n-placeholder"));
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });

    renderHeroMetrics(dict);
    renderCredentials(dict);
    renderRecognition(dict);
    renderServices(dict);
    renderTransactions();
    renderCommunities(dict);
    renderGoalOptions(dict);
    renderBirthdayKeepsake();
  }

  function renderHeroMetrics(dict) {
    const container = document.getElementById("hero-metrics");
    if (!container) return;
    container.innerHTML = dict.hero.metrics
      .map(
        (m) => `
        <div class="metric-item">
          <div class="metric-item__value tabular">${escapeHtml(m.value)}</div>
          <div class="metric-item__label">${escapeHtml(m.label)}</div>
        </div>`
      )
      .join("");
  }

  function renderCredentials(dict) {
    const container = document.getElementById("about-credentials");
    if (!container) return;
    container.innerHTML = dict.about.creds
      .map(
        (c) => `
        <div class="cred-item">
          <div class="cred-item__label">${escapeHtml(c.label)}</div>
          <div class="cred-item__value">${escapeHtml(c.value)}</div>
        </div>`
      )
      .join("");
  }

  function renderRecognition(dict) {
    const grid = document.getElementById("recognition-grid");
    if (grid) {
      grid.innerHTML = dict.recognition.cards
        .map(
          (card) => `
          <article class="recognition-card">
            <div>
              <div class="recognition-card__kicker">${escapeHtml(card.kicker)}</div>
              <div class="recognition-card__stat tabular">${escapeHtml(card.stat)}</div>
              <h3 class="recognition-card__title">${escapeHtml(card.title)}</h3>
              <p class="recognition-card__desc">${escapeHtml(card.desc)}</p>
            </div>
            <a class="recognition-card__link" href="${escapeHtml(card.linkUrl)}" target="_blank" rel="noopener noreferrer">
              <span>${escapeHtml(card.linkText)}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </article>`
        )
        .join("");
    }

    const affList = document.getElementById("affiliations-list");
    if (affList) {
      affList.innerHTML = dict.recognition.affiliations
        .map((item) => `<span>${escapeHtml(item)}</span>`)
        .join("");
    }
  }

  function renderServices(dict) {
    const list = document.getElementById("services-list");
    if (!list) return;
    list.innerHTML = dict.services.items
      .map(
        (s) => `
        <article class="service-row">
          <div class="service-row__num tabular">${escapeHtml(s.num)}</div>
          <div>
            <h3 class="service-row__title">${escapeHtml(s.title)}</h3>
            <p class="service-row__desc">${escapeHtml(s.desc)}</p>
          </div>
        </article>`
      )
      .join("");
  }

  function renderTransactions() {
    const grid = document.getElementById("sales-grid");
    if (!grid) return;
    const dict = DATA.i18n[currentLang];
    const isZh = currentLang === "zh-CN";

    grid.innerHTML = DATA.transactions
      .map((tx) => {
        const visible = currentFilter === "all" || tx.categories.includes(currentFilter);
        const statusText =
          tx.statusType === "featured" ? dict.portfolio.statusFeatured : dict.portfolio.statusSold;
        const dateText = isZh ? tx.dateZh : tx.dateEn;
        const specsText = isZh ? tx.specsZh : tx.specsEn;

        const mediaHtml = tx.videoId
          ? `
            <button type="button" class="sale-card__thumb" data-video-id="${escapeHtml(tx.videoId)}" data-video-title="${escapeHtml(tx.address)}" aria-label="${escapeHtml(dict.portfolio.watchTour)} - ${escapeHtml(tx.address)}">
              <img src="https://i.ytimg.com/vi/${escapeHtml(tx.videoId)}/maxresdefault.jpg"
                   onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${escapeHtml(tx.videoId)}/hqdefault.jpg';"
                   alt="${escapeHtml(tx.address)}"
                   loading="lazy" />
              <div class="sale-card__thumb-overlay">
                <span class="play-pill">▶ ${escapeHtml(dict.portfolio.watchTour)}</span>
              </div>
            </button>`
          : `
            <div class="sale-card__ledger">
              <div class="sale-card__ledger-city">${escapeHtml(tx.city)}</div>
              <div class="sale-card__ledger-price tabular">${escapeHtml(tx.price)}</div>
              <div class="sale-card__ledger-badge">${escapeHtml(dict.portfolio.verifiedLabel)}</div>
            </div>`;

        const footerRight = tx.videoId
          ? `<button type="button" class="sale-card__watch" data-video-id="${escapeHtml(tx.videoId)}" data-video-title="${escapeHtml(tx.address)}">${escapeHtml(dict.portfolio.watchTour)} ↗</button>`
          : `<span>${escapeHtml(tx.city)}</span>`;

        return `
          <article class="sale-card${visible ? "" : " is-hidden"}">
            ${mediaHtml}
            <div class="sale-card__body">
              <div class="sale-card__meta-top">
                <span class="sale-card__status">${escapeHtml(statusText)}</span>
                <span class="sale-card__date">${escapeHtml(dateText)}</span>
              </div>
              <div class="sale-card__price-line tabular">${escapeHtml(tx.price)}</div>
              <div class="sale-card__address">${escapeHtml(tx.address)}</div>
              <div class="sale-card__specs">${escapeHtml(specsText)}</div>
              <div class="sale-card__footer">
                <span>DRE #02108484</span>
                ${footerRight}
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  function renderCommunities(dict) {
    const groupsEl = document.getElementById("city-groups");
    if (groupsEl) {
      groupsEl.innerHTML = dict.communities.groups
        .map(
          (group) => `
          <div>
            <div class="city-group__label">${escapeHtml(group.label)}</div>
            <div class="city-chips">
              ${group.cities
                .map(
                  (city) => `
                  <button type="button" class="city-chip${city === activeCity ? " is-active" : ""}" data-city="${escapeHtml(city)}">
                    ${escapeHtml(city)}
                  </button>`
                )
                .join("")}
            </div>
          </div>`
        )
        .join("");
    }
    renderCitySpotlight();
  }

  function renderCitySpotlight() {
    const spot = document.getElementById("city-spotlight");
    if (!spot) return;
    const info = DATA.communities[activeCity] || DATA.communities.Cupertino;
    const isZh = currentLang === "zh-CN";
    const region = isZh ? info.regionZh : info.regionEn;
    const desc = isZh ? info.descZh : info.descEn;
    const highlights = isZh ? info.highlightsZh : info.highlightsEn;

    spot.innerHTML = `
      <div class="city-spotlight__region">${escapeHtml(region)}</div>
      <h3 class="city-spotlight__name">${escapeHtml(activeCity)}</h3>
      <p class="city-spotlight__desc">${escapeHtml(desc)}</p>
      <ul class="city-spotlight__highlights">
        ${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
      </ul>
    `;
  }

  function renderGoalOptions(dict) {
    const select = document.getElementById("inquiry-goal");
    if (!select) return;
    const prevIdx = select.selectedIndex >= 0 ? select.selectedIndex : 0;
    select.innerHTML = dict.connect.fields.goals
      .map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`)
      .join("");
    if (prevIdx < select.options.length) select.selectedIndex = prevIdx;
  }

  /* ------------------------------------------------------------------------
     Birthday Keepsake Modal (Hidden Easter Egg)
     ------------------------------------------------------------------------ */
  function renderBirthdayKeepsake() {
    if (!BIRTHDAY) return;
    const copy = BIRTHDAY[currentLang] || BIRTHDAY.en;
    const kickerEl = document.getElementById("bday-kicker");
    const headingEl = document.getElementById("bday-heading");
    const cakeHintEl = document.getElementById("bday-cake-hint");
    const galleryEl = document.getElementById("bday-gallery");
    const letterEl = document.getElementById("bday-letter");
    const ctaEl = document.getElementById("bday-cta");

    if (kickerEl) kickerEl.textContent = copy.kicker;
    if (headingEl) headingEl.innerHTML = copy.headingHtml;
    if (cakeHintEl) cakeHintEl.textContent = candlesBlown ? copy.relightCta : copy.blowCta;
    if (ctaEl) ctaEl.textContent = copy.enterCta;

    if (galleryEl && Array.isArray(BIRTHDAY.photos)) {
      galleryEl.innerHTML = BIRTHDAY.photos
        .map((photo) => {
          const cap = currentLang === "zh-CN" ? photo.captionZh : photo.captionEn;
          const objPos = photo.objectPosition || "center 25%";
          return `
            <figure class="keepsake-photo">
              <div class="keepsake-photo__img">
                <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(cap)}" style="object-position: ${escapeHtml(objPos)};" loading="lazy" />
              </div>
              <figcaption class="keepsake-photo__caption">${escapeHtml(cap)}</figcaption>
            </figure>`;
        })
        .join("");
    }

    if (letterEl) {
      letterEl.innerHTML =
        copy.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("") +
        `<div class="birthday-letter__sign">${escapeHtml(copy.signature)}</div>`;
    }
  }

  function openBirthdayModal() {
    const modal = document.getElementById("birthday-modal");
    if (!modal) return;
    candlesBlown = false;
    const cakeBtn = document.getElementById("birthday-cake-btn");
    if (cakeBtn) cakeBtn.classList.remove("is-blown");
    renderBirthdayKeepsake();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    startCelebrationRibbons(true);
  }

  function closeBirthdayModal() {
    const modal = document.getElementById("birthday-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    stopCelebrationRibbons();
  }

  function toggleBirthdayCandles() {
    const cakeBtn = document.getElementById("birthday-cake-btn");
    if (!cakeBtn) return;
    candlesBlown = !candlesBlown;
    cakeBtn.classList.toggle("is-blown", candlesBlown);
    renderBirthdayKeepsake();
    if (candlesBlown) {
      spawnRibbonBurst(window.innerWidth * 0.5, window.innerHeight * 0.34, 48);
    }
  }

  /* Festive Twirling Ribbons (彩带), Streamers & Champagne Confetti Canvas */
  const RIBBON_PALETTE = [
    "#D9B472", // champagne gold
    "#F2C6B8", // blush rose
    "#E58F7C", // warm coral
    "#F6EFE3", // pearl ivory
    "#C89D54", // antique bronze gold
    "#E9B7C4", // soft peony pink
    "#B8D4CE", // soft eucalyptus mist
    "#F5DC9C", // warm candlelit gold
  ];

  function createRibbonPiece(fromBurst, originX, originY) {
    const isRibbon = Math.random() < 0.62;
    const isCurly = isRibbon && Math.random() < 0.45;
    if (fromBurst) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 6.8;
      return {
        x: originX + (Math.random() - 0.5) * 30,
        y: originY + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.4,
        gravity: 0.085 + Math.random() * 0.04,
        drag: 0.985,
        w: isRibbon ? 14 + Math.random() * 14 : 6 + Math.random() * 5,
        h: isRibbon ? 4 + Math.random() * 3.5 : 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        tilt: Math.random() * Math.PI * 2,
        vtilt: 0.08 + Math.random() * 0.12,
        wave: Math.random() * Math.PI * 2,
        isRibbon,
        isCurly,
        loop: false,
        alpha: 0.95,
        color: RIBBON_PALETTE[Math.floor(Math.random() * RIBBON_PALETTE.length)],
      };
    }

    return {
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.75,
      vx: (Math.random() - 0.5) * 0.9,
      vy: 1.05 + Math.random() * 1.45,
      gravity: 0,
      drag: 1,
      w: isRibbon ? 16 + Math.random() * 16 : 6 + Math.random() * 5,
      h: isRibbon ? 4 + Math.random() * 3.5 : 4 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.055,
      tilt: Math.random() * Math.PI * 2,
      vtilt: 0.06 + Math.random() * 0.08,
      wave: Math.random() * Math.PI * 2,
      isRibbon,
      isCurly,
      loop: true,
      alpha: 0.88,
      color: RIBBON_PALETTE[Math.floor(Math.random() * RIBBON_PALETTE.length)],
    };
  }

  function spawnRibbonBurst(x, y, count) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < count; i++) {
      celebrationPieces.push(createRibbonPiece(true, x, y));
    }
  }

  function startCelebrationRibbons(withOpeningBurst) {
    const canvas = document.getElementById("birthday-canvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    stopCelebrationRibbons();

    const ambientCount = Math.min(72, Math.max(40, Math.floor(window.innerWidth / 20)));
    celebrationPieces = Array.from({ length: ambientCount }, () =>
      createRibbonPiece(false, 0, 0)
    );

    if (withOpeningBurst) {
      // Celebratory ribbon pop from both left and right sides
      spawnRibbonBurst(window.innerWidth * 0.14, window.innerHeight * 0.25, 28);
      spawnRibbonBurst(window.innerWidth * 0.86, window.innerHeight * 0.25, 28);
    }

    function drawPiece(p) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const flipScale = 0.28 + 0.72 * Math.abs(Math.cos(p.tilt));
      ctx.scale(1, flipScale);

      if (p.isCurly) {
        // Serpentine curling streamer ribbon
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(2.6, p.h * 0.7);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-p.w * 0.6, 0);
        ctx.bezierCurveTo(
          -p.w * 0.2,
          -p.h * 2.1,
          p.w * 0.2,
          p.h * 2.1,
          p.w * 0.6,
          0
        );
        ctx.stroke();
      } else if (p.isRibbon) {
        // Tapered fluttering ribbon strip
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
      } else {
        // Soft metallic confetti dot
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.w * 0.5, p.h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function frame() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = celebrationPieces.length - 1; i >= 0; i--) {
        const p = celebrationPieces[i];
        p.wave += 0.032;
        p.tilt += p.vtilt;
        p.rot += p.vrot;

        if (p.loop) {
          p.x += p.vx + Math.sin(p.wave) * 0.75;
          p.y += p.vy;
          if (p.y > window.innerHeight + 35) {
            p.y = -25;
            p.x = Math.random() * window.innerWidth;
          }
        } else {
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx + Math.sin(p.wave) * 0.45;
          p.y += p.vy;
          if (p.y > window.innerHeight * 0.72) {
            p.alpha -= 0.015;
          }
          if (p.alpha <= 0 || p.y > window.innerHeight + 50) {
            celebrationPieces.splice(i, 1);
            continue;
          }
        }
        drawPiece(p);
      }
      confettiAnimId = requestAnimationFrame(frame);
    }

    confettiAnimId = requestAnimationFrame(frame);
  }

  function stopCelebrationRibbons() {
    if (confettiAnimId !== null) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }
    celebrationPieces = [];
    const canvas = document.getElementById("birthday-canvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  /* ------------------------------------------------------------------------
     Video & QR Modals
     ------------------------------------------------------------------------ */
  function openVideoModal(videoId, title) {
    const modal = document.getElementById("video-modal");
    const frame = document.getElementById("video-iframe");
    const titleEl = document.getElementById("video-modal-title");
    if (!modal || !frame) return;

    if (titleEl) titleEl.textContent = title || "Property Video Tour";
    frame.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeVideoModal() {
    const modal = document.getElementById("video-modal");
    const frame = document.getElementById("video-iframe");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (frame) frame.src = "";
  }

  function openQrModal(src, title) {
    const modal = document.getElementById("qr-modal");
    const img = document.getElementById("qr-modal-img");
    const titleEl = document.getElementById("qr-modal-title");
    if (!modal || !img) return;
    img.src = src;
    img.alt = title;
    if (titleEl) titleEl.textContent = title;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeQrModal() {
    const modal = document.getElementById("qr-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  /* ------------------------------------------------------------------------
     Init & Event Listeners
     ------------------------------------------------------------------------ */
  function init() {
    // Sticky header transition
    const header = document.getElementById("site-header");
    function onScroll() {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 40);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Mobile drawer
    const menuBtn = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const open = !drawer.classList.contains("is-open");
        drawer.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        document.body.classList.toggle("modal-open", open);
      });
      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          drawer.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
          document.body.classList.remove("modal-open");
        });
      });
      window.addEventListener("resize", () => {
        if (window.innerWidth > 900 && drawer.classList.contains("is-open")) {
          drawer.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
          document.body.classList.remove("modal-open");
        }
      });
    }

    // Language switchers
    document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyLanguage(btn.getAttribute("data-lang-switch"));
      });
    });

    // Portfolio filter tabs
    document.querySelectorAll("[data-filter]").forEach((tab) => {
      tab.addEventListener("click", () => {
        currentFilter = tab.getAttribute("data-filter") || "all";
        document.querySelectorAll("[data-filter]").forEach((t) => {
          t.classList.toggle("is-active", t === tab);
        });
        renderTransactions();
      });
    });

    // Delegate click for Video Tour cards & Community chips
    document.addEventListener("click", (e) => {
      const videoTrigger = e.target.closest("[data-video-id]");
      if (videoTrigger) {
        openVideoModal(
          videoTrigger.getAttribute("data-video-id"),
          videoTrigger.getAttribute("data-video-title")
        );
        return;
      }

      const cityBtn = e.target.closest("[data-city]");
      if (cityBtn) {
        activeCity = cityBtn.getAttribute("data-city");
        document.querySelectorAll("[data-city]").forEach((b) => {
          b.classList.toggle("is-active", b.getAttribute("data-city") === activeCity);
        });
        renderCitySpotlight();
        return;
      }

      const qrBtn = e.target.closest("[data-qr-src]");
      if (qrBtn) {
        const titleKey = qrBtn.getAttribute("data-qr-title-key");
        const title = getNested(DATA.i18n[currentLang], titleKey) || "QR Code";
        openQrModal(qrBtn.getAttribute("data-qr-src"), title);
      }
    });

    // Modal close triggers
    document.querySelectorAll("[data-close-video]").forEach((el) => {
      el.addEventListener("click", closeVideoModal);
    });
    document.querySelectorAll("[data-close-qr]").forEach((el) => {
      el.addEventListener("click", closeQrModal);
    });
    document.querySelectorAll("[data-close-birthday]").forEach((el) => {
      el.addEventListener("click", closeBirthdayModal);
    });

    // Hidden Easter Egg star trigger in footer
    const keepsakeStar = document.getElementById("keepsake-star");
    if (keepsakeStar) {
      keepsakeStar.addEventListener("click", openBirthdayModal);
    }

    // Interactive Birthday Cake candles blow-out / relight
    const cakeBtn = document.getElementById("birthday-cake-btn");
    if (cakeBtn) {
      cakeBtn.addEventListener("click", toggleBirthdayCandles);
    }

    // Escape closes active modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeVideoModal();
        closeQrModal();
        closeBirthdayModal();
      }
    });

    // Inquiry form -> structured mailto to Kerry
    const form = document.getElementById("inquiry-form");
    const feedback = document.getElementById("form-feedback");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = (document.getElementById("inquiry-name")?.value || "").trim();
        const email = (document.getElementById("inquiry-email")?.value || "").trim();
        const goal = (document.getElementById("inquiry-goal")?.value || "").trim();
        const area = (document.getElementById("inquiry-area")?.value || "").trim();
        const message = (document.getElementById("inquiry-message")?.value || "").trim();

        const subject = `[Bay Area Real Estate Inquiry] ${goal}${name ? " — " + name : ""}`;
        const lines = [
          `Hi Kerry,`,
          ``,
          `Name: ${name || "Not provided"}`,
          `Email: ${email || "Not provided"}`,
          `Inquiry Type: ${goal}`,
          `Preferred Area(s): ${area || "Bay Area"}`,
          ``,
          `Message:`,
          message || "(Please let me know a good time to connect.)",
        ];
        const mailto = `mailto:Kerrywangoffers@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
        if (feedback) {
          feedback.textContent = DATA.i18n[currentLang].connect.formFeedback;
        }
        window.location.href = mailto;
      });
    }

    // Scroll reveal
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    // Initial render
    applyLanguage(currentLang);

    // Optional Birthday Gift Reveal URL trigger (?birthday=1 or #birthday)
    const params = new URLSearchParams(window.location.search);
    if (params.get("birthday") === "1" || params.get("gift") === "1" || window.location.hash === "#birthday") {
      // Default birthday reveal card to Chinese unless user explicitly asked for English
      if (!params.get("lang")) {
        applyLanguage("zh-CN");
      }
      setTimeout(openBirthdayModal, 550);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
