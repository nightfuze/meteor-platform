# Эксплуатация

Документ для того, кто разворачивает и обслуживает Meteor.

## Состав системы

| Сервис | Назначение |
|---|---|
| `app` | Приложение Astro, порт 8000 |
| `mongo` | MongoDB 9.0.4, том `mongo_prod_data` |
| `backup` | Создание копии MongoDB, профиль `tools` |
| `restore` | Восстановление MongoDB, профиль `tools` |

## Переменные окружения

Значения по умолчанию заданы в `compose.yml`. Для изменения создайте `.env` на основе `.env.example`.

| Переменная | По умолчанию | Назначение |
|---|---|---|
| `PORT` | `8000` | Порт приложения на хосте |
| `MONGO_ROOT_USER` | `root` | Пользователь MongoDB |
| `MONGO_ROOT_PASSWORD` | `example` | Пароль MongoDB; замените в production |
| `DATABASE_NAME` | `meteor-platform` | Имя базы |
| `MONGO_PORT` | `27017` | Порт MongoDB на хосте |

## Развёртывание

```bash
git clone -b lab7 https://github.com/nightfuze/meteor-platform
cd meteor-platform
docker compose up -d
```

Проверить состояние:

```bash
docker compose ps
docker compose logs -f app
```

При старте контейнер `app` применяет миграции MongoDB и запускает приложение. Приложение доступно по адресу http://localhost:8000.

## Обновление версии

1. Укажите новый тег в `compose.yml`:

```yaml
image: nightfuze/mispisit-lab1:0.0.8
```

2. Скачайте образ и перезапустите:

```bash
docker compose pull app
docker compose up -d
```

3. Проверьте версию в подвале и пройдите `docs/testing.md`.

Старые теги не перезаписываются. Для отката верните прошлый тег в `compose.yml` и снова выполните `docker compose up -d`.

## Резервная копия

Копия базы сохраняется в `backup/app.archive` на хосте:

```bash
docker compose run --rm backup
```

Копию нужно хранить вне сервера, иначе при потере сервера она пропадёт:

```bash
scp backup/app.archive user@backup-host:/srv/meteor/app-$(date +%F).archive
```

Автоматического расписания в версии `0.0.7` нет. Для ежедневной копии можно добавить cron:

```cron
0 3 * * * cd /opt/meteor && docker compose run --rm backup
```

## Восстановление

Восстановление в чистую базу:

```bash
docker compose down -v
docker compose up -d mongo
docker compose run --rm restore
docker compose up -d
```

После восстановления проверьте каталог, избранное и уведомления, затем пройдите `docs/testing.md`.

## План восстановления после сбоя

| Сбой | Как заметить | Что делать | Время | Потеря данных |
|---|---|---|---|---|
| Упало приложение | Страница не открывается, `docker compose ps` показывает `app` не в состоянии `running` | `docker compose logs -f app`; `docker compose restart app`; при повторной ошибке — `docker compose up -d --force-recreate app` | 2–5 минут | Нет, том MongoDB сохраняется |
| Повреждена база | Ошибки MongoDB, `mongo` не `healthy`, каталог отдаёт 500 | `docker compose down`; `docker compose up -d mongo`; `docker compose run --rm restore`; `docker compose up -d` | 10–20 минут | С момента последней копии |
| Неудачное обновление | После смены тега и `docker compose up -d` страница не открывается или падают миграции | Вернуть прошлый тег в `compose.yml`; `docker compose pull app`; `docker compose up -d`; при повреждении данных восстановить копию | 10 минут | С момента последней копии |
| Потерян сервер | Хост недоступен | Новый сервер, установить Docker; `git clone -b lab7`; скопировать `backup/app.archive` из внешнего хранилища; `docker compose up -d mongo`; `docker compose run --rm restore`; `docker compose up -d` | 1–2 часа | С момента последней копии |

## Логи и диагностика

```bash
docker compose logs -f app
docker compose logs -f mongo
docker compose ps
docker inspect --format '{{.State.Health.Status}}' $(docker compose ps -q mongo)
```

## Безопасность

- Замените пароль MongoDB по умолчанию (`example`) в `.env`.
- Не публикуйте порт `27017` наружу в production: уберите проброс порта у сервиса `mongo`.
- Не коммитьте `.env` и `backup/`.
- Храните резервные копии вне сервера.
- Для реальной эксплуатации включите аутентификацию пользователей и разграничение ролей — это задача на развитие проекта.
