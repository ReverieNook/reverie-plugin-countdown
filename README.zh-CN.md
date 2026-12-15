# reverie-plugin-countdown

[English](README.md) | 简体中文

适用于 ReveriePaint 的悬浮式绘画倒计时插件（`top.lanrhyme.countdown`），由原内置倒计时悬浮窗拆分而来，作为官方插件市场示例插件维护

![绘画倒计时预览](preview.png)

## 功能特性

- 遵循 ReveriePaint Morandi `--rv-*` 主题令牌的悬浮 WebView 面板，高度自适应内容
- 提供 1 / 3 / 5 分钟预设与 1..999 分钟自定义输入
- 支持暂停、继续、重置，以及 10 分钟内后台到点轻提示通知
- 通过 `panel.setStatus` 在折叠悬浮胶囊上展示实时倒计时与进度环
- 单色模板图标，自动随应用主题色着色
- 提供 QuickJS 动作入口，可绑定快捷键与手写笔侧键
- 原生支持中英双语（`en` / `zh-CN`），零额外权限

## 安装方式

- 推荐：在 ReveriePaint 的 **插件 -> 插件市场** 中搜索 **Drawing Countdown / 绘画倒计时** 直接安装
- 手动：从 [Releases](https://github.com/ReverieNook/reverie-plugin-countdown/releases) 下载 `top.lanrhyme.countdown.revplugin`，在 ReveriePaint 插件管理器中导入

## 构建与打包

```bash
./pack.sh
```

打包产物输出至 `dist/top.lanrhyme.countdown.revplugin`

## 许可证

GPL-3.0-or-later
