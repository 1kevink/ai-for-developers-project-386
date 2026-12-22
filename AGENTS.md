# Календарь звонков

Каркас монорепозитория: Hono API, Vite/React + shadcn/ui, контракт TypeSpec.

## Устройство

- `apps/api` — Hono, маршрут `GET /health`
- `apps/web` — Vite/React, страница каркаса вызывает API через SDK
- `packages/contract` — TypeSpec, источник истины; из него собирается `openapi.yaml`
- `packages/sdk` — клиент, сгенерированный из OpenAPI

Сгенерированные `packages/contract/openapi.yaml` и `packages/sdk/src` руками не править. После изменения контракта: `mise run generate`.

## Команды

- `mise run setup` — инструменты и `pnpm install`
- `mise run dev` — daemons `api` и `web`
- `mise daemons` / `mise daemons stop` — статус и остановка
- `mise run generate` — TypeSpec → OpenAPI → SDK
- `mise run check` — generate, сверка сгенерированных файлов, lint, format, typecheck, дымовой тест

Локальные git-хуки: `hk`. На commit — быстрые проверки, полный `mise run check` гоняется в GitHub Actions.

## Коммиты

Только Conventional Commits: `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `perf:`, `test:`, `build:`, `ci:`, `chore:`, `revert:`.

## CI

`.github/workflows/hexlet-check.yml` не удалять и не переименовывать.
