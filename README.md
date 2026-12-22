# Лабораторные по веб-программированию

Публичный репозиторий содержит четыре самостоятельные работы на HTML, CSS и чистом JavaScript. Работы опубликованы на GitHub Pages; история коммитов отражает этапы разработки.

| Работа | Приложение | Материалы |
| --- | --- | --- |
| Лабораторная 1 | [Книжный магазин](https://pzof1.github.io/web/lab1-books-shop/) | [Отчёт](lab1-books-shop/README.md) |
| Лабораторная 2 | [ToDo](https://pzof1.github.io/web/lab2-todo/) | [Отчёт](lab2-todo/README.md) |
| Лабораторная 3 | [2048](https://pzof1.github.io/web/lab3-2048/) | [Отчёт](lab3-2048/README.md) |
| Лабораторная 4 | [Прогноз погоды](https://pzof1.github.io/web/lab4-weather/) | [Отчёт](lab4-weather/README.md), [видео](lab4-weather/demo.mp4) |

## Требования репозитория

- [Исходный код на GitHub](https://github.com/Pzof1/web).
- [Опубликованная стартовая страница](https://pzof1.github.io/web/) со ссылками на четыре приложения.
- Публикация GitHub Pages выполняется workflow из `.github/workflows/pages.yml` при изменениях в `main`.
- Отдельные этапы работ отражены в истории Git.

## Локальный запуск

Из корня репозитория:

```sh
python3 -m http.server 8000
```

Стартовая страница открывается по адресу `http://localhost:8000/`. Приложения доступны в `/lab1-books-shop/`, `/lab2-todo/`, `/lab3-2048/` и `/lab4-weather/`.
