# Диаграмма компонентов

Приложение построено по трёхуровневой клиент-серверной архитектуре:
браузерный SPA-клиент (React), серверный слой TanStack Start (server
functions + better-auth) и уровень данных (PostgreSQL). Клиент и сервер
живут в одном пакете: «server functions» вызываются из компонентов как
обычные функции, а выполняются на сервере.

```mermaid
flowchart TB
  subgraph Client["Клиент — браузер (React 19 + TypeScript + Tailwind)"]
    direction TB
    Pages["Страницы (src/routes)<br/>index · login · register · kitchen · recipes/:id<br/>preferences · menu · shopping · builder · grow · profile"]
    Components["UI-компоненты<br/>AppNav (общая шапка) · ChefChat · PageDecor<br/>Fridge · RecipeList · RecipeForm"]
    MatchLib["Подбор рецептов по продуктам<br/>src/lib/recipes.ts (matchRecipes, matchInfo)"]
    AuthClient["Клиент авторизации<br/>src/lib/auth/client.ts · use-current-user"]
    ApiClient["API-клиент<br/>src/lib/kitchen-api.ts (обёртки server functions)"]
    LlmClient["Клиент шеф-ИИ<br/>src/lib/llm-api.ts · llm.ts · load-env.server.ts"]
  end

  subgraph Server["Сервер — TanStack Start / Nitro"]
    direction TB
    AuthMW["authMiddleware<br/>(проверка сессии для каждого вызова)"]
    ServerFns["Server functions<br/>products · recipes · favorites<br/>preferences · menu · shopping · cook<br/>chat (assistantChat) · generateRecipes<br/>importRecipeFromUrl / WithLlm · deleteAccount"]
    BetterAuth["better-auth<br/>регистрация · вход · сессии · хеши паролей"]
    DbModule["Модуль доступа к БД<br/>src/lib/db.ts (getSql, load-env, миграции, самовосстановление)"]
    Validator["Валидация входных данных (zod)"]
  end

  subgraph Data["Уровень данных"]
    direction LR
    PG[("PostgreSQL<br/>Neon (prod) / PGLite (dev)<br/>user · session · account · verification<br/>products · recipes · favorites<br/>user_preferences · menu_plan<br/>product_events · cook_log · chat_messages<br/>ingredient_substitutes")]
    StaticFiles["Статические файлы public/<br/>100 фото каталога · favicon"]
  end

  subgraph External["Внешние сервисы"]
    direction LR
    YandexGPT["YandexGPT — Responses API<br/>ai.api.cloud.yandex.net/v1/responses<br/>(чат · генерация · чтение ссылок)"]
    RecipeSites["Кулинарные сайты<br/>(импорт по ссылке)"]
  end

  Pages --> Components
  Components --> ApiClient
  Components --> MatchLib
  Components --> LlmClient
  Pages --> AuthClient
  AuthClient -->|"HTTP /api/auth/*"| BetterAuth
  ApiClient -->|"RPC-вызов (HTTP)"| AuthMW
  LlmClient -->|"RPC-вызов (HTTP)"| AuthMW
  AuthMW --> ServerFns
  ServerFns --> Validator
  Validator --> DbModule
  DbModule -->|"параметризованные SQL-запросы"| PG
  BetterAuth -->|"Kysely/pg adapter"| PG
  DbModule -->|"Responses API (Api-Key)"| YandexGPT
  ServerFns -->|"fetch HTML (импорт)"| RecipeSites
  Components -.->|"img src (каталог)"| StaticFiles
  Components -.->|"img src (свои фото, data-URL)"| PG
```

## Описание компонентов

| Компонент | Зона ответственности |
| --- | --- |
| **Страницы (src/routes)** | Маршрутизация (TanStack Router): лендинг с калькулятором нормы, вход/регистрация, «Кухня» (Холодильник / Рецепты / Свой рецепт), страница рецепта, предпочтения, планировщик меню, покупки, конструктор, ИИ-каталог, профиль |
| **AppNav** | Единая шапка приложения на всех внутренних страницах, подсветка активного раздела |
| **ChefChat** | Плавающий чат с шеф-ИИ; история хранится в БД по аккаунту |
| **PageDecor / BadgeStamp / WaveDivider** | Декор страниц: дрейфующие капли, конфетти, вращающийся стикер, волнистые разделители |
| **UI-компоненты** | Форма продукта, лента карточек рецептов, форма рецепта, экскурсия-онбординг, виджеты дашборда |
| **matchRecipes / matchInfo** | Клиентский алгоритм ранжирования и подсчёта совпадений ингредиентов с продуктами пользователя |
| **Клиент авторизации** | Сессия текущего пользователя, редиректы неавторизованных пользователей (gates) |
| **API-клиент** | Типизированные обёртки server functions; единая точка вызова CRUD-операций |
| **Клиент шеф-ИИ (llm.ts / llm-api.ts)** | Запросы к YandexGPT (Responses API): чат с контекстом холодильника, генерация рецептов, fallback-парсинг ссылок; выбор провайдера, дружелюбные ошибки |
| **authMiddleware** | Серверная проверка сессии: каждый вызов API получает `context.userId` или отклоняется |
| **Server functions** | Бизнес-логика: CRUD продуктов и рецептов, избранное, предпочтения, план меню, списки покупок, автосписание, аналитика, генерация и импорт рецептов, удаление аккаунта |
| **Валидатор (zod)** | Схемы входных данных: строки, числа, массивы ингредиентов, фото, предпочтения, URL |
| **better-auth** | Регистрация, вход, управление сессиями и хешами паролей |
| **Модуль БД (getSql)** | Выбор бэкенда (Neon / PGLite), применение миграций, параметризованные запросы, загрузка `.env` |
| **PostgreSQL** | Хранилище пользователей, сессий, продуктов, рецептов, избранного, предпочтений, плана меню, журналов аналитики и чата |
| **Статические файлы** | 100 фото каталога рецептов и прочие публичные ресурсы |
