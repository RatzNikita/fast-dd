# AGENTS.MD

Этот репозиторий — turborepo монорепозиторий с фронтендом и бэкендом.

## Стек

### Frontend
- React
- TypeScript
- Zustand (state management)
- TanStack Query (server state / запросы)
- Tailwind CSS (стилизация)
- RSBuild / RSPack (сборка)
- Atomic Design (структура компонентов)
- ESLint + Prettier (линтинг/форматирование)
- Типизация: преимущественно `interface`

### Backend
- NestJS
- PostgreSQL

## Структура монорепозитория (план)
- apps/
  - frontend/
    - api
    - models
    - pages
    - components
    - utils
  - backend/
- packages/
  - config ( eslint + prettier )
  - types ( общие типы )