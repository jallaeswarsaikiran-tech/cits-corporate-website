# API Documentation – CITS Corporate Website

Base URL (local development): `http://localhost:5000/api`
Postman Collection: [cits-corporate-api.postman_collection.json](cits-corporate-api.postman_collection.json)

## Response Structure
```json
{
  "success": true,
  "message": "Descriptive message",
  "data": {},
  "meta": { "page": 1, "limit": 50, "total": 6 }
}
```

## 1. Health & Authentication
| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `GET` | `/api/health` | Public | API status check |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Sets HttpOnly access/refresh cookies + CSRF cookie |
| `POST` | `/api/auth/refresh` | Cookie + CSRF | Rotates refresh token with reuse detection |
| `POST` | `/api/auth/logout` | Cookie + CSRF | Revokes refresh token & clears cookies |
| `GET` | `/api/auth/me` | Authenticated Admin | Returns admin profile, roles, permissions |

## 2. Public Endpoints
| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/api/content` & `/api/content/:section` | Published `home`, `about`, `contact` CMS content |
| `GET` | `/api/services` & `/api/services/:id` | Published services (supports `?search=`) |
| `GET` | `/api/projects` & `/api/projects/:id` | Published projects (`?category=`, `?status=`, `?featured=`, `?search=`) |
| `GET` | `/api/gallery` | Published gallery media (`?category=`) |
| `GET` | `/api/media/gallery/:filename` | Safe read-only gallery image stream |
| `GET` | `/api/press-releases` & `/api/press-releases/:id` | Published news & announcements |
| `GET` | `/api/jobs` & `/api/jobs/:id` | Open career listings |
| `POST` | `/api/applications` | Rate-limited multipart CV/document upload + candidate registration |
| `GET` | `/api/applications/status/:reference` | Sanitized status check by `CITS-YYYY-XXXXXX` |
| `GET` | `/api/clients-partners` | Published clients and strategic partners (`?type=`) |
| `POST` | `/api/enquiries` | Rate-limited business enquiry submission |

## 3. Protected Admin Endpoints (JWT + CSRF + Role Guard)
| Module | Endpoints | Allowed Roles |
|---|---|---|
| **Dashboard** | `GET /api/admin/dashboard` | Any authenticated admin |
| **Content** | `GET /api/admin/content`, `PUT /api/admin/content/:section` | `SUPER_ADMIN`, `CONTENT_MANAGER` |
| **Services** | `GET/POST /api/admin/services`, `PUT/DELETE /api/admin/services/:id`, `PATCH /api/admin/services/:id/publish` | `SUPER_ADMIN`, `CONTENT_MANAGER` |
| **Projects** | `GET/POST /api/admin/projects`, `PUT/DELETE /api/admin/projects/:id`, `PATCH /api/admin/projects/:id/status` | `SUPER_ADMIN`, `CONTENT_MANAGER` |
| **Gallery** | `GET/POST /api/admin/gallery`, `PUT/DELETE /api/admin/gallery/:id` | `SUPER_ADMIN`, `CONTENT_MANAGER` |
| **Press Releases** | `GET/POST /api/admin/press-releases`, `PUT/DELETE /api/admin/press-releases/:id`, `PATCH /api/admin/press-releases/:id/publish` | `SUPER_ADMIN`, `CONTENT_MANAGER` |
| **Partners** | `GET/POST /api/admin/clients-partners`, `PUT/DELETE /api/admin/clients-partners/:id` | `SUPER_ADMIN`, `CONTENT_MANAGER` |
| **Jobs** | `GET/POST /api/admin/jobs`, `PUT/DELETE /api/admin/jobs/:id`, `PATCH /api/admin/jobs/:id/toggle` | `SUPER_ADMIN`, `HR_MANAGER` |
| **Candidates** | `GET /api/admin/applications`, `GET /api/admin/applications/:id`, `PATCH /api/admin/applications/:id/status`, `GET /api/admin/documents/:id/download` | `SUPER_ADMIN`, `HR_MANAGER` |
| **Enquiries** | `GET /api/admin/enquiries`, `GET/PATCH/DELETE /api/admin/enquiries/:id` | `SUPER_ADMIN`, `ENQUIRY_MANAGER` |
| **Admin Users & Roles** | `GET/POST /api/admin/users`, `PATCH /api/admin/users/:id`, `GET /api/admin/roles`, `GET /api/admin/permissions`, `PUT /api/admin/roles/:id/permissions` | `SUPER_ADMIN` |
