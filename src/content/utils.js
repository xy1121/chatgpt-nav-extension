(() => {
  const DEFAULT_PREVIEW_LEN = 60;

  function collapseWhitespace(text) {
    return text.replace(/\s+/g, " ").trim();
  }

  function stripCode(text) {
    const noFence = text.replace(/```[\s\S]*?```/g, " ");
    return noFence.replace(/`[^`]*`/g, " ");
  }

  function detectMediaContent(element) {
    if (!element) return null;

    // 检测图片
    const images = element.querySelectorAll('img');
    if (images.length > 0) {
      return images.length === 1 ? '[图片]' : `[图片 ×${images.length}]`;
    }

    // 检测视频
    const videos = element.querySelectorAll('video');
    if (videos.length > 0) {
      return videos.length === 1 ? '[视频]' : `[视频 ×${videos.length}]`;
    }

    // 检测文件链接或上传元素
    const files = element.querySelectorAll('a[download], [data-file-name]');
    if (files.length > 0) {
      return files.length === 1 ? '[文件]' : `[文件 ×${files.length}]`;
    }

    return null;
  }

  function buildPreview(text, maxLen = DEFAULT_PREVIEW_LEN, element = null) {
    const cleaned = collapseWhitespace(stripCode(text || ""));

    // 先检测媒体内容
    const mediaLabel = detectMediaContent(element);

    if (!cleaned) {
      // 如果没有文本，返回媒体标签或默认文本
      return mediaLabel || "（无文本）";
    }

    // 如果有媒体内容，在文本前添加标签
    const prefix = mediaLabel ? `${mediaLabel} ` : '';
    const textPreview = cleaned.length <= maxLen ? cleaned : `${cleaned.slice(0, maxLen)}…`;

    return `${prefix}${textPreview}`;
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
    detectMediaContent,
    throttle,
    rafDebounce
  };
})();


