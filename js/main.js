document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── 1. 浅色 / 深色主题切换 ──
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("shijuan_web_theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }
  themeBtn?.addEventListener("click", () => {
    const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const currentAttr = root.getAttribute("data-theme");
    const isCurrentlyDark = currentAttr ? currentAttr === "dark" : sysDark;
    const next = isCurrentlyDark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("shijuan_web_theme", next);
  });

  // ── 2. 移动端抽屉菜单 ──
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileDrawer = document.querySelector(".mobile-nav-drawer");
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ── 2b. 顶栏 GitHub 多版本仓库下拉 ──
  const githubDropdown = document.querySelector(".nav-github");
  const githubTrigger = document.getElementById("nav-github-trigger");
  const githubMenu = document.getElementById("nav-github-menu");
  if (githubDropdown && githubTrigger && githubMenu) {
    const closeGithubMenu = () => {
      githubMenu.hidden = true;
      githubTrigger.setAttribute("aria-expanded", "false");
    };
    const openGithubMenu = () => {
      githubMenu.hidden = false;
      githubTrigger.setAttribute("aria-expanded", "true");
    };
    githubTrigger.addEventListener("click", (event) => {
      event.stopPropagation();
      if (githubMenu.hidden) openGithubMenu();
      else closeGithubMenu();
    });
    githubTrigger.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown") return;
      event.preventDefault();
      if (githubMenu.hidden) openGithubMenu();
      githubMenu.querySelector("a")?.focus();
    });
    githubMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeGithubMenu);
    });
    githubMenu.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
      const links = Array.from(githubMenu.querySelectorAll("a"));
      if (!links.length) return;
      event.preventDefault();
      const current = links.indexOf(document.activeElement);
      let next;
      if (event.key === "ArrowDown") next = current < 0 ? 0 : (current + 1) % links.length;
      else next = current < 0 ? links.length - 1 : (current - 1 + links.length) % links.length;
      links[next].focus();
    });
    document.addEventListener("click", (event) => {
      if (!githubMenu.hidden && !githubDropdown.contains(event.target)) {
        closeGithubMenu();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !githubMenu.hidden) {
        closeGithubMenu();
        githubTrigger.focus();
      }
    });
  }

  // ── 3. 顶栏滚动阴影加深 ──
  const header = document.querySelector(".header");
  if (header) {
    let ticking = false;
    const updateHeader = () => {
      header.classList.toggle("header-scrolled", window.scrollY > 20);
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(updateHeader);
          ticking = true;
        }
      },
      { passive: true },
    );
    updateHeader();
  }

  // ── 4. 多标签预览切换 (支持 hidden="until-found" 与 beforematch) ──
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const previewPanels = Array.from(document.querySelectorAll(".preview-panel"));

  function activateTab(targetId) {
    if (!targetId) return;
    tabButtons.forEach((btn) => {
      const selected = btn.getAttribute("data-target") === targetId;
      btn.setAttribute("aria-selected", String(selected));
      btn.classList.toggle("active", selected);
      if (selected) {
        btn.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    });
    previewPanels.forEach((panel) => {
      if (panel.id === targetId) {
        panel.hidden = false;
        panel.tabIndex = 0;
        panel.classList.add("active");
      } else {
        panel.hidden = "until-found";
        panel.removeAttribute("tabindex");
        panel.classList.remove("active");
      }
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      activateTab(targetId);
      if (targetId === "tab-shelf") animateStats();
    });
  });

  previewPanels.forEach((panel) => {
    panel.addEventListener("beforematch", () => {
      activateTab(panel.id);
    });
  });

  // ── 5. 阅读器配色切换与交互翻页动画 ──
  const readerWindow = document.getElementById("demo-reader-window");
  const readerContent = document.getElementById("demo-reader-content");
  const chapterTitleEl = document.getElementById("demo-chapter-title");
  const themeStatusEl = document.getElementById("demo-theme-status");
  const pageProgressEl = document.getElementById("demo-page-progress");
  const prevPageBtn = document.getElementById("demo-prev-page");
  const nextPageBtn = document.getElementById("demo-next-page");
  const themeDots = document.querySelectorAll(".theme-dot");

  const themePalettes = {
    green: { bg: "#cce8cf", ink: "#23301f", name: "护眼绿模式" },
    white: { bg: "#f8f3ea", ink: "#2b241c", name: "纸白模式" },
    beige: { bg: "#f5e6c8", ink: "#3a2f22", name: "米黄模式" },
    night: { bg: "#171512", ink: "#a8a296", name: "夜间模式" },
    black: { bg: "#000000", ink: "#d8d8d8", name: "Kindle OLED 纯黑" },
  };

  const samplePages = [
    {
      title: "《狼与香辛料》第 I 卷 第 1 章",
      paragraphs: [
        "帕斯罗村的麦田里，沉甸甸的麦穗在初秋微风的吹拂下翻滚着金色波浪。旅行商人罗伦斯驾着装满小麦的马车，在石子路上缓缓前行。",
        "在这片丰饶的土地上，流传着掌管丰收的狼神赫萝的古老传说。然而当罗伦斯掀开马车后座堆叠的麦捆时，探出麦草堆的却是一对毛茸茸的尖耳……",
      ],
    },
    {
      title: "贝塞尔仿真翻书与日漫右翻",
      paragraphs: [
        "基于离屏位图与二次贝塞尔曲线重新编写的仿真翻书引擎，手指拖动时折角跟随手势真实弯曲，并带有柔和折痕阴影与纸张背面微弱透字。",
        "在「上下滚动 / 左右平推 / 日漫翻书 / 仿真翻书」之间随时互切时，阅读器会自动按当前位置保留进度，不再回顶。",
      ],
    },
    {
      title: "Kindle 墨水屏省电模式",
      paragraphs: [
        "开启电子书模式后，页面跳转、工具栏滑出、翻页过渡动画全部归零，屏幕自动降至舒适低亮度，同时可分别选择 OLED 纯黑或 LCD 黑白背景。",
        "即使断网出行，加入书架的小说和漫画仍会保留目录与持久化封面，随时打开直接续读。",
      ],
    },
  ];
  let sampleIdx = 0;

  function renderSamplePage(animateCurl) {
    if (!readerContent || !chapterTitleEl || !pageProgressEl) return;
    const item = samplePages[sampleIdx];
    chapterTitleEl.textContent = item.title;
    readerContent.innerHTML = item.paragraphs.map((p) => `<p>${p}</p>`).join("");
    pageProgressEl.textContent = `第 ${sampleIdx + 1} / ${samplePages.length} 页 仿真翻书`;
    if (animateCurl && readerWindow && !prefersReducedMotion) {
      readerWindow.classList.remove("curl-flipping");
      void readerWindow.offsetWidth;
      readerWindow.classList.add("curl-flipping");
    }
  }

  prevPageBtn?.addEventListener("click", () => {
    sampleIdx = (sampleIdx - 1 + samplePages.length) % samplePages.length;
    renderSamplePage(true);
  });

  nextPageBtn?.addEventListener("click", () => {
    sampleIdx = (sampleIdx + 1) % samplePages.length;
    renderSamplePage(true);
  });

  themeDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const key = dot.getAttribute("data-theme");
      const palette = themePalettes[key];
      if (!palette || !readerWindow) return;
      themeDots.forEach((d) => {
        d.classList.remove("active");
        d.setAttribute("aria-pressed", "false");
      });
      dot.classList.add("active");
      dot.setAttribute("aria-pressed", "true");
      readerWindow.style.backgroundColor = palette.bg;
      readerWindow.style.color = palette.ink;
      if (themeStatusEl) themeStatusEl.textContent = `98% ${palette.name}`;
    });
  });

  // ── 6a. 主界面示例图多端切换 (Android / iOS / Windows / Linux) ──
  const mockupTabs = Array.from(document.querySelectorAll(".mockup-tab"));
  const mockupPanels = Array.from(document.querySelectorAll(".mockup-panel"));

  function activateMockup(platform) {
    mockupTabs.forEach((tab) => {
      const selected = tab.getAttribute("data-platform") === platform;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    mockupPanels.forEach((panel) => {
      const selected = panel.getAttribute("data-platform") === platform;
      panel.hidden = !selected;
      panel.classList.toggle("active", selected);
      if (!selected) {
        const tilt = panel.querySelector(".mockup-tilt");
        if (tilt) tilt.style.transform = "";
      }
    });
  }

  if (mockupTabs.length && mockupPanels.length) {
    mockupTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => {
        activateMockup(tab.getAttribute("data-platform"));
      });
      tab.addEventListener("keydown", (event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        let next = index;
        if (event.key === "ArrowRight") next = (index + 1) % mockupTabs.length;
        else if (event.key === "ArrowLeft") next = (index - 1 + mockupTabs.length) % mockupTabs.length;
        else if (event.key === "Home") next = 0;
        else next = mockupTabs.length - 1;
        const nextTab = mockupTabs[next];
        activateMockup(nextTab.getAttribute("data-platform"));
        nextTab.focus();
      });
    });
  }

  // ── 6b. 示例图 3D 视差交互、实时时钟与进度条填充 ──
  const mockupWrapper = document.querySelector(".hero-mockup-wrapper");
  const mockupStage = mockupWrapper?.querySelector(".mockup-stage");
  if (mockupWrapper && !prefersReducedMotion) {
    mockupWrapper.addEventListener(
      "mousemove",
      (e) => {
        const activeTilt = mockupWrapper.querySelector(".mockup-panel.active .mockup-tilt");
        if (!activeTilt) return;
        const rect = (mockupStage || mockupWrapper).getBoundingClientRect();
        const ry = ((e.clientX - rect.left - rect.width / 2) / (rect.width / 2)) * 6;
        const rx = ((e.clientY - rect.top - rect.height / 2) / (rect.height / 2)) * -5;
        activeTilt.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      },
      { passive: true },
    );
    mockupWrapper.addEventListener("mouseleave", () => {
      mockupWrapper.querySelectorAll(".mockup-tilt").forEach((el) => {
        el.style.transform = "";
      });
    });
  }

  const clockEl = document.getElementById("mock-clock");
  if (clockEl) {
    const updateClock = () => {
      const now = new Date();
      clockEl.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    };
    updateClock();
    setInterval(updateClock, 30000);
  }

  const progressBars = document.querySelectorAll(".mock-progress-inner");
  if (progressBars.length && !prefersReducedMotion) {
    const targets = Array.from(progressBars).map((b) => b.style.width || "60%");
    progressBars.forEach((b) => (b.style.width = "0%"));
    setTimeout(() => {
      progressBars.forEach((b, i) => {
        setTimeout(() => (b.style.width = targets[i]), i * 160 + 250);
      });
    }, 350);
  }

  // ── 7. 统计数字滚动累加动效 ──
  let statsAnimated = false;
  function animateStats() {
    if (statsAnimated || prefersReducedMotion) return;
    statsAnimated = true;
    const nums = document.querySelectorAll(".shelf-stat-num");
    const specs = [
      { el: nums[0], target: 16, suffix: " 本" },
      { el: nums[1], target: 100, suffix: "%" },
      { el: nums[2], target: 0, suffix: " 字节" },
    ];
    specs.forEach(({ el, target, suffix }) => {
      if (!el) return;
      const start = performance.now();
      const duration = 900;
      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  // ── 8. 搜索词条打字动画 ──
  const searchQueryEl = document.querySelector(".search-query-text");
  if (searchQueryEl && !prefersReducedMotion) {
    const phrases = [
      "关于邻家的天使大人",
      "狼与香辛料 Spring Log",
      "葬送的芙莉莲",
      "败犬女主太多了",
    ];
    let pIdx = 0;
    let cIdx = phrases[0].length;
    let deleting = true;
    setInterval(() => {
      const phrase = phrases[pIdx];
      if (deleting) {
        cIdx = Math.max(0, cIdx - 1);
        searchQueryEl.textContent = phrase.slice(0, cIdx);
        if (cIdx === 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
        }
      } else {
        cIdx = Math.min(phrase.length, cIdx + 1);
        searchQueryEl.textContent = phrase.slice(0, cIdx);
        if (cIdx === phrase.length) deleting = true;
      }
    }, 140);
  }

  // ── 9. FAQ <details name="faq"> 旧浏览器互斥降级 (Modern Web Guidance) ──
  if (!Object.hasOwn(HTMLDetailsElement.prototype, "name")) {
    document.addEventListener(
      "toggle",
      (event) => {
        const details = event.target;
        if (!(details instanceof HTMLDetailsElement) || !details.open || !details.hasAttribute("name")) return;
        const name = CSS.escape(details.getAttribute("name"));
        for (const other of document.querySelectorAll(`details[name="${name}"]`)) {
          if (other !== details) other.open = false;
        }
      },
      { capture: true },
    );
  }

  // ── 10. Scroll-Driven Animations 降级策略 (仅在不支持 CSS animation-timeline 时运行) ──
  if (
    !CSS.supports("(animation-timeline: view()) and (animation-range: entry)") &&
    !prefersReducedMotion
  ) {
    const targets = document.querySelectorAll(".wenku-card, .download-card, .faq-item");
    targets.forEach((el) => el.classList.add("scroll-reveal-fallback"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    targets.forEach((el) => io.observe(el));
  }

  // ── 11. 按钮点击水波纹 ──
  if (!prefersReducedMotion) {
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("click", function (e) {
        const rect = this.getBoundingClientRect();
        const ripple = document.createElement("span");
        ripple.className = "btn-ripple";
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
      });
    });
  }

  // ── 12. 复制 SHA-256、Windows 与 Linux 一键安装命令 ──
  const hashEl = document.getElementById("sha256-value");
  document.querySelectorAll(".copy-btn[data-copy-target]").forEach((copyBtn) => {
    const targetEl = document.getElementById(copyBtn.getAttribute("data-copy-target"));
    copyBtn.addEventListener("click", async () => {
      const text = targetEl?.textContent?.trim() || "";
      if (!text) return;
      const old = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = "已复制";
      } catch {
        copyBtn.textContent = "请手动复制";
      }
      setTimeout(() => {
        copyBtn.textContent = old;
      }, 1500);
    });
  });

  // ── 13. 动态年份与 GitHub 最新 Release 自动同步 ──
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  (async function syncLatestRelease() {
    const repo = "stormsnow2233/slim";
    try {
      const resp = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github.v3+json" },
      });
      if (!resp.ok) return;
      const rel = await resp.json();
      if (!rel?.tag_name) return;

      const tag = rel.tag_name;
      const body = rel.body || "";
      const apk = (rel.assets || []).find((a) => a.name && a.name.endsWith(".apk"));
      const apkUrl = apk?.browser_download_url || `https://github.com/${repo}/releases/download/${tag}/Shijuan-${tag}.apk`;
      const apkName = apk?.name || `Shijuan-${tag}.apk`;
      const apkSizeMb = apk?.size ? (apk.size / (1024 * 1024)).toFixed(1) : null;
      const buildMatch = body.match(/Build\s*(\d+)/i) || (rel.name || "").match(/Build\s*(\d+)/i);
      const buildStr = buildMatch ? ` (Build ${buildMatch[1]})` : "";
      const shaMatch = body.match(/([a-f0-9]{64})/i);

      const heroDl = document.getElementById("hero-download-btn");
      if (heroDl) {
        heroDl.href = apkUrl;
        const svg = heroDl.querySelector("svg");
        heroDl.innerHTML = "";
        if (svg) heroDl.appendChild(svg);
        heroDl.appendChild(document.createTextNode(` 下载 Android APK (${tag})`));
      }

      const directDl = document.getElementById("direct-download-btn");
      if (directDl) {
        directDl.href = apkUrl;
        directDl.setAttribute("download", apkName);
        const svg = directDl.querySelector("svg");
        directDl.innerHTML = "";
        if (svg) directDl.appendChild(svg);
        directDl.appendChild(document.createTextNode(` 下载安装包 APK (${apkName})`));
      }

      document.querySelectorAll("#android-meta-grid .meta-row").forEach((row) => {
        const label = row.querySelector(".meta-label")?.textContent || "";
        const val = row.querySelector("span:not(.meta-label)");
        if (!val) return;
        if (label.includes("当前版本")) val.textContent = `${tag}${buildStr}`;
        else if (label.includes("文件大小") && apkSizeMb) val.textContent = `约 ${apkSizeMb} MB`;
      });

      if (shaMatch && hashEl) {
        hashEl.textContent = shaMatch[1].toLowerCase();
      }
      const capSub = document.querySelector(".capsule-sub");
      if (capSub && apkSizeMb) {
        capSub.textContent = `${tag} 官方版 ${apkSizeMb} MB`;
      }
      document.querySelectorAll(".mock-app-bar .brand-badge").forEach((mockBadge) => {
        mockBadge.textContent = tag;
      });
    } catch {
      // 离线或接口受限时保持静态预设信息
    }
  })();

  // ── 14. Linux 桌面版 Release 自动同步（StarWhiteIsBusy/slim-linux） ──
  (async function syncLatestLinuxRelease() {
    const repo = "StarWhiteIsBusy/slim-linux";
    try {
      const resp = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github.v3+json" },
      });
      if (!resp.ok) return;
      const rel = await resp.json();
      const tag = rel?.tag_name;
      if (!tag) return;

      const asset = (rel.assets || []).find((a) => a.name && a.name.endsWith(".run"));
      if (!asset) return;

      const sizeMb = asset.size ? (asset.size / (1024 * 1024)).toFixed(1) : null;
      const digest = (asset.digest || "").replace(/^sha256:/i, "").toLowerCase();
      const bodySha = (rel.body || "").match(/([a-f0-9]{64})/i)?.[1]?.toLowerCase() || "";
      const sha = /^[a-f0-9]{64}$/.test(digest) ? digest : bodySha;

      const linuxDl = document.getElementById("linux-download-btn");
      if (linuxDl) {
        if (asset.browser_download_url) linuxDl.href = asset.browser_download_url;
        if (asset.name) linuxDl.setAttribute("download", asset.name);
      }
      const versionEl = document.querySelector('[data-linux-meta="version"]');
      if (versionEl) versionEl.textContent = tag;
      const sizeEl = document.querySelector('[data-linux-meta="size"]');
      if (sizeEl && sizeMb) sizeEl.textContent = `约 ${sizeMb} MB`;
      const linuxHashEl = document.getElementById("linux-sha256-value");
      if (linuxHashEl && sha) linuxHashEl.textContent = sha;
    } catch {
      // 离线或接口受限时保持静态预设信息
    }
  })();

  // ── 15. Windows 桌面版 Release 自动同步（StarWhiteIsBusy/slim-windows） ──
  (async function syncLatestWindowsRelease() {
    const repo = "StarWhiteIsBusy/slim-windows";
    try {
      const resp = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github.v3+json" },
      });
      if (!resp.ok) return;
      const rel = await resp.json();
      const tag = rel?.tag_name;
      if (!tag) return;

      const assets = rel.assets || [];
      const msi = assets.find((a) => a.name && a.name.endsWith(".msi"));
      const zip = assets.find((a) => a.name && a.name.endsWith(".zip"));
      const mainAsset = msi || zip;
      if (!mainAsset) return;

      const sizeMb = mainAsset.size ? (mainAsset.size / (1024 * 1024)).toFixed(1) : null;
      const digest = (mainAsset.digest || "").replace(/^sha256:/i, "").toLowerCase();
      const bodySha = (rel.body || "").match(/([a-f0-9]{64})/i)?.[1]?.toLowerCase() || "";
      const sha = /^[a-f0-9]{64}$/.test(digest) ? digest : bodySha;

      const windowsDl = document.getElementById("windows-download-btn");
      if (windowsDl) {
        if (mainAsset.browser_download_url) windowsDl.href = mainAsset.browser_download_url;
        if (mainAsset.name) windowsDl.setAttribute("download", mainAsset.name);
      }
      const windowsPortable = document.getElementById("windows-portable-btn");
      if (windowsPortable && zip) {
        if (zip.browser_download_url) windowsPortable.href = zip.browser_download_url;
        if (zip.name) windowsPortable.setAttribute("download", zip.name);
      }
      const versionEl = document.querySelector('[data-windows-meta="version"]');
      if (versionEl) versionEl.textContent = tag;
      const sizeEl = document.querySelector('[data-windows-meta="size"]');
      if (sizeEl && sizeMb) sizeEl.textContent = `约 ${sizeMb} MB`;
      const windowsHashEl = document.getElementById("windows-sha256-value");
      if (windowsHashEl && sha) windowsHashEl.textContent = sha;
    } catch {
      // 离线或接口受限时保持静态预设信息
    }
  })();
});
