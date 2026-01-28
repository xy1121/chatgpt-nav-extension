(() => {
  const DEFAULT_PREVIEW_LEN = 60;

  function collapseWhitespace(text) {
    return text.replace(/\s+/g, " ").trim();
  }

  function stripCode(text) {
    const noFence = text.replace(/```[\s\S]*?```/g, " ");
    return noFence.replace(/`[^`]*`/g, " ");
  }

  function buildPreview(text, maxLen = DEFAULT_PREVIEW_LEN) {
    const cleaned = collapseWhitespace(stripCode(text || ""));
    if (!cleaned) return "（无文本）";
    if (cleaned.length <= maxLen) return cleaned;
    return `${cleaned.slice(0, maxLen)}…`;
  }

  function throttle(fn, wait = 200) {
    let timer = null;
    let lastArgs = null;
    return (...args) => {
      lastArgs = args;
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        fn(...lastArgs);
      }, wait);
    };
  }

  function rafDebounce(fn) {
    let rafId = null;
    return (...args) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => fn(...args));
    };
  }

  window.CgptNavUtils = {
    buildPreview,
    throttle,
    rafDebounce
  };
})();


