# CITS – Cloud Infratech Solutions (Corporate Website)

A full-stack, database-driven corporate website and administration platform for **CITS – Cloud Infratech Solutions**, built with React, Vite, Express.js, Prisma ORM, and MySQL.

## Technology Stack

- **Frontend:** React.js (ES6+), Vite, React Router DOM, Axios, React Context API, Lucide React, CSS3
- **Backend:** Node.js, Express.js, JWT (HttpOnly cookies), bcrypt, Multer, Express Validator, Helmet, CORS, Rate Limiting
- **Database:** MySQL 8.0 + Prisma ORM

## Monorepo Structure

```
cits-corporate-website/
├── frontend/          # React + Vite SPA (10 public pages + protected Admin Dashboard)
├── backend/           # Express.js REST API + Prisma ORM + secure Multer uploads
├── docs/              # Database design, API docs, setup guide, admin user manual
├── README.md
└── .gitignore
```

## Documentation

- [Database Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
- [Setup Guide](docs/setup-guide.md)
- [Admin User Manual](docs/user-manual.md)

## Quick Start (Phase 1 Health Check)

See [Setup Guide](docs/setup-guide.md) for full local development instructions.
