# ChatGPT 对话导航（Edge/Chrome 扩展）

在 `https://chatgpt.com/*` 页面右侧显示悬浮侧栏，按“轮次”生成对话目录，点击可平滑滚动并高亮目标消息。

## 功能
- 右侧悬浮侧栏，支持收起/展开（260px/44px）
- 按“轮次”生成目录（每轮 = 一条 user 消息 + 后续 assistant 回复）
- 展示序号 + user 消息摘要（去换行、截断 60 字）
- 点击目录项平滑滚动到该轮 user 消息并高亮 1.2 秒
- MutationObserver 自动更新
- chrome.storage.local 记忆侧栏状态与最后选中项
- 暗/亮主题自动适配（prefers-color-scheme）

## 目录结构
```
chatgpt-nav-extension/
  ├─ manifest.json
  ├─ src/
  │   └─ content/
  │       ├─ content_script.js
  │       ├─ ui.css
  │       └─ utils.js
  ├─ icons/
  │   └─ README.md
  └─ README.md
```

## 安装与调试
1. Edge 打开：`edge://extensions/`
2. 打开“开发者模式”
3. “加载解压缩的扩展” → 选择工程根目录
4. 打开 `https://chatgpt.com/` 任意对话

调试：
- F12 → Console 查看 `[cgpt-nav]` 日志
- DOM 变更时可调整 `scanRoundsOrMessages` 的选择策略

## Icons 说明
如有需要请自行替换 `icons/` 下的图标文件，并在 `manifest.json` 中添加如下字段：
```
"icons": {
  "16": "icons/icon16.png",
  "48": "icons/icon48.png",
  "128": "icons/icon128.png"
}
```
可以用任意 16/48/128 px 的 PNG 图标作为占位。


