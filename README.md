# CITS – Cloud Infratech Solutions (Corporate Website)

A complete, database-driven full-stack corporate website and role-based administration platform built for **CITS – Cloud Infratech Solutions**.

## Key Features
- **10 Interconnected Public Pages:** Home, About Us, Services, Projects / Portfolio, Gallery (with interactive lightbox), Press Releases / News (with detail pages), Careers, Candidate Registration / Apply (with CV upload & status tracker), Clients & Partners, and Contact Us.
- **Protected Admin Dashboard (`/admin/login`, `/admin/dashboard`):** Overview KPIs, Dynamic Content Management, Services, Projects, Gallery Media Upload, Press Releases, Clients & Partners, Careers/Jobs, Candidate Review & Secure CV Downloads, Client Enquiries Management, and Admin Users & Role Permissions.
- **Security & RBAC:** Short-lived JWT access tokens + rotating HttpOnly refresh tokens with reuse detection, double-submit CSRF protection, bcrypt password hashing, Helmet, CORS, rate limiting, Multer v2 MIME/extension/size validation, and backend-enforced RBAC (`SUPER_ADMIN`, `CONTENT_MANAGER`, `HR_MANAGER`, `ENQUIRY_MANAGER`).

## Technology Stack
- **Frontend:** React.js (ES6+), Vite, React Router DOM, Axios, React Context API, Lucide React, CSS3
- **Backend:** Node.js, Express.js, JWT, bcryptjs, Multer v2, Express Validator, Helmet, CORS, Rate Limiting
- **Database:** MySQL 8.0 + Prisma ORM

## Monorepo Architecture
```
cits-corporate-website/
├── frontend/          # React + Vite SPA
├── backend/           # Express REST API + Prisma ORM + private uploads
├── docs/              # Full documentation & Postman collection
├── README.md
└── .gitignore
```

## Documentation
- [Setup & Installation Guide](docs/setup-guide.md)
- [Database Relationship Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
- [Postman Collection](docs/cits-corporate-api.postman_collection.json)
- [Admin User Manual](docs/user-manual.md)
- [Testing Documentation](docs/testing-guide.md)
