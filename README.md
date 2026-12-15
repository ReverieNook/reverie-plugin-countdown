# reverie-plugin-countdown

Floating drawing countdown timer plugin (`top.lanrhyme.countdown`) for ReveriePaint, extracted from the built-in countdown window as an official sample plugin

## Features

- Floating WebView panel styled with ReveriePaint Morandi `--rv-*` theme tokens
- 1 / 3 / 5 minute presets and 1..999 custom minute input
- Pause, resume, reset, and completion toast notification
- Collapsed floating pill status text and circular progress ring via `panel.setStatus`
- QuickJS actions for keyboard shortcuts and stylus side buttons
- Bilingual support (`en` / `zh-CN`) and zero extra permissions

## Build & Package

```bash
./pack.sh
```

The packaged `.revplugin` archive is written to `dist/top.lanrhyme.countdown.revplugin`

## License

GPL-3.0-or-later
