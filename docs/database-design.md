# Database Design – CITS Corporate Website (MySQL 8.0 + Prisma ORM)

## 1. Overview

The application uses **MySQL 8.0** managed through **Prisma ORM** (`provider = "mysql"`). All tables use primary keys (`id`), `createdAt`, `updatedAt` timestamps, foreign key constraints with appropriate `onDelete` behavior, unique constraints, and indexes on frequently queried columns (slugs, status flags, foreign keys, emails, and reference numbers).

## 2. Core & Supporting Tables (17+ Tables)

### Core Required Tables
1. `users` — Base user identity record (`id`, `email`, `fullName`, `phone`, `userType`, `isActive`, `createdAt`, `updatedAt`).
2. `admin_users` — Administrator account linked 1:1 to `users` (`id`, `userId`, `passwordHash`, `department`, `lastLoginAt`, `isDisabled`, `createdAt`, `updatedAt`).
3. `company_content` — Dynamic CMS sections for Home, About Us, Mission, Vision, Core Values, Objectives, Contact Info (`id`, `sectionKey` unique, `title`, `subtitle`, `body` JSON/Text, `metadata` JSON, `isPublished`, `updatedById`, `createdAt`, `updatedAt`).
4. `services` — IT services offered by CITS (`id`, `title`, `slug` unique, `shortDescription`, `fullDescription`, `iconName`, `imageUrl`, `technologies` JSON, `displayOrder`, `isPublished`, `createdAt`, `updatedAt`).
5. `projects` — Portfolio projects (`id`, `title`, `slug` unique, `category`, `description`, `clientName`, `imageUrl`, `technologies` JSON, `pipelineStatus`, `isFeatured`, `isPublished`, `completedAt`, `createdAt`, `updatedAt`).
6. `gallery` — Admin-managed gallery media (`id`, `title`, `category`, `caption`, `imageUrl`, `altText`, `displayOrder`, `isPublished`, `createdAt`, `updatedAt`).
7. `press_releases` — News and announcements (`id`, `title`, `slug` unique, `summary`, `content`, `featuredImage`, `publishedAt`, `isPublished`, `authorId`, `createdAt`, `updatedAt`).
8. `job_openings` — Career openings (`id`, `title`, `slug` unique, `department`, `location`, `employmentType`, `experienceLevel`, `description`, `requirements` JSON/Text, `responsibilities` JSON/Text, `isOpen`, `closingDate`, `createdAt`, `updatedAt`).
9. `candidate_applications` — Job applications (`id`, `referenceNumber` unique, `jobOpeningId`, `userId`, `fullName`, `email`, `phone`, `address`, `education`, `skills` JSON/Text, `experienceStatus`, `yearsOfExperience`, `coverLetter`, `status` ENUM(`PENDING`,`REVIEWING`,`SHORTLISTED`,`REJECTED`,`SELECTED`), `reviewerNotes`, `createdAt`, `updatedAt`). Unique composite constraint on `(jobOpeningId, email)` prevents duplicate applications for the same role.
10. `candidate_documents` — Metadata and secure local storage path for uploaded CVs & supporting docs (`id`, `applicationId`, `documentType` ENUM(`RESUME`,`SUPPORTING`), `originalName`, `storedFilename` unique, `storagePath`, `mimeType`, `sizeBytes`, `createdAt`, `updatedAt`).
11. `clients_partners` — Clients and strategic technology partners (`id`, `name`, `type` ENUM(`CLIENT`,`PARTNER`), `category`, `logoUrl`, `description`, `websiteUrl`, `displayOrder`, `isPublished`, `createdAt`, `updatedAt`).
12. `enquiries` — Business contact enquiries (`id`, `fullName`, `email`, `phone`, `company`, `subject`, `message`, `status` ENUM(`NEW`,`IN_PROGRESS`,`RESOLVED`,`ARCHIVED`), `internalNotes`, `assignedToId`, `createdAt`, `updatedAt`).

### Supporting Security & Audit Tables
13. `roles` — Role definitions (`SUPER_ADMIN`, `CONTENT_MANAGER`, `HR_MANAGER`, `ENQUIRY_MANAGER`).
14. `permissions` — Granular permission keys (e.g. `content:write`, `jobs:write`, `applications:read`, `enquiries:write`, `admins:manage`).
15. `role_permissions` — Many-to-many join between `roles` and `permissions`.
16. `admin_user_roles` — Many-to-many join between `admin_users` and `roles`.
17. `refresh_tokens` — Hashed refresh tokens for rotation & revocation (`id`, `adminUserId`, `tokenHash` unique, `expiresAt`, `revokedAt`, `replacedByTokenId`, `userAgent`, `ipAddress`, `createdAt`).
18. `audit_logs` — Security and admin activity trail (`id`, `adminUserId`, `action`, `resourceType`, `resourceId`, `details` JSON, `ipAddress`, `createdAt`).

## 3. Entity Relationship Summary

- `users` 1 — 0..1 `admin_users`
- `users` 1 — 0..* `candidate_applications`
- `admin_users` * — * `roles` via `admin_user_roles`
- `roles` * — * `permissions` via `role_permissions`
- `admin_users` 1 — * `refresh_tokens`
- `admin_users` 1 — * `audit_logs`
- `job_openings` 1 — * `candidate_applications`
- `candidate_applications` 1 — * `candidate_documents` (cascade delete or restricted cleanup)
- `admin_users` 1 — * `enquiries` (optional `assignedToId`)

> Prisma schema and migrations will be implemented in **Phase 3**.
