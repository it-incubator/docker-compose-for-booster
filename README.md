# Task manager: Docker Compose для разных ролей

Boards + tasks без авторизации. При удалении board уходит письмо на адрес из `MAIL_TO`.

| Приложение | Стек | Как говорит с API |
|---|---|---|
| `apps/api` | NestJS, TypeORM, PostgreSQL, nodemailer | — |
| `apps/web-vite` | Vite, React, TS, TanStack Query | из браузера напрямую на `localhost:4100` (URL вшит в бандл при сборке) |
| `apps/web-next` | Next.js, SSR, server actions | с сервера Next на `http://api:3000` (имя сервиса, браузер API не видит) |

Письма ловит [Mailpit](https://mailpit.axllent.org): UI http://localhost:4125.
Базу можно смотреть в pgAdmin: http://localhost:4150 (без логина, сервер `taskmanager` уже добавлен, пароль подхватывается из `pgadmin/pgpass`).

## Четыре режима = четыре compose-файла

Базовый файл самодостаточен, остальные описывают только отличия и подключаются через `-f`.
Длинные цепочки спрятаны в `Makefile`.

| Кто | Команда | Файлы | Откуда код |
|---|---|---|---|
| Работодатель: «запустить и пощёлкать» | `make up` | `docker-compose.yml` | все образы из Docker Hub |
| Фронтендер | `make front-vite` / `make front-next` | + `docker-compose.front.yml` | api из образа, фронт примонтирован (HMR) |
| Фулстек | `make dev` | + `docker-compose.dev.yml` | всё примонтировано |
| Тесты | `make e2e-up`, потом `make e2e-vite` / `make e2e-next` | + `docker-compose.e2e.yml` | сборка из текущих исходников |

Playwright запускается **на машине разработчика**, не в контейнере: тесты ходят на `localhost`, внутренние имена контейнеров им не нужны.

### Порты

| Сервис | main / dev | e2e |
|---|---|---|
| api | 4100 | 4200 |
| web-vite | 4101 | 4201 |
| web-next | 4102 | 4202 |
| postgres | 54100 | 54200 |
| mailpit UI / SMTP | 4125 / 4126 | 4225 / 4226 |
| pgAdmin | 4150 | не запускается (профиль `tools`) |

e2e идёт отдельным compose-проектом (`-p taskmanager-e2e`) с БД в `tmpfs`, поэтому может работать одновременно с dev-стеком.

## Публикация образов

Образы называются `<DOCKERHUB_USER>/taskmanager-{api,web-vite,web-next}:<IMAGE_TAG>`.

```bash
cp .env.example .env   # впишите DOCKERHUB_USER
docker login
make push              # docker compose build + docker compose push
```

Пока образы не опубликованы, `make up` не найдёт их в Docker Hub; локально поднять main-стек можно через `docker compose build && docker compose up -d`.

`VITE_API_URL` вшивается в Vite-образ при сборке (по умолчанию `http://localhost:4100`), так что опубликованный образ работает только когда API доступен на этом адресе.

## E2E

```bash
make e2e-up                       # собрать и поднять стек
(cd e2e/web-vite && npm i && npx playwright install chromium)
(cd e2e/web-next && npm i)
make e2e-vite && make e2e-next
make e2e-down

# с видимым браузером:
make e2e-vite-ui      # Playwright UI mode (выбор тестов, пошаговая отладка)
make e2e-vite-headed  # обычный прогон, но окно браузера видно
# то же для Next: e2e-next-ui, e2e-next-headed
```

- У каждого фронта свой набор тестов (`e2e/web-vite`, `e2e/web-next`).
- Перед каждым тестом: `POST /testing/reset` (TRUNCATE) и очистка Mailpit через `DELETE /api/v1/messages`.
- `/testing/reset` существует только при `E2E_RESET_ENABLED=true`, который выставлен лишь в `docker-compose.e2e.yml`. В остальных режимах маршрута нет (404).
- Тесты идут последовательно (`workers: 1`), потому что БД общая.

## Заметки

- Схема БД создаётся из entity (`synchronize: true`), миграций нет: это учебный проект.
- Ошибка отправки письма логируется и не мешает удалению board.
- В dev-режимах `node_modules` берётся из образа (анонимный volume), а не с хоста, чтобы не смешивать macOS и Linux бинарники.
