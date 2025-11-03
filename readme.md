# 🌍 Country & Currency Exchange Rate API

A RESTful API that provides up-to-date country and currency exchange rate information.
Built with Node.js, TypeScript, Express, and Prisma ORM, the API integrates with external data sources to fetch and refresh exchange rate data automatically and store them in a PostgreSQL database.

## 🚀 Features

- ✅ Fetch and store country details and currency exchange rates
- 🔁 Refresh exchange rates and country data from an external API
- 🧩 Layered architecture (Controller → Service → Repository → Database)
- 💾 PostgreSQL database (via Prisma ORM)
- 🧱 Dependency injection with tsyringe
- 🧠 Centralized error handling and logging
- 🖼️ Cache generation (summary image of countries and GDP stats)
- 🧪 Ready for unit and integration testing
- ☁️ Easily deployable on platforms like Vercel or Render

## 🧰 Tech Stack

| Category | Technology |
|----------|-----------|
| Language | TypeScript |
| Framework | Express.js |
| ORM | Prisma |
| Database | PostgreSQL |
| Dependency Injection | Tsyringe |
| Logging | Winston |
| HTTP Client | Axios |
| Image Generation | Node Canvas / Sharp |
| Error Handling | Custom AppError class |
| Environment Management | dotenv |

## 🏗️ Project Structure

\`\`\`
src/
│
├── config/
│   ├── db.ts             # Prisma database setup
│   ├── logger.ts         # Winston logger configuration
│
├── modules/
│   ├── countries/
│   │   ├── countries.controller.ts
│   │   ├── countries.service.ts
│   │   ├── countries.utils.ts
│   │   ├── countries.types.ts
│   │   └── countries.routes.ts
│   │
│   ├── exchange/
│   │   ├── exchange.controller.ts
│   │   ├── exchange.service.ts
│   │   └── exchange.routes.ts
│
├── shared/
│   ├── repositories/
│   │   └── countriesRepo.ts
│   ├── utils/
│   │   ├── appError.ts
│   │   └── responseHandler.ts
│   ├── constants/
│   │   └── errorTypes.ts
│
├── app.ts                 # Express app setup
├── server.ts              # Entry point
└── prisma/
    └── schema.prisma
\`\`\`

## ⚙️ Setup and Installation

### 1️⃣ Prerequisites

Ensure the following are installed:

- Node.js v18+
- PostgreSQL
- npm or yarn
- Prisma CLI

### 2️⃣ Clone the Repository

\`\`\`bash
git clone https://github.com/<your-username>/country-currency-exchange-api.git
cd country-currency-exchange-api
\`\`\`

### 3️⃣ Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 4️⃣ Configure Environment Variables

Create a `.env` file in the root directory and set the following values:

\`\`\`env
# Application
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://<username>:<password>@localhost:5432/<dbname>?schema=public"

# External API
EXTERNAL_API_URL=https://open.er-api.com/v6/latest/USD

# Logging
LOG_LEVEL=info
\`\`\`

### 5️⃣ Generate Prisma Client & Run Migrations

\`\`\`bash
npx prisma generate
npx prisma migrate dev --name init
\`\`\`

To view your database tables:

\`\`\`bash
npx prisma studio
\`\`\`

### 6️⃣ Run the Application

**Development Mode:**
\`\`\`bash
npm run dev
\`\`\`

**Production Mode:**
\`\`\`bash
npm run build
npm start
\`\`\`

Server will run at 👉 `http://localhost:3000`

## 🧠 API Endpoints

### 🔹 Countries

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/countries` | Fetch all countries with currency info |
| POST | `/countries/refresh` | Refresh countries & exchange rates from external API |
| GET | `/countries/:id` | Get details for a specific country |

### 🔹 Exchange Rates

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/exchange` | Fetch all exchange rates |
| GET | `/exchange/:currency` | Get exchange rate for a specific currency |
| POST | `/exchange/refresh` | Force-refresh exchange rate data |

## 🧾 Example Response

**GET /countries**

\`\`\`json
{
  "status": "success",
  "data": [
    {
      "id": "nigeria",
      "name": "Nigeria",
      "currency": "NGN",
      "exchange_rate": 1632.54,
      "last_refreshed": "2025-11-03T09:21:00.000Z"
    }
  ]
}
\`\`\`

## 🖼️ Cache Summary Image

When `/countries/refresh` runs successfully:

- The API generates an image at `cache/summary.png`
- Contains:
  - Total number of countries
  - Top 5 countries by estimated GDP
  - Timestamp of last refresh

Example:

\`\`\`
cache/
└── summary.png
\`\`\`

## 🧪 Testing

You can test API endpoints using Postman or curl:

\`\`\`bash
curl -X GET http://localhost:3000/countries
\`\`\`

For unit testing (optional):

\`\`\`bash
npm run test
\`\`\`

## 🪄 Logging

Logs are automatically written to `logs/` directory and console.

Example:

\`\`\`
info: [2025-11-03 09:00:22] - Fetched 195 countries from external API.
error: [2025-11-03 09:02:10] - Failed to connect to database.
\`\`\`

## 🧱 Error Handling

All errors follow a consistent structure:

\`\`\`json
{
  "status": "error",
  "type": "DATABASE_ERROR",
  "message": "Unable to connect to database"
}
\`\`\`

Handled via custom classes:

- `AppError`
- `ErrorTypes` (e.g., NOT_FOUND, VALIDATION_ERROR, INTERNAL_SERVER_ERROR)

## 🧩 Dependency Injection

The app uses tsyringe for clean, testable dependency injection.

Example:

\`\`\`typescript
@injectable()
class CountriesService {
  constructor(private countriesRepo: CountriesRepository) {}
}
\`\`\`

## ☁️ Deployment

### Deploy on Render

1. Push your code to GitHub.
2. Create a new Web Service on Render.
3. Add your environment variables.
4. Set the start command:

\`\`\`bash
npm run build && npm start
\`\`\`

### Deploy on Vercel

1. Create a new Vercel project from your GitHub repo.
2. Add `.vercelignore` and `vercel.json` if needed.
3. Use Neon PostgreSQL as your hosted DB.

## 🧑‍💻 Contributors

**Anaele Joshua Chukwuebuka** – Backend Developer

- GitHub: [@your-username](https://github.com/your-username)
- LinkedIn: [linkedin.com/in/anaelejoshua](https://linkedin.com/in/anaelejoshua)

## 🪪 License

This project is licensed under the MIT License.
Feel free to fork and modify for your personal or commercial projects.

## ⭐ Acknowledgements

- [ER Exchange Rate API](https://www.exchangerate-api.com/)
- [Prisma ORM](https://www.prisma.io/)
- [Express.js](https://expressjs.com/)
- [TypeScript](https://www.typescriptlang.org/)
