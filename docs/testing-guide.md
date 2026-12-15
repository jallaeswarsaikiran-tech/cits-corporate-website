# Testing Documentation – CITS Corporate Website

## 1. Automated & Integration Verification Coverage

### Frontend Verification
- `npm run lint` — ESLint checks across all React components, hooks, context, services, and routes (`0` errors).
- `npm run build` — Vite production bundle compilation verification.
- Browser UI testing across all 10 public pages (`/`, `/about`, `/services`, `/projects`, `/gallery`, `/news`, `/careers`, `/apply`, `/clients-partners`, `/contact`) and `/admin/login` + `/admin/dashboard` across desktop and mobile viewports.

### Backend, Database & Security Verification
1. **Authentication & Token Lifecycle:**
   - Unauthenticated access to `/api/auth/me` and `/api/admin/*` returns `401`.
   - Invalid credentials return `401`.
   - Valid login sets HttpOnly `cits_access_token` (15m) + `cits_refresh_token` (7d) + `cits_csrf_token`.
   - `POST /api/auth/refresh` rotates refresh tokens and revokes prior tokens; replaying a revoked refresh token triggers reuse detection (`401`) and revokes all active tokens for that admin.
   - `POST /api/auth/logout` revokes the refresh token and clears cookies (`401` on subsequent `/api/auth/me`).
2. **CSRF & RBAC Enforcement:**
   - Mutating cookie-authenticated requests without matching `X-CSRF-Token` return `403`.
   - Role boundaries enforced backend-side (`HR_MANAGER` → `403` on `/api/admin/services` and `/api/admin/enquiries`; `CONTENT_MANAGER` → `403` on `/api/admin/applications` and `/api/admin/users`).
3. **File Upload Security & Validation:**
   - Invalid file types (e.g., `.exe`, `.txt`) rejected with `400` and cleaned up from disk.
   - Oversized files (`> 5 MB`) rejected with `400` (`LIMIT_FILE_SIZE`).
   - Duplicate `(jobOpeningId, email)` candidate submissions rejected with `409`.
   - Candidate documents stored outside public static routes (`src/uploads/candidates/`); unauthenticated download returns `401`, authorized HR download returns `200` with `X-Content-Type-Options: nosniff`.
4. **Injection & Data Exposure Protection:**
   - All database access uses parameterized Prisma ORM queries (protecting against SQL injection).
   - Public endpoints omit `passwordHash`, `internalNotes`, `reviewerNotes`, and candidate PII on status tracking (`GET /api/applications/status/:reference`).

## 2. Using the Postman Collection
1. Import [cits-corporate-api.postman_collection.json](cits-corporate-api.postman_collection.json) into Postman.
2. Start backend (`npm run dev` in `backend/`).
3. Run **Authentication → Admin Login** first; its test script automatically stores `csrfToken` in the collection variable `{{csrfToken}}`, and Postman's cookie jar preserves HttpOnly auth cookies for subsequent protected requests.
