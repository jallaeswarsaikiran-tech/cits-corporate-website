# Local Setup & Installation Guide – CITS Corporate Website

## 1. Prerequisites
- **Node.js** `v20+` (verified locally on `v22.12.0`) and **npm** `10+` (`11.0.0`)
- **MySQL Server 8.0** running locally on port `3306`
- **Git** (`2.45+`) and **Postman** (optional, for API collection import)

---

## 2. MySQL 8.0 Database Setup

1. Ensure the `MySQL80` service is running.
2. Create the database:
   ```sql
   CREATE DATABASE IF NOT EXISTS cits_corporate_db
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```

---

## 3. Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:
```env
NODE_ENV=development
PORT=5000

# Percent-encode special characters in password (@ -> %40, # -> %23)
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/cits_corporate_db"

CLIENT_URL=http://localhost:5173

JWT_ACCESS_SECRET=replace_with_strong_random_secret_64_chars
JWT_REFRESH_SECRET=replace_with_strong_random_secret_64_chars
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

COOKIE_SECURE=false
COOKIE_SAME_SITE=lax

MAX_FILE_SIZE_MB=5
UPLOAD_DIR=src/uploads
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 4. Backend Installation & Prisma Migrations

```powershell
cd e:\cits-corporate-website\backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

Verify backend health: `GET http://localhost:5000/api/health`

---

## 5. Frontend Installation & Run

```powershell
cd e:\cits-corporate-website\frontend
npm install
npm run dev
```

Open `http://localhost:5173` for the public website and `http://localhost:5173/admin/login` for the Admin Dashboard.

### Useful Commands
- **Frontend Lint:** `npm run lint`
- **Frontend Production Build:** `npm run build`
- **Prisma Studio (DB Inspector):** `npx prisma studio` (inside `backend/`)
- **Re-run Seed:** `npm run prisma:seed` (inside `backend/`)
