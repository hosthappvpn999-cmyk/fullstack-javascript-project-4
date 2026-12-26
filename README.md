# Загрузчик страниц (JS)

[![hexlet-check](https://github.com/hosthappvpn999-cmyk/fullstack-javascript-project-4/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/hosthappvpn999-cmyk/fullstack-javascript-project-4/actions)
[![Node CI](https://github.com/hosthappvpn999-cmyk/fullstack-javascript-project-4/actions/workflows/nodejs.yml/badge.svg)](https://github.com/hosthappvpn999-cmyk/fullstack-javascript-project-4/actions/workflows/nodejs.yml)

Page Loader — консольная утилита, которая сохраняет веб-страницу на диск.

Учебный проект Хекслета: https://ru.hexlet.io/programs/fullstack-javascript
Как это должно работать: https://asciinema.org/a/dVKok25V5xW2SkjMF4LE8fZOw

## Стек

- JavaScript

## Установка

Для установки нужны Node.js 24, npm и Make.

```bash
git clone https://github.com/hosthappvpn999-cmyk/fullstack-javascript-project-4.git
cd fullstack-javascript-project-4
make install
npm link
```

## Использование

```bash
page-loader --help
page-loader --output /var/tmp https://ru.hexlet.io/courses
```

По умолчанию утилита сохраняет страницу в текущую директорию.

Для отладки загрузки и запуска тестов с логами:

```bash
DEBUG=page-loader,axios page-loader https://ru.hexlet.io/courses
DEBUG=page-loader,axios NODE_DEBUG=nock:* npm test
```

## Демонстрации

- [Скачивание HTML-страницы](https://asciinema.org/a/9y78hLCvAwDyrXkF)
- [Скачивание изображений и замена ссылок](https://asciinema.org/a/4nuZ7649djvWYcQh)
- [Скачивание стилей, скриптов и локальных ссылок](https://asciinema.org/a/t2Vj7oe2lIYag17S)
- [Отладка загрузки страницы и ресурсов](https://asciinema.org/a/FpryDFvK86TCeH9Y)
- [Ошибки HTTP, отсутствующая директория и код возврата](https://asciinema.org/a/MTOvy3GyLlmKAosw)
- [Установка пакета и прогресс параллельной загрузки](https://asciinema.org/a/fJbUHSfAN9BC5pDg)

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
