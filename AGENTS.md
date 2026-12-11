# AGENTS.md

Stack: Astro 7.4 (Node adapter), Bun 1.4.5, MongoDB 9.0.4, migrate-mongo 14.0.7, Zod 4.6.7, Docker Compose.

Run: `docker compose up -d`, then open http://localhost:8000.

Verify: follow the scenario in [docs/testing.md](./docs/testing.md).

Structure:

- `apps/platform` — Astro application: pages, actions, API wrappers;
- `apps/storybook` — UI component stories;
- `packages/ui` — shared components and styles;
- `packages/db` — MongoDB client, repositories, seed;
- `packages/types` — shared types;
- `migrations` — database migrations;
- `docs` — documentation.

Rules:

- change the database schema only with a new migration; never edit old migrations;
- never overwrite tags of published images;
- never commit the `backup` directory, `.env`, or passwords;
- after code changes, run the scenario in `docs/testing.md`;
- make changes through a branch and a Pull Request into `main`;
- publish images with: `docker buildx build --platform linux/amd64,linux/arm64 -t nightfuze/mispisit-lab1:<version> --push .`.

Read [README.md](./README.md), [docs/development.md](./docs/development.md), and [docs/operations.md](./docs/operations.md) before working on the project.
