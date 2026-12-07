document.addEventListener("DOMContentLoaded", () => {
  // 1. 浅色 / 深色主题切换
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("shijuan_web_theme");
  if (savedTheme === "dark") {
    root.setAttribute("data-theme", "dark");
  }
  themeBtn?.addEventListener("click", () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    if (next === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    localStorage.setItem("shijuan_web_theme", next);
  });

  // 2. 移动端抽屉菜单
  const menuBtn = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  menuBtn?.addEventListener("click", () => {
    const open = drawer?.classList.toggle("open") ?? false;
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  drawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      drawer.classList.remove("open");
      menuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  // 3. 阅读器交互预览（纸白 / 护眼绿 / Kindle OLED + 试翻页）
  const demoPage = document.getElementById("demo-page");
  const demoChapter = document.getElementById("demo-chapter");
  const demoHeading = document.getElementById("demo-heading");
  const demoBody = document.getElementById("demo-body");
  const demoCounter = document.getElementById("demo-counter");
  const prevBtn = document.getElementById("demo-prev");
  const nextBtn = document.getElementById("demo-next");

  const samplePages = [
    {
      chapter: "第一卷 · 序章",
      heading: "纸墨之间的安静阅读",
      paragraphs: [
        "点一次搜索同时跑多个内置书源，同一本书自动合并到一起；哪个源连不上，详情页和阅读器里都能一键换源。",
        "支持左右平推、日漫右翻、贝塞尔曲线仿真卷页以及上下滚动，切换翻页方式时当前阅读进度无缝保留。"
      ]
    },
    {
      chapter: "第一卷 · 第二节",
      heading: "离线也能稳稳看书",
      paragraphs: [
        "加入书架时自动缓存目录与封面；详情页「缓存」支持全卷下载、只补最新一话，或分卷勾选增量下载与删除。",
        "开启 Kindle 电子书模式后，完全关闭过渡动画并自动降低屏幕亮度，支持 OLED 纯黑与 LCD 黑白背景切换。"
      ]
    },
    {
      chapter: "第一卷 · 第三节",
      heading: "本地导入与离线听书",
      paragraphs: [
        "手机里的 TXT、EPUB、PDF 都能直接导入书架，在线追的书也能随时导出成 TXT 或带完整目录的 EPUB。",
        "内置离线语音听书，自动识别旁白与男女角色对话，支持语速调节、定时关闭与断点续听。"
      ]
    }
  ];

  let pageIndex = 0;

  function renderSamplePage() {
    if (!demoBody || !demoHeading || !demoChapter || !demoCounter) return;
    const item = samplePages[pageIndex];
    demoChapter.textContent = item.chapter;
    demoHeading.textContent = item.heading;
    demoBody.innerHTML = item.paragraphs
      .map((p) => `<p class="demo-text">${p}</p>`)
      .join("");
    demoCounter.textContent = `${pageIndex + 1} / ${samplePages.length}`;
  }

  document.querySelectorAll(".demo-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".demo-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const paper = btn.getAttribute("data-paper") || "paper";
      demoPage?.setAttribute("data-paper", paper);
    });
  });

  prevBtn?.addEventListener("click", () => {
    pageIndex = (pageIndex - 1 + samplePages.length) % samplePages.length;
    renderSamplePage();
  });

  nextBtn?.addEventListener("click", () => {
    pageIndex = (pageIndex + 1) % samplePages.length;
    renderSamplePage();
  });

  renderSamplePage();

  // 4. FAQ 折叠
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      const isOpen = item.classList.toggle("open");
      const icon = btn.querySelector(".faq-icon");
      if (icon) icon.textContent = isOpen ? "−" : "+";
    });
  });

  // 5. SHA-256 复制
  const copyBtn = document.getElementById("copy-sha256");
  const hashEl = document.getElementById("sha256-value");
  copyBtn?.addEventListener("click", async () => {
    const text = hashEl?.textContent?.trim() || "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const old = copyBtn.textContent;
      copyBtn.textContent = "已复制";
      setTimeout(() => {
        copyBtn.textContent = old;
      }, 1500);
    } catch {
      copyBtn.textContent = "请手动复制";
    }
  });
});
