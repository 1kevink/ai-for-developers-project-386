# Календарь звонков

[![hexlet-check](https://github.com/1kevink/ai-for-developers-project-386/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/1kevink/ai-for-developers-project-386/actions)

Разработайте совместно с ИИ сервис для бронирования календаря

Учебный проект Хекслета: https://ru.hexlet.io/programs/ai-for-developers
Как это должно работать: https://files.hexlet.app/a/2ipc5m

## Стек

- TypeScript, pnpm workspace
- Hono API
- Vite + React + shadcn/ui
- TypeSpec → OpenAPI → SDK
- mise, hk, Oxlint, oxfmt, Vitest

## Установка

Поставьте [mise](https://mise.jdx.dev/getting-started.html), затем:

```bash
git clone https://github.com/1kevink/ai-for-developers-project-386.git
cd ai-for-developers-project-386
mise install
mise run setup
```

## Использование

```bash
mise run dev
```

Фронтенд: http://127.0.0.1:5173  
API: http://127.0.0.1:3000/health

Остановить процессы: `mise daemons stop`.

Проверки локально и в CI:

```bash
mise run check
```

Контракт обновляется командой `mise run generate`.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
