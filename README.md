# MediaBuying — Сервис медиабаинга

Сервис для управления рекламными кампаниями, площадками и аналитикой на стеке **Node.js + MongoDB + ClickHouse**.

## Стек

| Слой | Технология |
|------|-----------|
| API | Node.js, Express |
| Операционные данные | MongoDB (рекламодатели, кампании, площадки) |
| Аналитика | ClickHouse (показы, клики, конверсии) |
| Инфраструктура | Docker Compose |

## Быстрый старт

### 1. Поднять базы данных

```bash
docker-compose up -d
```

### 2. Установить зависимости

```bash
npm install
```

### 3. Настроить переменные окружения

Создайте файл `.env` в корне проекта:

```
PORT=3000
MONGO_URI=mongodb://localhost:27017/mediabuy
CLICKHOUSE_HOST=http://localhost:8123
CLICKHOUSE_USER=default
CLICKHOUSE_PASSWORD=
CLICKHOUSE_DB=mediabuy
```

### 4. Загрузить демо-данные (опционально)

```bash
npm run seed
```

Создаёт 2 рекламодателей, 3 площадки, 2 кампании и 500 случайных событий.

### 5. Запустить сервис

```bash
npm start
```

Сервис доступен на `http://localhost:3000`.

---

## Дашборд

Откройте в браузере после запуска сервиса:

```
http://localhost:3000/dashboard.html
```

Показывает KPI, дневные события, типы событий, географию и топ площадок по каждой кампании.

---

## API

### Рекламодатели

| Метод | Путь | Описание |
|-------|------|----------|
| `GET` | `/api/advertisers` | Список рекламодателей |
| `POST` | `/api/advertisers` | Создать рекламодателя |
| `GET` | `/api/advertisers/:id` | Получить по ID |
| `PATCH` | `/api/advertisers/:id` | Обновить |
| `DELETE` | `/api/advertisers/:id` | Удалить |

### Кампании

| Метод | Путь | Описание |
|-------|------|----------|
| `GET` | `/api/campaigns` | Список (`?advertiserId=`, `?status=`) |
| `POST` | `/api/campaigns` | Создать кампанию |
| `GET` | `/api/campaigns/:id` | Получить по ID |
| `PATCH` | `/api/campaigns/:id` | Обновить |
| `DELETE` | `/api/campaigns/:id` | Удалить |

### Площадки

| Метод | Путь | Описание |
|-------|------|----------|
| `GET` | `/api/placements` | Список (`?status=`, `?format=`) |
| `POST` | `/api/placements` | Создать площадку |
| `PATCH` | `/api/placements/:id` | Обновить |
| `DELETE` | `/api/placements/:id` | Удалить |

### События

| Метод | Путь | Описание |
|-------|------|----------|
| `POST` | `/api/events` | Записать событие в ClickHouse |

Тело запроса:
```json
{
  "eventType": "impression",
  "campaignId": "...",
  "placementId": "...",
  "advertiserId": "...",
  "cost": 0.0012,
  "country": "RU",
  "device": "mobile"
}
```

`eventType`: `impression` | `click` | `conversion`

### Аналитика (ClickHouse)

| Метод | Путь | Описание |
|-------|------|----------|
| `GET` | `/api/analytics/campaigns/:id/stats` | Дневная статистика (`?from=`, `?to=`) |
| `GET` | `/api/analytics/campaigns/:id/placements` | Топ площадок (`?limit=10`) |
| `GET` | `/api/analytics/campaigns/:id/geo` | Гео-разбивка |

---

## Структура проекта

```
src/
├── index.js                 # Точка входа Express
├── db/
│   ├── mongo.js             # Подключение MongoDB
│   └── clickhouse.js        # Клиент ClickHouse + CREATE TABLE
├── models/
│   ├── Advertiser.js        # Рекламодатель
│   ├── Campaign.js          # Кампания
│   └── Placement.js         # Площадка
├── routes/
│   ├── advertiserRoutes.js
│   ├── campaignRoutes.js
│   ├── placementRoutes.js
│   ├── eventRoutes.js
│   └── analyticsRoutes.js
├── services/
│   ├── eventService.js      # Запись событий в ClickHouse
│   └── analyticsService.js  # Агрегации
├── public/
│   └── dashboard.html       # Дашборд аналитики
└── scripts/
    └── seed.js              # Демо-данные
```

## Схема ClickHouse

```sql
CREATE TABLE ad_events (
  event_id      UUID,
  event_type    Enum8('impression'=1, 'click'=2, 'conversion'=3),
  campaign_id   String,
  placement_id  String,
  advertiser_id String,
  cost          Float64,
  revenue       Float64,
  user_id       String,
  country       LowCardinality(String),
  device        LowCardinality(String),
  created_at    DateTime
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(created_at)
ORDER BY (campaign_id, created_at)
```
