(() => {
  "use strict";

  const authLoading = document.getElementById("auth-loading");
  const loginView = document.getElementById("login-view");
  const dashboardView = document.getElementById("dashboard-view");
  const loginForm = document.getElementById("login-form");
  const loginError = document.getElementById("login-error");
  const loginSubmit = document.getElementById("login-submit");
  const togglePassBtn = document.getElementById("toggle-password");
  const passwordInput = document.getElementById("login-password");
  const signedInUser = document.getElementById("signed-in-user");
  const unsavedBadge = document.getElementById("unsaved-badge");
  const publishBtn = document.getElementById("publish-btn");
  const logoutBtn = document.getElementById("logout-btn");
  const backupBtn = document.getElementById("backup-btn");
  const addProjectBtn = document.getElementById("add-project-btn");
  const addTestimonialBtn = document.getElementById("add-testimonial-btn");
  const projectsList = document.getElementById("projects-list");
  const testimonialsList = document.getElementById("testimonials-list");
  const toastEl = document.getElementById("toast");

  let state = null;
  let dirty = false;
  let toastTimer = null;

  function showToast(msg, type = "info") {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.className = `toast ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 3800);
  }

  function setDirty(value) {
    dirty = value;
    unsavedBadge?.classList.toggle("hidden", !dirty);
  }

  function showView(view) {
    authLoading.classList.toggle("hidden", view !== "loading");
    loginView.classList.toggle("hidden", view !== "login");
    dashboardView.classList.toggle("hidden", view !== "dashboard");
  }

  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function makeField(labelText, inputEl) {
    const wrap = makeEl("div", "field");
    const label = makeEl("label", "", labelText);
    wrap.append(label, inputEl);
    return wrap;
  }

  /* =========================
     Auth Flow
     ========================= */
  togglePassBtn?.addEventListener("click", () => {
    const showing = passwordInput.type === "text";
    passwordInput.type = showing ? "password" : "text";
    togglePassBtn.textContent = showing ? "Show" : "Hide";
    togglePassBtn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });

  async function checkSession() {
    try {
      const res = await fetch("/api/auth", { credentials: "same-origin" });
      if (!res.ok) {
        showView("login");
        return;
      }
      const data = await res.json();
      if (data.authenticated) {
        signedInUser.textContent = `Signed in as ${data.username}`;
        await loadContent();
        showView("dashboard");
      } else {
        showView("login");
      }
    } catch {
      showView("login");
    }
  }

  loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginError.classList.add("hidden");
    loginSubmit.disabled = true;
    loginSubmit.textContent = "Signing in...";

    const username = document.getElementById("login-username").value.trim();
    const password = passwordInput.value;

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ action: "login", username, password }),
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (!res.ok) {
        loginError.textContent =
          data.error ||
          "Admin API unavailable here. Deploy to Vercel with env vars (see ADMIN-SETUP.md).";
        loginError.classList.remove("hidden");
        return;
      }

      passwordInput.value = "";
      signedInUser.textContent = `Signed in as ${data.username}`;
      await loadContent();
      showView("dashboard");
      showToast("Signed in successfully.", "success");
    } catch {
      loginError.textContent =
        "Could not reach /api/auth. Run on Vercel or `vercel dev`.";
      loginError.classList.remove("hidden");
    } finally {
      loginSubmit.disabled = false;
      loginSubmit.textContent = "Sign In";
    }
  });

  logoutBtn?.addEventListener("click", async () => {
    if (dirty && !confirm("You have unsaved changes. Logout anyway?")) return;
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ action: "logout" }),
    }).catch(() => {});
    state = null;
    setDirty(false);
    showView("login");
    showToast("Logged out.");
  });

  /* =========================
     Tabs
     ========================= */
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      document.querySelectorAll(".panel").forEach((panel) => {
        panel.classList.toggle("hidden", panel.id !== `tab-${target}`);
      });
    });
  });

  /* =========================
     Content Loading & Saving
     ========================= */
  async function loadContent() {
    const res = await fetch("/api/content", { cache: "no-store", credentials: "same-origin" });
    if (!res.ok) throw new Error("Failed to load content");
    state = await res.json();
    setDirty(false);
    renderSettings();
    renderProjects();
    renderTestimonials();
  }

  publishBtn?.addEventListener("click", async () => {
    if (!state) return;
    publishBtn.disabled = true;
    publishBtn.textContent = "Publishing...";

    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(state),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          showView("login");
        }
        showToast(data.error || "Failed to publish changes.", "error");
        return;
      }
      state = data.content || state;
      setDirty(false);
      showToast("Published live! Changes committed to GitHub.", "success");
    } catch {
      showToast("Network error while publishing.", "error");
    } finally {
      publishBtn.disabled = false;
      publishBtn.textContent = "Publish Live";
    }
  });

  backupBtn?.addEventListener("click", () => {
    if (!state) return;
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "darshanfx-content-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  window.addEventListener("beforeunload", (event) => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = "";
  });

  /* =========================
     Settings Editor
     ========================= */
  function bindSetting(id, key, isBool = false, isNum = false) {
    const el = document.getElementById(id);
    if (!el || !state?.settings) return;
    if (isBool) el.checked = Boolean(state.settings[key]);
    else el.value = state.settings[key] ?? "";

    el.oninput = () => {
      if (isBool) state.settings[key] = el.checked;
      else if (isNum) state.settings[key] = Number(el.value) || 0;
      else state.settings[key] = el.value;
      setDirty(true);
    };
  }

  function renderSettings() {
    bindSetting("set-available", "available", true);
    bindSetting("set-availability-text", "availabilityText");
    bindSetting("set-hero-1", "heroTitleLine1");
    bindSetting("set-hero-2", "heroTitleLine2");
    bindSetting("set-hero-sub", "heroSubtitle");
    bindSetting("set-whatsapp", "whatsappNumber");
    bindSetting("set-email", "email");
    bindSetting("set-location", "location");
    bindSetting("set-years", "yearsExperience");
    bindSetting("set-designs", "designsCreated", false, true);
    bindSetting("set-turnaround", "turnaroundNote");
  }

  /* =========================
     Projects Editor + Real Image Upload
     ========================= */
  async function uploadProjectImage(project, file) {
    if (file.size > 3 * 1024 * 1024) {
      showToast("Image must be under 3 MB.", "error");
      return;
    }

    const dataBase64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Read failed"));
      reader.readAsDataURL(file);
    });

    showToast(`Uploading ${file.name}...`);
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({
        slug: project.id,
        filename: file.name,
        contentType: file.type,
        dataBase64,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Upload failed.", "error");
      return;
    }

    project.images.push(data.path);
    setDirty(true);
    renderProjects();
    showToast("Image uploaded! Click Publish Live to save project list.", "success");
  }

  addProjectBtn?.addEventListener("click", () => {
    if (!state) return;
    const slug = `project-${Date.now().toString(36)}`;
    state.projects.unshift({
      id: slug,
      title: "New Design Project",
      category: "posters",
      categoryLabel: "Posters",
      unitLabel: "Designs",
      layout: "collage",
      featured: false,
      description: "Project description...",
      meta: ["Print & Digital", "Adobe Photoshop"],
      images: ["assets/images/projects/event-launch/1.webp"],
    });
    setDirty(true);
    renderProjects();
  });

  function renderProjects() {
    if (!projectsList || !state) return;
    projectsList.innerHTML = "";

    state.projects.forEach((project, idx) => {
      const card = makeEl("article", "editor-card");

      const head = makeEl("div", "editor-card-head");
      const heading = makeEl("h3", "", `${idx + 1}. ${project.title || "Untitled"}`);
      const actions = makeEl("div", "editor-card-actions");

      const upBtn = makeEl("button", "btn btn-ghost btn-sm", "↑");
      upBtn.type = "button";
      upBtn.disabled = idx === 0;
      upBtn.addEventListener("click", () => {
        [state.projects[idx - 1], state.projects[idx]] = [
          state.projects[idx],
          state.projects[idx - 1],
        ];
        setDirty(true);
        renderProjects();
      });

      const downBtn = makeEl("button", "btn btn-ghost btn-sm", "↓");
      downBtn.type = "button";
      downBtn.disabled = idx === state.projects.length - 1;
      downBtn.addEventListener("click", () => {
        [state.projects[idx + 1], state.projects[idx]] = [
          state.projects[idx],
          state.projects[idx + 1],
        ];
        setDirty(true);
        renderProjects();
      });

      const delBtn = makeEl("button", "btn btn-danger btn-sm", "Delete");
      delBtn.type = "button";
      delBtn.addEventListener("click", () => {
        if (state.projects.length <= 1) {
          showToast("Keep at least one project.", "error");
          return;
        }
        if (!confirm(`Delete "${project.title}"?`)) return;
        state.projects.splice(idx, 1);
        setDirty(true);
        renderProjects();
      });

      actions.append(upBtn, downBtn, delBtn);
      head.append(heading, actions);

      const grid1 = makeEl("div", "editor-grid");
      const titleInput = makeEl("input");
      titleInput.type = "text";
      titleInput.value = project.title || "";
      titleInput.addEventListener("input", () => {
        project.title = titleInput.value;
        heading.textContent = `${idx + 1}. ${project.title || "Untitled"}`;
        setDirty(true);
      });

      const idInput = makeEl("input");
      idInput.type = "text";
      idInput.value = project.id || "";
      idInput.addEventListener("input", () => {
        project.id = idInput.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
        setDirty(true);
      });

      const catSelect = makeEl("select");
      [
        ["posters", "Posters"],
        ["thumbnails", "Thumbnails"],
        ["branding", "Branding"],
        ["social-media", "Social Media"],
        ["mockups", "Mockups"],
      ].forEach(([val, label]) => {
        const opt = makeEl("option", "", label);
        opt.value = val;
        if (project.category === val) opt.selected = true;
        catSelect.appendChild(opt);
      });
      catSelect.addEventListener("change", () => {
        project.category = catSelect.value;
        setDirty(true);
      });

      grid1.append(
        makeField("Title", titleInput),
        makeField("Slug / ID", idInput),
        makeField("Category", catSelect)
      );

      const grid2 = makeEl("div", "editor-grid-2");
      const catLabelInput = makeEl("input");
      catLabelInput.type = "text";
      catLabelInput.value = project.categoryLabel || "";
      catLabelInput.addEventListener("input", () => {
        project.categoryLabel = catLabelInput.value;
        setDirty(true);
      });

      const metaInput = makeEl("input");
      metaInput.type = "text";
      metaInput.value = (project.meta || []).join(", ");
      metaInput.addEventListener("input", () => {
        project.meta = metaInput.value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        setDirty(true);
      });

      grid2.append(
        makeField("Badge Label (e.g. Posters, Featured Collection)", catLabelInput),
        makeField("Meta Chips (comma separated)", metaInput)
      );

      const descInput = makeEl("textarea");
      descInput.rows = 2;
      descInput.value = project.description || "";
      descInput.addEventListener("input", () => {
        project.description = descInput.value;
        setDirty(true);
      });

      const flags = makeEl("div", "inline-flags");
      const featLabel = makeEl("label");
      const featCheck = makeEl("input");
      featCheck.type = "checkbox";
      featCheck.checked = Boolean(project.featured);
      featCheck.addEventListener("change", () => {
        project.featured = featCheck.checked;
        setDirty(true);
      });
      featLabel.append(featCheck, "Featured full-width card");

      const landLabel = makeEl("label");
      const landCheck = makeEl("input");
      landCheck.type = "checkbox";
      landCheck.checked = project.layout === "landscape";
      landCheck.addEventListener("change", () => {
        project.layout = landCheck.checked ? "landscape" : "collage";
        setDirty(true);
      });
      landLabel.append(landCheck, "16:9 landscape layout (YouTube thumbnails)");
      flags.append(featLabel, landLabel);

      // Images manager
      const imgWrap = makeEl("div", "images-manager");
      const imgHead = makeEl("div", "images-head");
      imgHead.appendChild(
        makeEl("span", "", `Images (${project.images.length})`)
      );

      const fileInput = makeEl("input");
      fileInput.type = "file";
      fileInput.accept = "image/webp,image/png,image/jpeg";
      fileInput.className = "hidden";
      fileInput.addEventListener("change", async () => {
        const file = fileInput.files?.[0];
        if (file) await uploadProjectImage(project, file);
        fileInput.value = "";
      });

      const uploadBtn = makeEl("button", "btn btn-ghost btn-sm", "+ Upload Image");
      uploadBtn.type = "button";
      uploadBtn.addEventListener("click", () => fileInput.click());

      imgHead.append(uploadBtn, fileInput);

      const thumbs = makeEl("div", "image-thumbs");
      project.images.forEach((src, imgIdx) => {
        const tile = makeEl("div", "thumb-tile");
        const img = makeEl("img");
        img.src = src;
        img.alt = `${project.title} ${imgIdx + 1}`;
        img.loading = "lazy";

        const rmBtn = makeEl("button", "thumb-remove", "×");
        rmBtn.type = "button";
        rmBtn.setAttribute("aria-label", `Remove image ${imgIdx + 1}`);
        rmBtn.addEventListener("click", () => {
          if (project.images.length <= 1) {
            showToast("A project needs at least 1 image.", "error");
            return;
          }
          project.images.splice(imgIdx, 1);
          setDirty(true);
          renderProjects();
        });

        tile.append(img, rmBtn);
        thumbs.appendChild(tile);
      });

      imgWrap.append(imgHead, thumbs);
      card.append(
        head,
        grid1,
        grid2,
        makeField("Description", descInput),
        flags,
        imgWrap
      );
      projectsList.appendChild(card);
    });
  }

  /* =========================
     Testimonials Editor
     ========================= */
  addTestimonialBtn?.addEventListener("click", () => {
    if (!state) return;
    state.testimonials.push({
      quote: "Great design work delivered quickly.",
      author: "Client Name",
      role: "Business / Channel",
    });
    setDirty(true);
    renderTestimonials();
  });

  function renderTestimonials() {
    if (!testimonialsList || !state) return;
    testimonialsList.innerHTML = "";

    (state.testimonials || []).forEach((item, idx) => {
      const card = makeEl("article", "editor-card");
      const head = makeEl("div", "editor-card-head");
      head.appendChild(makeEl("h3", "", `Testimonial ${idx + 1}`));

      const delBtn = makeEl("button", "btn btn-danger btn-sm", "Remove");
      delBtn.type = "button";
      delBtn.addEventListener("click", () => {
        state.testimonials.splice(idx, 1);
        setDirty(true);
        renderTestimonials();
      });
      head.appendChild(delBtn);

      const grid = makeEl("div", "editor-grid-2");
      const authorInput = makeEl("input");
      authorInput.type = "text";
      authorInput.value = item.author || "";
      authorInput.addEventListener("input", () => {
        item.author = authorInput.value;
        setDirty(true);
      });

      const roleInput = makeEl("input");
      roleInput.type = "text";
      roleInput.value = item.role || "";
      roleInput.addEventListener("input", () => {
        item.role = roleInput.value;
        setDirty(true);
      });
      grid.append(
        makeField("Client Name / Channel", authorInput),
        makeField("Project Type / Role", roleInput)
      );

      const quoteInput = makeEl("textarea");
      quoteInput.rows = 3;
      quoteInput.value = item.quote || "";
      quoteInput.addEventListener("input", () => {
        item.quote = quoteInput.value;
        setDirty(true);
      });

      card.append(head, grid, makeField("Quote", quoteInput));
      testimonialsList.appendChild(card);
    });
  }

  checkSession();
})();
