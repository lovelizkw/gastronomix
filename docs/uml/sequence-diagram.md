# Диаграммы последовательностей

## 1. Регистрация и вход пользователя

```mermaid
sequenceDiagram
  autonumber
  actor U as Пользователь
  participant P as Страница register / login
  participant BA as better-auth (/api/auth/*)
  participant DB as PostgreSQL
  participant K as Страница «Кухня»

  U->>P: Имя, email, пароль (регистрация)
  P->>BA: signUpEmail(...)
  BA->>DB: insert into "user" / "account" (хеш пароля)
  DB-->>BA: ok
  BA-->>P: Set-Cookie: сессия
  P->>K: Перенаправление на /kitchen

  Note over U,DB: Последующий вход
  U->>P: Email + пароль
  P->>BA: signIn.email(...)
  BA->>DB: проверка хеша в "account"
  alt Пароль неверный
    DB-->>BA: нет совпадения
    BA-->>P: 401 Unauthorized
    P-->>U: Сообщение об ошибке
  else Успех
    DB-->>BA: пользователь найден
    BA->>DB: insert into "session"
    BA-->>P: Set-Cookie: сессия
    P->>K: Перенаправление на /kitchen
    K->>BA: getSession() (useCurrentUserState)
    BA-->>K: Данные пользователя
    K-->>U: Холодильник, рецепты, форма своего рецепта
  end
```

## 2. Создание своего рецепта (фото + ингредиенты + КБЖУ)

```mermaid
sequenceDiagram
  autonumber
  actor U as Пользователь
  participant F as RecipeForm (браузер)
  participant SF as createRecipe (server function)
  participant MW as authMiddleware
  participant V as zod-валидатор
  participant DB as PostgreSQL

  U->>F: Название, время, порции
  U->>F: Строки ингредиентов «продукт + количество»
  U->>F: КБЖУ (ккал, белки, жиры, углеводы)
  U->>F: Выбор файла фото (JPEG/PNG/WebP)
  F->>F: createImageBitmap → canvas: сжатие до 1000 px, JPEG q≈0.75
  F-->>U: Превью фото
  U->>F: «Сохранить рецепт»
  F->>SF: createRecipe({ data }) (RPC через HTTP)
  SF->>MW: контекст запроса (cookie сессии)
  MW->>DB: select из "session" + "user"
  alt Сессия недействительна
    DB-->>MW: нет сессии
    MW-->>SF: 401
    SF-->>F: ошибка авторизации
    F-->>U: редирект на страницу входа
  else Сессия действительна
    DB-->>MW: userId
    MW-->>SF: context.userId
    SF->>V: проверка схемы (название, ингредиенты[], image, КБЖУ, порции)
    alt Данные невалидны
      V-->>SF: ошибка валидации
      SF-->>F: 400 + описание
      F-->>U: сообщение об ошибке
    else Данные валидны
      V-->>SF: нормализованные данные
      SF->>DB: insert into recipes (user_id, title, ingredients,<br/>ingredients_json, portions, image, kcal, protein, fat, carbs)<br/>returning …
      DB-->>SF: строка рецепта
      SF-->>F: RecipeRow (mine = true)
      F->>F: карточка добавлена в ленту, вкладка «Рецепты»
      F-->>U: рецепт отображается с фото и КБЖУ
    end
  end
```

## 3. Подбор рецептов по «Холодильнику» (клиентская логика)

```mermaid
sequenceDiagram
  autonumber
  actor U as Пользователь
  participant K as Страница «Кухня»
  participant API as listProducts / listRecipes (server functions)
  participant DB as PostgreSQL
  participant M as matchRecipes (клиент)

  U->>K: Открытие вкладки «Рецепты»
  K->>API: listProducts(), listRecipes() — параллельно
  API->>DB: select продуктов по user_id;<br/>select каталога (user_id is null) + своих рецептов
  DB-->>API: строки
  API-->>K: ProductRow[], RecipeRow[]
  K->>M: matchRecipes(recipes, productNames)
  M->>M: подсчёт совпадений ингредиентов,<br/>сортировка по числу совпадений
  M-->>K: упорядоченный список
  K-->>U: сначала блюда из имеющихся продуктов
```

## 4. Чат с шеф-ИИ (YandexGPT, Responses API)

```mermaid
sequenceDiagram
  autonumber
  actor U as Пользователь
  participant C as ChefChat (браузер)
  participant SF as assistantChat (server function)
  participant DB as PostgreSQL
  participant LLM as YandexGPT<br/>(ai.api.cloud.yandex.net/v1/responses)

  U->>C: Открытие чата
  C->>SF: getChatHistory()
  SF->>DB: последние 30 сообщений по user_id
  DB-->>SF: история
  SF-->>C: восстановленный диалог

  U->>C: Вопрос («что приготовить на ужин?»)
  C->>SF: assistantChat({ message, history })
  SF->>DB: продукты + каталог пользователя
  DB-->>SF: контекст (холодильник, названия рецептов)
  SF->>LLM: POST /v1/responses<br/>instructions + input + history
  alt Ошибка провайдера (401/402/429)
    LLM-->>SF: ошибка
    SF-->>C: понятное сообщение (ключ / баланс / лимит)
  else Успех
    LLM-->>SF: ответ модели
    SF->>DB: insert chat_messages (user, assistant)
    SF-->>C: reply
    C-->>U: ответ шефа в чате
  end

  Note over U,DB: История диалога сохраняется по аккаунту<br/>и восстанавливается при следующем входе
```

## 5. Генерация рецептов в каталог (ИИ-каталог)

```mermaid
sequenceDiagram
  autonumber
  actor U as Пользователь
  participant G as Страница /grow
  participant SF as generateRecipes / saveGeneratedRecipes
  participant LLM as YandexGPT
  participant DB as PostgreSQL

  U->>G: Тема («ужин из курицы за 30 минут»)
  G->>SF: generateRecipes({ theme })
  SF->>LLM: POST /v1/responses (json)
  LLM-->>SF: JSON с 5 рецептами
  SF->>SF: zod-валидация + чистка названий ингредиентов
  SF-->>G: 5 карточек-предпросмотров
  U->>G: Отметка нужных → «Добавить в каталог»
  G->>SF: saveGeneratedRecipes({ recipes })
  SF->>DB: проверка дубликатов по названию
  SF->>DB: insert recipes (user_id = автор,<br/>image = '', created_by_ai = true)
  SF-->>G: список добавленных
  G-->>U: подтверждение; карточки с чипсом «ИИ»<br/>и заглушкой «Фото пока нет»
```

## 6. Импорт рецепта по ссылке (парсер + ИИ-fallback)

```mermaid
sequenceDiagram
  autonumber
  actor U as Пользователь
  participant F as RecipeForm (браузер)
  participant P as importRecipeFromUrl (парсер)
  participant L as importRecipeWithLlm (YandexGPT)
  participant S as Сайт-источник

  U->>F: URL рецепта → «Импортировать»
  F->>P: importRecipeFromUrl({ url })
  P->>S: fetch HTML
  alt Сайт недоступен / разметки нет
    S-->>P: ошибка или нет JSON-LD
    P-->>F: null → включается fallback
    F->>L: importRecipeWithLlm({ url })
    L->>S: повторное чтение страницы
    L->>LLM: текст страницы → JSON рецепта
    LLM-->>L: { title, ingredients, instructions }
    L-->>F: нормализованный рецепт
  else Разметка schema.org найдена
    S-->>P: JSON-LD Recipe
    P-->>F: { title, ingredients, instructions }
  end
  F-->>U: форма заполнена (после fallback — пометка «распознан шеф-ИИ»)
```

## 7. Автосписание продуктов после готовки

```mermaid
sequenceDiagram
  autonumber
  actor U as Пользователь
  participant R as Страница рецепта
  participant SF as cookRecipe (server function)
  participant DB as PostgreSQL

  U->>R: «Я приготовил это»
  R->>SF: cookRecipe({ id })
  SF->>DB: рецепт + продукты пользователя
  DB-->>SF: ингредиенты (name, amount) + продукты (qty)
  SF->>SF: parseAmount для каждой пары,<br/>поиск совпадений по названию
  alt Продукт не найден
    SF-->>R: missing (в отчёт)
  else Единицы не совпадают (шт ≠ г)
    SF-->>R: skipped (в отчёт, продукт не изменяется)
  else Успешное вычитание
    SF->>DB: update products (остаток) / delete при нуле
    SF->>DB: insert product_events (cooked) + cook_log (рецепт, КБЖУ)
    SF-->>R: { used, missing, skipped }
  end
  R-->>U: отчёт «Списано: …» + обновление аналитики «Ноль отходов»
```
