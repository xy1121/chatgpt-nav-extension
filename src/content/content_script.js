(() => {
  const SIDEBAR_ID = "cgpt-nav-sidebar";
  const LIST_ID = "cgpt-nav-list";
  const STORAGE_KEY = "cgpt_nav_state";
  const HIGHLIGHT_CLASS = "cgpt-nav-highlight";

  const state = {
    collapsed: false,
    lastSelectedId: null,
    items: []
  };

  function log(...args) {
    console.log("[cgpt-nav]", ...args);
  }

  function findMainContainer() {
    return (
      document.querySelector("main") ||
      document.querySelector('[role="main"]') ||
      document.body
    );
  }

  function isInsideSidebar(el) {
    return !!el.closest(`#${SIDEBAR_ID}`);
  }

  function isVisibleText(el) {
    const text = (el.innerText || "").trim();
    return text.length > 0;
  }

  function hasContent(el) {
    // 先检查是否有文本
    if (isVisibleText(el)) return true;

    // 如果没有文本，检查是否有媒体内容（图片、视频、文件等）
    const { detectMediaContent } = window.CgptNavUtils;
    return !!detectMediaContent(el);
  }

  function findMessageElements(mainEl) {
    const byRole = mainEl.querySelectorAll("[data-message-author-role]");
    if (byRole.length) return Array.from(byRole);

    const byArticle = mainEl.querySelectorAll("article");
    if (byArticle.length) return Array.from(byArticle);

    return Array.from(mainEl.querySelectorAll('[role="presentation"]'));
  }

  function detectRole(el, fallbackRole) {
    const attr = el.getAttribute("data-message-author-role");
    if (attr === "user" || attr === "assistant") return attr;
    return fallbackRole;
  }

  function scanRoundsOrMessages(mainEl) {
    const { buildPreview } = window.CgptNavUtils;
    const nodes = findMessageElements(mainEl)
      .filter((el) => !isInsideSidebar(el));

    const items = [];
    let lastRole = "assistant";
    let roundIndex = 0;

    nodes.forEach((el) => {
      const role = detectRole(el, lastRole === "user" ? "assistant" : "user");
      lastRole = role;

      // 只处理用户消息
      if (role !== "user") return;

      // 确认是用户消息后，再检查是否有内容（文本或媒体）
      if (!hasContent(el)) return;

      roundIndex += 1;
      const id = `round_${String(roundIndex).padStart(4, "0")}`;
      el.dataset.cgptNavId = id;

      const preview = buildPreview(el.innerText || el.textContent || "", 60, el);
      items.push({
        id,
        index: roundIndex,
        element: el,
        preview
      });
    });

    return items;
  }

  function injectSidebar() {
    if (document.getElementById(SIDEBAR_ID)) return;

    const sidebar = document.createElement("div");
    sidebar.id = SIDEBAR_ID;
    sidebar.innerHTML = `
      <div class="cgpt-nav-header">
        <div class="cgpt-nav-title">对话导航</div>
        <button class="cgpt-nav-toggle" type="button" aria-label="折叠/展开"></button>
      </div>
      <div class="cgpt-nav-list" id="${LIST_ID}"></div>
    `;

    document.body.appendChild(sidebar);

    sidebar.querySelector(".cgpt-nav-toggle").addEventListener("click", () => {
      state.collapsed = !state.collapsed;
      sidebar.classList.toggle("collapsed", state.collapsed);
      saveState();
      render(state.items);
    });
  }

  function render(items) {
    const list = document.getElementById(LIST_ID);
    if (!list) return;

    list.innerHTML = "";
    const fragment = document.createDocumentFragment();

    items.forEach((item) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "cgpt-nav-item";
      row.dataset.id = item.id;
      row.innerHTML = `
        <span class="cgpt-nav-index">${item.index}</span>
        <span class="cgpt-nav-preview">${item.preview}</span>
      `;
      if (item.id === state.lastSelectedId) row.classList.add("active");
      row.addEventListener("click", () => {
        state.lastSelectedId = item.id;
        saveState();
        scrollToItem(item);
        render(items);
      });
      fragment.appendChild(row);
    });

    list.appendChild(fragment);
  }

  function scrollToItem(item) {
    if (!item || !item.element) return;
    item.element.scrollIntoView({ behavior: "smooth", block: "center" });
    item.element.classList.add(HIGHLIGHT_CLASS);
    setTimeout(() => item.element.classList.remove(HIGHLIGHT_CLASS), 1200);
  }

  function observe(mainEl) {
    const { throttle, rafDebounce } = window.CgptNavUtils;
    const update = rafDebounce(
      throttle(() => {
        state.items = scanRoundsOrMessages(mainEl);
        render(state.items);
      }, 200)
    );

    const observer = new MutationObserver(() => update());
    observer.observe(mainEl, { childList: true, subtree: true });
  }

  function loadState() {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEY], (result) => {
        const saved = result[STORAGE_KEY] || {};
        state.collapsed = !!saved.collapsed;
        state.lastSelectedId = saved.lastSelectedId || null;
        resolve();
      });
    });
  }

  function saveState() {
    chrome.storage.local.set({
      [STORAGE_KEY]: {
        collapsed: state.collapsed,
        lastSelectedId: state.lastSelectedId
      }
    });
  }

  async function init() {
    injectSidebar();
    await loadState();

    const sidebar = document.getElementById(SIDEBAR_ID);
    if (sidebar) sidebar.classList.toggle("collapsed", state.collapsed);

    const mainEl = findMainContainer();
    if (!mainEl) {
      log("未找到 main 容器");
      return;
    }

    state.items = scanRoundsOrMessages(mainEl);
    render(state.items);
    observe(mainEl);
  }

  function retryInit(maxRetries = 10) {
    let attempts = 0;
    const timer = setInterval(() => {
      attempts += 1;
      const mainEl = findMainContainer();
      if (mainEl && mainEl !== document.body) {
        clearInterval(timer);
        init();
        return;
      }
      if (attempts >= maxRetries) {
        clearInterval(timer);
        init();
      }
    }, 1000);
  }

  function watchRouteChange() {
    let lastHref = location.href;
    const check = () => {
      if (location.href !== lastHref) {
        lastHref = location.href;
        const mainEl = findMainContainer();
        if (mainEl) {
          state.items = scanRoundsOrMessages(mainEl);
          render(state.items);
        }
      }
    };
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    setInterval(check, 1000);
  }

  retryInit();
  watchRouteChange();
})();

