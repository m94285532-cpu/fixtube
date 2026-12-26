# FIXTUBE BY FIXRUFT STUDIO — Android v3.0

Исправленная версия Android-проекта:
- Локальные файлы интерфейса загружаются через `WebViewAssetLoader` по виртуальному HTTPS-домену (`https://fixtube.appassets.androidplatform.net/assets/`), а не через `file:///android_asset/`, что устраняет ошибки источника (`Referer` / `Origin`) и проблемы с `no`-параметрами в плеере.
- Исправлен сброс `iframe` на `about:blank` при старте и закрытии плеера.
- Добавлена кнопка **«Сменить плеер»** для переключения между стандартным встраиваемым доменом (`www.youtube.com/embed`) и режимом повышенной конфиденциальности (`www.youtube-nocookie.com/embed`).
