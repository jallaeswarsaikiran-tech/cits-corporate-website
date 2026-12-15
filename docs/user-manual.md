# Admin User Manual – CITS Corporate Website

## 1. Accessing the Admin Portal
- Navigate to `http://localhost:5173/admin/login`.
- Sign in with an authorized administrator account.

### Default Development Accounts (Created by `prisma/seed.js`)
> **Security Note:** Change all seeded passwords before any shared or production deployment.

| Role | Email | Default Password | Authorized Modules |
|---|---|---|---|
| `SUPER_ADMIN` | `superadmin@cits-infratech.com` | `Admin@CITS2026!` | Full access to all modules + Admin Users & Roles |
| `CONTENT_MANAGER` | `content@cits-infratech.com` | `Content@CITS2026!` | Dashboard Overview, Company Content, Services, Projects, Gallery, Press Releases, Clients & Partners |
| `HR_MANAGER` | `hr@cits-infratech.com` | `Hr@CITS2026!` | Dashboard Overview, Job Openings, Candidate Applications & CV Downloads |
| `ENQUIRY_MANAGER` | `enquiries@cits-infratech.com` | `Enquiry@CITS2026!` | Dashboard Overview, Client Enquiries Management |

---

## 2. Dashboard Modules

### Dashboard Overview (`/admin/dashboard`)
Displays real-time MySQL counts for Total Applications, Total Enquiries, Active Job Openings, Total Services, and Total Projects, along with role-scoped Recent Applications and Recent Enquiries tables.

### Company Content (`/admin/dashboard/content`)
Select `HOME`, `ABOUT`, or `CONTACT` to edit page headlines, subtitles, mission/vision statements, leadership team entries, office address, and contact details. Saved updates appear immediately on the public site.

### Services, Projects, Gallery, Press Releases & Partners
- **Services:** Create, edit, reorder, publish/unpublish, or delete IT service offerings.
- **Projects:** Create, edit, feature on Home, delete, and update delivery pipeline statuses (`PLANNING`, `IN_PROGRESS`, `COMPLETED`, `ON_HOLD`).
- **Gallery:** Upload PNG/JPG/WEBP media files or link URLs, assign categories, and toggle visibility.
- **Press Releases:** Author news announcements, manage summaries/full content, and toggle publish state.
- **Clients & Partners:** Add or update `CLIENT` and `PARTNER` profiles, categories, descriptions, and external website links.

### Careers & Candidates (`/admin/dashboard/jobs`, `/admin/dashboard/candidates`)
- **Job Openings:** Post roles, manage requirements/responsibilities, and open or close applications (`Open` / `Closed`). Jobs with submitted applications are protected from accidental deletion—close them instead.
- **Candidates & CVs:** Search by candidate name, email, or reference number (`CITS-YYYY-XXXXXX`), filter by job or status (`PENDING`, `REVIEWING`, `SHORTLISTED`, `REJECTED`, `SELECTED`), record HR reviewer notes, and securely download uploaded CVs/supporting documents via authenticated endpoints.

### Client Enquiries (`/admin/dashboard/enquiries`)
Search and filter business enquiries (`NEW`, `IN_PROGRESS`, `RESOLVED`, `ARCHIVED`), view full client messages, assign follow-up ownership, and record internal notes.

### Admin Users & Roles (`/admin/dashboard/users` — `SUPER_ADMIN` only)
Create new administrator accounts, assign one or more RBAC roles, reset passwords, disable/enable accounts (which immediately revokes active refresh tokens), and inspect the Role Permission Matrix.
