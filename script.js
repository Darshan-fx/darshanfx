(() => {
  "use strict";

  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector("[data-nav-menu]");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const workCards = document.querySelectorAll(".work-card");
  const revealItems = document.querySelectorAll(".reveal");
  const backToTop = document.querySelector(".back-to-top");
  const form = document.querySelector(".contact-form");
  const formStatus = document.querySelector(".form-status");
  const year = document.querySelector("#year");
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeIcon = document.querySelector("[data-theme-icon]");
  let liveWhatsappNumber = "918503925764";

  /* =========================
     1. Project Galleries (single source of truth)
     ========================= */
  const projectGalleries = {
    "event-launch": {
      title: "Event Launch Poster",
      category: "Posters",
      description:
        "A complete poster design project with multiple campaign variations and visual directions.",
      meta: ["Campaign Poster", "Print & Digital", "Adobe Photoshop"],
      images: [
        "assets/images/projects/event-launch/1.webp",
        "assets/images/projects/event-launch/2.webp",
        "assets/images/projects/event-launch/3.webp",
      ],
    },
    "youtube-thumbnail": {
      title: "Creator Video Thumbnail",
      category: "Thumbnails",
      description:
        "Thumbnail design variations focused on contrast, clarity, and scroll-stopping visual impact.",
      meta: ["16:9 YouTube Format", "High-CTR Hierarchy", "Adobe Photoshop"],
      images: [
        "assets/images/projects/youtube-thumbnail/1.webp",
        "assets/images/projects/youtube-thumbnail/2.webp",
        "assets/images/projects/youtube-thumbnail/3.webp",
        "assets/images/projects/youtube-thumbnail/4.webp",
        "assets/images/projects/youtube-thumbnail/5.webp",
      ],
    },
    branding: {
      title: "Business Brand Graphics",
      category: "Branding",
      description:
        "Branding graphics, mockups, identity previews, and professional visual presentation.",
      meta: ["Brand Creatives", "Ad & Social Ready", "Photoshop & Illustrator"],
      images: [
        "assets/images/projects/branding/1.webp",
        "assets/images/projects/branding/2.webp",
        "assets/images/projects/branding/3.webp",
        "assets/images/projects/branding/4.webp",
      ],
    },
    "social-media": {
      title: "Promotion Creative Set",
      category: "Social Media",
      description:
        "A set of social media creatives designed for promotional campaigns and brand communication.",
      meta: ["Feed & Story Series", "Campaign Visuals", "HD Exports"],
      images: [
        "assets/images/projects/social-media/1.webp",
        "assets/images/projects/social-media/2.webp",
        "assets/images/projects/social-media/3.webp",
        "assets/images/projects/social-media/4.webp",
        "assets/images/projects/social-media/5.webp",
        "assets/images/projects/social-media/6.webp",
      ],
    },
    mockup: {
      title: "Premium Mockup Presentation",
      category: "Mockups",
      description:
        "Mockup presentation images showing how the final design looks in realistic placements.",
      meta: ["Product Mockups", "Client Presentations", "Realistic Lighting"],
      images: [
        "assets/images/projects/mockup/1.webp",
        "assets/images/projects/mockup/2.webp",
        "assets/images/projects/mockup/3.webp",
        "assets/images/projects/mockup/4.webp",
        "assets/images/projects/mockup/5.webp",
        "assets/images/projects/mockup/6.webp",
        "assets/images/projects/mockup/7.webp",
        "assets/images/projects/mockup/8.webp",
        "assets/images/projects/mockup/9.webp",
      ],
    },
    "political-poster": {
      title: "Public Campaign Poster",
      category: "Posters",
      description:
        "Political and public campaign poster visuals with clear message hierarchy.",
      meta: ["Public Outreach", "Print & WhatsApp Ready", "Bold Typography"],
      images: [
        "assets/images/projects/political-poster/1.webp",
        "assets/images/projects/political-poster/2.webp",
        "assets/images/projects/political-poster/3.webp",
        "assets/images/projects/political-poster/4.webp",
        "assets/images/projects/political-poster/5.webp",
      ],
    },
    "15-august": {
      title: "15 August — Independence Day Series",
      category: "Featured Collection",
      description:
        "Independence Day creative collection featuring 13 custom poster variations.",
      meta: ["13 Poster Series", "Festival Campaigns", "Print & Social HD"],
      images: Array.from(
        { length: 13 },
        (_, i) => `15-August/images/${i + 1}.webp`
      ),
    },
  };

  /* =========================
     2. Theme Toggle
     ========================= */
  const savedTheme = localStorage.getItem("darshanfx-theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-theme");
  }

  function updateThemeIcon() {
    const isDark = document.body.classList.contains("dark-theme");
    if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  updateThemeIcon();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("dark-theme");
      const isDark = document.body.classList.contains("dark-theme");
      localStorage.setItem("darshanfx-theme", isDark ? "dark" : "light");
      updateThemeIcon();
    });
  }

  /* =========================
     3. Copyright Year
     ========================= */
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  /* =========================
     4. Mobile Navigation Menu
     ========================= */
  function closeMenu() {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
    navMenu.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      navToggle.setAttribute("aria-label", !isOpen ? "Close menu" : "Open menu");
      navMenu.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });

    navMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* =========================
     5. Portfolio Filter Tabs
     ========================= */
  const portfolioGrid = document.querySelector(".portfolio-grid");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((item) => {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");

      if (portfolioGrid) {
        portfolioGrid.classList.toggle("is-filtered", filter !== "all");
      }

      workCards.forEach((card) => {
        const shouldShow = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !shouldShow);
        if (shouldShow) card.classList.add("is-visible");
      });
    });
  });

  /* =========================
     5b. Active Nav Scroll Spy
     ========================= */
  const navLinks = Array.from(document.querySelectorAll('.nav-menu > a:not(.nav-cta)'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute("href")?.replace("#", "");
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (observedSections.length && "IntersectionObserver" in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === activeId;
            link.classList.toggle("is-active", isMatch);
            if (isMatch) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
    );
    observedSections.forEach((sec) => spyObserver.observe(sec));
  }

  /* =========================
     6. Scroll Reveal & Count-Up
     ========================= */
  if (revealItems.length) {
    revealItems.forEach((item, index) => {
      const delay = Math.min((index % 6) * 60, 300);
      item.style.setProperty("--reveal-delay", `${delay}ms`);
    });

    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
      );
      revealItems.forEach((item) => revealObserver.observe(item));
    } else {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    }
  }

  const countNumbers = document.querySelectorAll(".count-number");
  const runningAnimations = new Map();

  function resetCounter(counter) {
    const suffix = counter.dataset.suffix || "";
    counter.textContent = `0${suffix}`;
  }

  function animateCount(counter) {
    const target = Number(counter.dataset.count);
    const suffix = counter.dataset.suffix || "";
    const duration = target > 100 ? 1500 : 850;

    if (runningAnimations.has(counter)) {
      cancelAnimationFrame(runningAnimations.get(counter));
    }

    let startTime = null;

    function tick(now) {
      if (!startTime) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = `${Math.floor(eased * target)}${suffix}`;

      if (progress < 1) {
        runningAnimations.set(counter, requestAnimationFrame(tick));
      } else {
        counter.textContent = `${target}${suffix}`;
        runningAnimations.delete(counter);
      }
    }

    resetCounter(counter);
    runningAnimations.set(counter, requestAnimationFrame(tick));
  }

  if (countNumbers.length && "IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCount(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );
    countNumbers.forEach((counter) => {
      resetCounter(counter);
      countObserver.observe(counter);
    });
  }

  /* =========================
     7. Back to Top
     ========================= */
  function handleScroll() {
    if (!backToTop) return;
    backToTop.classList.toggle("is-visible", window.scrollY > 520);
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* =========================
     8. Contact Form -> WhatsApp (new tab)
     ========================= */
  if (form && formStatus) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        formStatus.textContent = "Please complete all required fields.";
        form.reportValidity();
        return;
      }

      const data = new FormData(form);
      const message =
        `Hi DarshanFx, I want to start a design project.\n\n` +
        `Name: ${data.get("name")}\n` +
        `Email: ${data.get("email")}\n` +
        `Project Type: ${data.get("service")}\n\n` +
        `Project Details:\n${data.get("message")}`;

      const whatsappURL = `https://wa.me/${liveWhatsappNumber}?text=${encodeURIComponent(message)}`;
      formStatus.textContent =
        "Opening WhatsApp in a new tab with your project details...";
      window.open(whatsappURL, "_blank", "noopener,noreferrer");
      form.reset();
    });
  }

  /* =========================
     9. City Hover Flip Card
     ========================= */
  const cityCard = document.querySelector(".city-card");
  const cityName = document.querySelector(".city-name");

  if (cityCard && cityName) {
    const cities = [
      "Jaipur",
      "Jodhpur",
      "Bikaner",
      "Churu",
      "Ratangarh",
      "Parsneu",
    ];
    let cityTimer = null;

    cityCard.addEventListener("mouseenter", () => {
      clearInterval(cityTimer);
      let index = 0;
      cityName.textContent = cities[index];
      cityTimer = setInterval(() => {
        index++;
        cityName.textContent = cities[index];
        if (index === cities.length - 1) clearInterval(cityTimer);
      }, 320);
    });

    cityCard.addEventListener("mouseleave", () => {
      clearInterval(cityTimer);
      cityName.textContent = "Parsneu";
    });
  }

  /* =========================
     9b. Copy Email Button
     ========================= */
  const copyEmailBtn = document.querySelector("[data-copy-email]");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.copyEmail;
      if (!email) return;
      const original = copyEmailBtn.textContent;
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = "Copied: " + email;
        copyEmailBtn.classList.add("is-copied");
      } catch {
        copyEmailBtn.textContent = email;
      }
      setTimeout(() => {
        copyEmailBtn.textContent = original;
        copyEmailBtn.classList.remove("is-copied");
      }, 2400);
    });
  }

  /* =========================
     10. Project Gallery Lightbox Modal
     ========================= */
  const projectModal = document.querySelector("[data-project-modal]");
  const projectClose = document.querySelector("[data-project-close]");
  const projectMainImg = document.querySelector("[data-project-main-img]");
  const projectTitle = document.querySelector("[data-project-title]");
  const projectCategory = document.querySelector("[data-project-category]");
  const projectDescription = document.querySelector("[data-project-description]");
  const projectMeta = document.querySelector("[data-project-meta]");
  const projectCounter = document.querySelector("[data-project-counter]");
  const projectCta = document.querySelector("[data-project-cta]");
  const projectThumbnails = document.querySelector("[data-project-thumbnails]");
  const projectPrev = document.querySelector("[data-project-prev]");
  const projectNext = document.querySelector("[data-project-next]");

  let activeProject = null;
  let activeProjectIndex = 0;

  function renderProjectImage() {
    if (!activeProject || !projectMainImg || !projectThumbnails) return;

    const imageSrc = activeProject.images[activeProjectIndex];
    projectMainImg.src = imageSrc;
    projectMainImg.alt = `${activeProject.title} preview ${activeProjectIndex + 1}`;

    if (projectCounter) {
      projectCounter.textContent = `${activeProjectIndex + 1} / ${activeProject.images.length}`;
    }

    projectThumbnails.innerHTML = "";
    const fragment = document.createDocumentFragment();

    activeProject.images.forEach((src, index) => {
      const thumbBtn = document.createElement("button");
      thumbBtn.className = `project-thumb${index === activeProjectIndex ? " is-active" : ""}`;
      thumbBtn.type = "button";
      thumbBtn.setAttribute("aria-label", `Open image ${index + 1}`);

      const thumbImg = document.createElement("img");
      thumbImg.src = src;
      thumbImg.alt = "";
      thumbImg.loading = "lazy";
      thumbImg.decoding = "async";

      thumbBtn.appendChild(thumbImg);
      thumbBtn.addEventListener("click", () => {
        activeProjectIndex = index;
        renderProjectImage();
      });

      fragment.appendChild(thumbBtn);
    });

    projectThumbnails.appendChild(fragment);
  }

  function openProjectModal(projectId, startIndex = 0) {
    const project = projectGalleries[projectId];
    if (!project || !projectModal) return;

    activeProject = project;
    activeProjectIndex = Math.max(
      0,
      Math.min(startIndex, project.images.length - 1)
    );

    if (projectTitle) projectTitle.textContent = project.title;
    if (projectCategory) projectCategory.textContent = project.category;
    if (projectDescription) projectDescription.textContent = project.description;
    if (projectMeta) {
      projectMeta.innerHTML = "";
      (project.meta || []).forEach((label) => {
        const chip = document.createElement("span");
        chip.textContent = label;
        projectMeta.appendChild(chip);
      });
    }
    if (projectCta) {
      const msg = `Hi DarshanFx, I loved your "${project.title}" project and want a similar design.`;
      projectCta.href = `https://wa.me/${liveWhatsappNumber}?text=${encodeURIComponent(msg)}`;
    }

    renderProjectImage();

    projectModal.classList.add("is-open");
    projectModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  // Hero showcase cards open their project modal directly
  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.dataset.openProject, 0);
    });
  });

  function closeProjectModal() {
    if (!projectModal || !projectMainImg) return;
    projectModal.classList.remove("is-open");
    projectModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    projectMainImg.removeAttribute("src");
    activeProject = null;
    activeProjectIndex = 0;
  }

  function showProjectNext() {
    if (!activeProject) return;
    activeProjectIndex = (activeProjectIndex + 1) % activeProject.images.length;
    renderProjectImage();
  }

  function showProjectPrev() {
    if (!activeProject) return;
    activeProjectIndex =
      (activeProjectIndex - 1 + activeProject.images.length) %
      activeProject.images.length;
    renderProjectImage();
  }

  if (projectNext) projectNext.addEventListener("click", showProjectNext);
  if (projectPrev) projectPrev.addEventListener("click", showProjectPrev);
  if (projectClose) projectClose.addEventListener("click", closeProjectModal);

  if (projectModal) {
    projectModal.addEventListener("click", (event) => {
      if (event.target === projectModal) closeProjectModal();
    });
  }

  /* =========================
     11. Fullscreen Image Zoom Viewer
     ========================= */
  const zoomViewer = document.getElementById("zoom-viewer");
  const zoomImage = document.getElementById("zoom-image");
  const zoomLevel = document.querySelector("[data-zoom-level]");
  const zoomOpenBtn = document.querySelector("[data-zoom-open]");
  const zoomCloseBtn = document.querySelector("[data-zoom-close]");

  let scale = 1;
  let moveX = 0;
  let moveY = 0;
  let dragging = false;
  let startX = 0;
  let startY = 0;

  function updateZoom() {
    if (!zoomImage || !zoomLevel) return;
    if (scale <= 1) {
      moveX = 0;
      moveY = 0;
    }
    zoomImage.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) scale(${scale})`;
    zoomLevel.textContent = `${Math.round(scale * 100)}%`;
  }

  function changeZoom(delta) {
    scale = Math.min(6, Math.max(1, scale + delta));
    updateZoom();
  }

  function resetZoom() {
    scale = 1;
    moveX = 0;
    moveY = 0;
    updateZoom();
  }

  function openZoom() {
    if (!zoomViewer || !zoomImage || !projectMainImg) return;
    const src = projectMainImg.currentSrc || projectMainImg.src;
    if (!src) return;
    zoomImage.src = src;
    zoomImage.alt = projectMainImg.alt || "Zoomed project image";
    resetZoom();
    zoomViewer.classList.add("is-open");
    zoomViewer.setAttribute("aria-hidden", "false");
  }

  function closeZoom() {
    if (!zoomViewer || !zoomImage) return;
    zoomViewer.classList.remove("is-open");
    zoomViewer.setAttribute("aria-hidden", "true");
    zoomImage.removeAttribute("src");
    dragging = false;
    resetZoom();
  }

  if (zoomOpenBtn) zoomOpenBtn.addEventListener("click", openZoom);
  if (projectMainImg) projectMainImg.addEventListener("click", openZoom);
  if (zoomCloseBtn) zoomCloseBtn.addEventListener("click", closeZoom);

  if (zoomViewer && zoomImage) {
    zoomViewer.addEventListener("click", (event) => {
      const control = event.target.closest("[data-zoom-action]");
      if (control) {
        const action = control.dataset.zoomAction;
        if (action === "in") changeZoom(0.25);
        if (action === "out") changeZoom(-0.25);
        if (action === "reset") resetZoom();
        return;
      }
      if (event.target === zoomViewer) closeZoom();
    });

    zoomViewer.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        changeZoom(event.deltaY < 0 ? 0.25 : -0.25);
      },
      { passive: false }
    );

    zoomImage.addEventListener("pointerdown", (event) => {
      if (scale <= 1) return;
      dragging = true;
      startX = event.clientX - moveX;
      startY = event.clientY - moveY;
      zoomImage.setPointerCapture?.(event.pointerId);
    });

    zoomImage.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      moveX = event.clientX - startX;
      moveY = event.clientY - startY;
      updateZoom();
    });

    zoomImage.addEventListener("pointerup", () => {
      dragging = false;
    });

    zoomImage.addEventListener("pointercancel", () => {
      dragging = false;
    });

    zoomImage.addEventListener("dblclick", () => {
      scale = scale > 1 ? 1 : 2.5;
      updateZoom();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (zoomViewer?.classList.contains("is-open")) {
      if (event.key === "Escape") closeZoom();
      if (event.key === "+" || event.key === "=") changeZoom(0.25);
      if (event.key === "-") changeZoom(-0.25);
      if (event.key === "0") resetZoom();
      return;
    }

    if (!projectModal?.classList.contains("is-open")) return;
    if (event.key === "Escape") closeProjectModal();
    if (event.key === "ArrowRight") showProjectNext();
    if (event.key === "ArrowLeft") showProjectPrev();
  });

  /* =========================
     12. Single-Pass Auto Collage Cards
     ========================= */
  const MAX_VISIBLE_TILES = 6;

  workCards.forEach((card) => {
    const projectButton = card.querySelector("[data-project]");
    const coverImg = card.querySelector(":scope > img");
    if (!projectButton) return;

    const projectId = projectButton.dataset.project;
    const project = projectGalleries[projectId];
    if (!project || !project.images.length) return;

    projectButton.addEventListener("click", (event) => {
      event.stopPropagation();
      openProjectModal(projectId, 0);
    });

    card.addEventListener("click", () => openProjectModal(projectId, 0));

    if (!coverImg) return;

    const collage = document.createElement("div");
    collage.className = "auto-project-collage";

    const isLandscape = card.dataset.layout === "landscape";
    const maxTiles = isLandscape ? 3 : MAX_VISIBLE_TILES;
    if (isLandscape) collage.dataset.layout = "landscape";

    const visibleImages = project.images.slice(0, maxTiles);
    collage.dataset.count = String(visibleImages.length);

    visibleImages.forEach((src, index) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "auto-collage-item";
      tile.setAttribute(
        "aria-label",
        `Open ${project.title} image ${index + 1}`
      );

      const img = document.createElement("img");
      img.src = src;
      img.alt = `${project.title} image ${index + 1}`;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => tile.classList.add("image-error"));

      tile.appendChild(img);
      tile.addEventListener("click", (event) => {
        event.stopPropagation();
        openProjectModal(projectId, index);
      });

      collage.appendChild(tile);
    });

    if (project.images.length > maxTiles) {
      const extraBadge = document.createElement("span");
      extraBadge.className = "auto-collage-more";
      extraBadge.textContent = `+${project.images.length - maxTiles}`;
      collage.lastElementChild?.appendChild(extraBadge);
    }

    coverImg.replaceWith(collage);
  });

  /* =========================
     13. Hero Primary Button Outer Border Beam
     ========================= */
  const heroPrimaryBtn = document.querySelector(".hero .hero-actions .btn-primary");

  if (heroPrimaryBtn) {
    const motionId = "dfx-cta-motion-path";
    heroPrimaryBtn.insertAdjacentHTML(
      "beforeend",
      `<svg class="dfx-border-svg" aria-hidden="true">
        <path class="dfx-border-base" pathLength="100"></path>
        <path class="dfx-border-glow" pathLength="100"></path>
        <path class="dfx-border-beam" pathLength="100"></path>
        <path id="${motionId}" fill="none" stroke="none"></path>
        <circle class="dfx-border-head-glow" r="8">
          <animateMotion class="dfx-motion-glow" dur="2.8s" repeatCount="indefinite"></animateMotion>
        </circle>
        <circle class="dfx-border-head" r="3">
          <animateMotion class="dfx-motion-head" dur="2.8s" repeatCount="indefinite"></animateMotion>
        </circle>
      </svg>`
    );

    const svg = heroPrimaryBtn.querySelector(".dfx-border-svg");
    const paths = svg.querySelectorAll(".dfx-border-base, .dfx-border-glow, .dfx-border-beam");
    const motionPath = svg.querySelector(`#${motionId}`);
    const motionGlow = svg.querySelector(".dfx-motion-glow");
    const motionHead = svg.querySelector(".dfx-motion-head");

    function updateBorderPath() {
      const w = heroPrimaryBtn.offsetWidth;
      const h = heroPrimaryBtn.offsetHeight;
      if (!w || !h) return;

      const pad = 8;
      const left = pad;
      const top = pad;
      const right = pad + w;
      const bottom = pad + h;
      const r = h / 2;

      const d = `M ${left + r} ${top} H ${right - r} A ${r} ${r} 0 0 1 ${right} ${top + r} V ${bottom - r} A ${r} ${r} 0 0 1 ${right - r} ${bottom} H ${left + r} A ${r} ${r} 0 0 1 ${left} ${bottom - r} V ${top + r} A ${r} ${r} 0 0 1 ${left + r} ${top} Z`;

      svg.setAttribute("viewBox", `0 0 ${w + pad * 2} ${h + pad * 2}`);
      paths.forEach((p) => p.setAttribute("d", d));
      motionPath.setAttribute("d", d);
      motionGlow.setAttribute("path", d);
      motionHead.setAttribute("path", d);
    }

  updateBorderPath();
    if ("ResizeObserver" in window) {
      new ResizeObserver(updateBorderPath).observe(heroPrimaryBtn);
    } else {
      window.addEventListener("resize", updateBorderPath, { passive: true });
    }
  }

  /* =========================
     14. Live Content Sync (data/content.json / /api/content)
     Updates portfolio dynamically when edited from /admin
     ========================= */
  function buildCollageForCard(card, project) {
    const projectId = project.id;
    const isLandscape = project.layout === "landscape";
    const maxTiles = isLandscape ? 3 : 6;

    const existing = card.querySelector(".auto-project-collage, :scope > img");
    const collage = document.createElement("div");
    collage.className = "auto-project-collage";
    if (isLandscape) collage.dataset.layout = "landscape";

    const visibleImages = project.images.slice(0, maxTiles);
    collage.dataset.count = String(visibleImages.length);

    visibleImages.forEach((src, index) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "auto-collage-item";
      tile.setAttribute("aria-label", `Open ${project.title} image ${index + 1}`);

      const img = document.createElement("img");
      img.src = src;
      img.alt = `${project.title} image ${index + 1}`;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => tile.classList.add("image-error"));

      tile.appendChild(img);
      tile.addEventListener("click", (event) => {
        event.stopPropagation();
        openProjectModal(projectId, index);
      });
      collage.appendChild(tile);
    });

    if (project.images.length > maxTiles) {
      const extraBadge = document.createElement("span");
      extraBadge.className = "auto-collage-more";
      extraBadge.textContent = `+${project.images.length - maxTiles}`;
      collage.lastElementChild?.appendChild(extraBadge);
    }

    if (existing) existing.replaceWith(collage);
  }

  function applyLiveContent(data) {
    if (!data || typeof data !== "object") return;

    const s = data.settings;
    if (s) {
      const availPill = document.querySelector(".availability-pill");
      if (availPill) {
        availPill.style.display = s.available === false ? "none" : "";
        const textNode = availPill.lastChild;
        if (textNode && s.availabilityText) textNode.textContent = ` ${s.availabilityText}`;
      }
      const h1Spans = document.querySelectorAll("#hero-title span");
      if (h1Spans[0] && s.heroTitleLine1) h1Spans[0].textContent = s.heroTitleLine1;
      if (h1Spans[1] && s.heroTitleLine2) h1Spans[1].textContent = s.heroTitleLine2;
      const heroSub = document.querySelector(".hero-subtitle");
      if (heroSub && s.heroSubtitle) heroSub.textContent = s.heroSubtitle;
      const note = document.querySelector(".contact-note");
      if (note && s.turnaroundNote) note.textContent = s.turnaroundNote;
      if (s.whatsappNumber) {
        const cleanWa = String(s.whatsappNumber).replace(/\D/g, "");
        if (cleanWa) {
          liveWhatsappNumber = cleanWa;
          document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => {
            link.href = link.href.replace(/https:\/\/wa\.me\/\d+/, `https://wa.me/${cleanWa}`);
          });
        }
      }
      if (s.email) {
        const copyBtn = document.querySelector("[data-copy-email]");
        if (copyBtn) copyBtn.dataset.copyEmail = s.email;
        const mailLink = document.querySelector('a[href^="mailto:"]');
        if (mailLink) {
          mailLink.href = `mailto:${s.email}`;
          const front = mailLink.querySelector(".flip-front");
          if (front) front.textContent = `Email: ${s.email}`;
        }
      }
      if (s.location) {
        const locFront = document.querySelector(".city-card .flip-front");
        if (locFront) locFront.textContent = `Location: ${s.location}`;
      }
      if (s.yearsExperience) {
        const yearsEl = document.querySelector(".stats-grid article strong:not(.count-number)");
        if (yearsEl) yearsEl.textContent = s.yearsExperience;
      }
      if (typeof s.designsCreated === "number" && s.designsCreated > 0) {
        const countEl = document.querySelector(".count-number");
        if (countEl) {
          countEl.dataset.count = String(s.designsCreated);
          const suffix = countEl.dataset.suffix || "";
          if (countEl.textContent !== `0${suffix}`) {
            countEl.textContent = `${s.designsCreated}${suffix}`;
          }
        }
      }
    }

    if (Array.isArray(data.projects) && data.projects.length && portfolioGrid) {
      Object.keys(projectGalleries).forEach((k) => delete projectGalleries[k]);
      portfolioGrid.innerHTML = "";

      data.projects.forEach((p) => {
        projectGalleries[p.id] = {
          title: p.title,
          category: p.categoryLabel || p.category,
          description: p.description || "",
          meta: Array.isArray(p.meta) ? p.meta : [],
          images: Array.isArray(p.images) ? p.images : [],
        };

        const card = document.createElement("article");
        card.className = `work-card reveal is-visible${p.featured ? " work-card-featured" : ""}`;
        card.dataset.category = p.category;
        if (p.layout === "landscape") card.dataset.layout = "landscape";

        const img = document.createElement("img");
        img.src = p.images[0] || "";
        img.alt = p.title;
        img.loading = "lazy";

        const content = document.createElement("div");
        content.className = "work-content";
        const meta = document.createElement("div");
        meta.className = "work-meta";
        const tag = document.createElement("span");
        tag.className = "work-tag";
        tag.textContent = `${p.categoryLabel || p.category} • ${p.images.length} ${p.unitLabel || "Designs"}`;
        const h3 = document.createElement("h3");
        h3.textContent = p.title;
        meta.append(tag, h3);

        const btn = document.createElement("button");
        btn.className = "project-preview-btn";
        btn.type = "button";
        btn.dataset.project = p.id;
        btn.setAttribute("aria-label", `View ${p.title}`);
        btn.textContent = "View Project";
        btn.addEventListener("click", (event) => {
          event.stopPropagation();
          openProjectModal(p.id, 0);
        });

        content.append(meta, btn);
        card.append(img, content);
        card.addEventListener("click", () => openProjectModal(p.id, 0));
        buildCollageForCard(card, p);
        portfolioGrid.appendChild(card);
      });

      // Re-apply active filter if one is selected
      const activeFilter = document.querySelector(".filter-btn.active")?.dataset.filter || "all";
      portfolioGrid.classList.toggle("is-filtered", activeFilter !== "all");
      portfolioGrid.querySelectorAll(".work-card").forEach((card) => {
        card.classList.toggle("is-hidden", !(activeFilter === "all" || card.dataset.category === activeFilter));
      });

      // Keep filter buttons synced with dynamically replaced cards
      filterButtons.forEach((btn) => {
        btn.onclick = () => {
          const f = btn.dataset.filter;
          portfolioGrid.querySelectorAll(".work-card").forEach((card) => {
            const show = f === "all" || card.dataset.category === f;
            card.classList.toggle("is-hidden", !show);
          });
        };
      });
    }

    if (Array.isArray(data.testimonials) && data.testimonials.length) {
      const tGrid = document.querySelector(".testimonial-grid");
      if (tGrid) {
        tGrid.innerHTML = "";
        data.testimonials.forEach((t) => {
          const card = document.createElement("article");
          card.className = "testimonial-card reveal is-visible";
          const quote = document.createElement("p");
          quote.textContent = `"${t.quote}"`;
          const author = document.createElement("strong");
          author.textContent = t.author;
          const role = document.createElement("span");
          role.textContent = t.role || "";
          card.append(quote, author, role);
          tGrid.appendChild(card);
        });
      }
    }
  }

  // Only swap content when /api/content returns a valid live payload
  fetch("/api/content", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && data.projects) applyLiveContent(data);
    })
    .catch(() => {
      // Static fallback already rendered in HTML
    });
})();
