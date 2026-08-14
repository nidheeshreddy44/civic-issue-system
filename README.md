# Crowdsourced Civic Issue Reporting and Resolution System

Full-stack civic issue reporting platform using:

- Next.js App Router + TypeScript + Tailwind CSS
- NestJS + Prisma
- MySQL
- Cloudinary image storage
- OpenAI vision + chatbot
- Socket.IO real-time admin updates
- ngrok for mobile testing

## 1. Requirements

Install:

- Node.js 20+
- MySQL 8+
- ngrok

## 2. Database

```sql
CREATE DATABASE civic_issue_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 3. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MySQL, JWT, Cloudinary and OpenAI credentials
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run start:dev
```

Backend runs at `http://localhost:4000`.

Seeded admin:
- Email: `admin@civic.local`
- Password: `Admin@12345`

Change this password before real use.

## 4. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Frontend runs at `http://localhost:3000`.

## 5. Mobile testing with ngrok

With the frontend running:

```bash
ngrok config add-authtoken YOUR_TOKEN
ngrok http 3000
```

Open the generated HTTPS URL on your phone.

## 6. Important

Never commit `.env` files or API keys. The OpenAI and Cloudinary secrets stay on the NestJS server.
