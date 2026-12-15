# Local Setup Guide – CITS Corporate Website

## Prerequisites
- **Node.js** v20+ (verified: v22.12.0) and **npm** v10+ (verified: 11.0.0)
- **MySQL Server 8.0** running locally on port `3306`
- **Git**

## 1. MySQL Database Setup (Before Phase 3 Migrations)
Create the database in MySQL:
```sql
CREATE DATABASE IF NOT EXISTS cits_corporate_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 2. Backend Setup
```powershell
cd e:\cits-corporate-website\backend
copy .env.example .env
# Update DATABASE_URL, JWT_ACCESS_SECRET, and JWT_REFRESH_SECRET in .env
npm install
npm run dev
```
Verify backend health check: `GET http://localhost:5000/api/health`

## 3. Frontend Setup
```powershell
cd e:\cits-corporate-website\frontend
copy .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
