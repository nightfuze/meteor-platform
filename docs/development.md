# Разработка

Документ для разработчика, который продолжит проект.

## Требования

- Bun 1.4.5;
- Docker с Docker Compose и Buildx;
- Node.js не требуется: приложение запускается через Bun.

## Локальный запуск

```bash
bun install
cp .env.example .env
docker compose -f compose.dev.yml up -d
bun run db:migrate
bun db:seed
bun dev:platform
```

Платформа: http://localhost:8000. Storybook:

```bash
bun dev:storybook
```

`bun db:seed` удаляет данные в dev-базе и заново заполняет каталог, пользователей и уведомления. Не запускайте его против production-базы.

## Структура проекта

```text
apps/platform        приложение Astro: страницы, действия, API-обёртки
apps/storybook       истории UI-компонентов
packages/ui          общие компоненты и дизайн-токены
packages/db          клиент MongoDB, репозитории, seed
packages/types       общие TypeScript-типы
migrations           конфигурация и файлы migrate-mongo
docs                 документация
compose.yml          production-запуск
compose.dev.yml      MongoDB и Mongo Express для разработки
Dockerfile           многостадийная сборка образа
```

## Сборка образа

Локальная сборка для проверки:

```bash
docker build -t nightfuze/mispisit-lab1:0.0.7 .
```

Публикация версии для `amd64` и `arm64`:

```bash
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t nightfuze/mispisit-lab1:0.0.7 \
  --push .
```

Проверить платформы опубликованного образа:

```bash
docker buildx imagetools inspect nightfuze/mispisit-lab1:0.0.7
```

Теги опубликованных версий не перезаписываются: для нового изменения нужен новый тег.

## Ветки, коммиты и Pull Request

- Основная ветка — `main`.
- Работа ведётся в ветке `feat/<краткое-название>` или `fix/<краткое-название>`.
- Коммиты — в стиле Conventional Commits: `feat:`, `fix:`, `docs:`, `chore:`.
- Изменения попадают в `main` только через Pull Request.
- В PR указывайте, что изменено, как проверено и на какие Issues ссылается работа.
- После изменения кода пройдите `docs/testing.md`.

Пример:

```bash
git checkout -b feat/account-page
git add .
git commit -m "feat: add account page"
git push -u origin feat/account-page
gh pr create --base main --head feat/account-page
```

## Миграции

Новая миграция создаётся командой:

```bash
bunx migrate-mongo create <название> --file migrations/migrate-mongo-config.js --migrations-dir migrations/files
```

Правила:

- старые файлы миграций не редактируются;
- изменение схемы оформляется новой миграцией;
- миграция должна иметь рабочий `down`, если это возможно;
- после миграции проверьте `bun run db:migrate:status`.

## Проверка изменений

```bash
bun run build:platform
bun run db:migrate:status
```

Затем пройдите сценарий `docs/testing.md` на чистой базе:

```bash
docker compose down -v
docker compose up -d
```

## Задачи и ошибки

Ошибки и предложения — в GitHub Issues репозитория. Задачи на развитие собраны в milestone «Развитие после 0.0.7». Перед началом работы проверьте, нет ли уже похожей задачи.
