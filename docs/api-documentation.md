# API Documentation – CITS Corporate Website

Base URL (local development): `http://localhost:5000/api`

## Standard Response Envelope

Success:
```json
{
  "success": true,
  "message": "Descriptive message",
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 25 }
}
```

Error:
```json
{
  "success": false,
  "message": "Error summary",
  "errors": [{ "field": "email", "message": "Valid email is required" }]
}
```

## Module Breakdown

### 1. Health Check (Phase 1)
- `GET /api/health` — Verify backend service availability.

### 2. Authentication (Phase 4)
- `POST /api/auth/login` — Authenticate admin, issue short-lived JWT access cookie + rotating HttpOnly refresh cookie + CSRF token.
- `POST /api/auth/logout` — Revoke refresh token and clear cookies.
- `POST /api/auth/refresh` — Rotate refresh token and issue new access token.
- `GET /api/auth/me` — Return authenticated admin profile, roles, and permissions.

### 3. Public Endpoints (Phase 3 / 6 / 7)
- `GET /api/content` & `GET /api/content/:section` — Published corporate content blocks.
- `GET /api/services` & `GET /api/services/:id` — Published IT services.
- `GET /api/projects` & `GET /api/projects/:id` — Published portfolio projects (filterable by category/status).
- `GET /api/gallery` — Published gallery media (filterable by category).
- `GET /api/press-releases` & `GET /api/press-releases/:id` — Published news announcements.
- `GET /api/jobs` & `GET /api/jobs/:id` — Open career listings.
- `POST /api/applications` — Submit candidate application with multipart CV/document upload (`multipart/form-data`).
- `GET /api/applications/status/:reference` — Check application status by generated reference number.
- `GET /api/clients-partners` — Published clients and partners.
- `POST /api/enquiries` — Submit business enquiry.

### 4. Protected Admin Endpoints (Phase 4–7)
All `/api/admin/*` routes require valid JWT authentication, CSRF validation on state-changing requests, and role/permission authorization:
- `/api/admin/dashboard` — Aggregated counts and recent applications/enquiries (`ALL` admin roles scoped appropriately).
- `/api/admin/content` — Manage `company_content` (`SUPER_ADMIN`, `CONTENT_MANAGER`).
- `/api/admin/services` — CRUD & publish toggle (`SUPER_ADMIN`, `CONTENT_MANAGER`).
- `/api/admin/projects` — CRUD & pipeline status (`SUPER_ADMIN`, `CONTENT_MANAGER`).
- `/api/admin/gallery` — Upload/update/delete gallery items (`SUPER_ADMIN`, `CONTENT_MANAGER`).
- `/api/admin/press-releases` — CRUD & publish (`SUPER_ADMIN`, `CONTENT_MANAGER`).
- `/api/admin/clients-partners` — CRUD (`SUPER_ADMIN`, `CONTENT_MANAGER`).
- `/api/admin/jobs` — CRUD & open/close (`SUPER_ADMIN`, `HR_MANAGER`).
- `/api/admin/applications` — List, search, filter, status updates (`SUPER_ADMIN`, `HR_MANAGER`).
- `/api/admin/documents/:id/download` — Authenticated secure CV/document stream (`SUPER_ADMIN`, `HR_MANAGER`).
- `/api/admin/enquiries` — List, search, status updates, internal notes (`SUPER_ADMIN`, `ENQUIRY_MANAGER`).
- `/api/admin/users` & `/api/admin/roles` — Create admins, assign roles/permissions, disable accounts (`SUPER_ADMIN`).
