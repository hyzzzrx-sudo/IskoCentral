# IskoCentral Development Status

## 1. Project overview

IskoCentral is a web-based learning management system prototype for a BSIT 3-1 Project Management course. The application demonstrates the approved December 8, 2026 development baseline.

## 2. Reporting cutoff date

December 8, 2026.

## 3. Technology stack

- React and Vite
- JavaScript
- Tailwind CSS
- Node.js and Express.js
- MySQL
- Prisma ORM

## 4. Approved reporting baseline

| Area | Reported status |
|---|---|
| Requirements and Validation | 100% completed |
| Solution Design | 100% completed |
| Account Management | 100% completed |
| Course Material Management | 100% completed |
| Assignment Posting and Submission | 80% completed |
| Grade Recording and Viewing | 0% - not started |

These percentages are project-management reporting estimates rather than automatically calculated software metrics.

## 5. Implemented functionality

### Account Management

Registration, login, logout, password hashing, cookie-based sessions, profile editing, password change, role authorization, and persistent Prisma/MySQL records.

Faculty self-registration requires a private registration code configured by the developer; public registration cannot grant faculty role without it.

### Course Material Management

Faculty course creation and editing, faculty material upload and deletion, local file storage, material metadata, course access relationships, student material viewing/download, and a searchable course list with course resources and assignments.

### Assignment Posting and Submission

Faculty assignment creation and editing, course association, assignment viewing, student assignment viewing, file submission, submission timestamps, basic submitted-status retrieval, and student filters for pending and submitted work.

### Demonstration content and UI

The dashboard provides role-specific guidance, database-backed summary counts, and a clearly labeled snapshot of the fixed reporting baseline. The interface uses a PUP-inspired maroon, gold, and neutral palette without university artwork. The idempotent seed adds the seven subjects from the provided course list, 14 downloadable PDF/TXT/CSV resources, nine assignments, and two sample submissions (PDF and TXT).
## 6. Partially completed module

Assignment Posting and Submission remains at the approved 80% reporting baseline. The implemented workflows are available for demonstration.

Not implemented by design:

- Faculty-side submission review interface
- Faculty-side submission download workflow
- Advanced late-submission and repeated-submission handling
- Complete assignment workflow integration testing

Repeated submissions are prevented by the current database relationship, but no advanced late/repeat workflow is provided.

## 7. Unimplemented modules

Grade Recording and Viewing remains unavailable. No grade API, grade database entity, grade computation, or grade interface is implemented. The Grade Management route explicitly displays "Not Yet Available".

## 8. Actual implementation and verification

Actual verification evidence is recorded separately from the approved reporting baseline. Based on checks run in the development workspace and the Windows/XAMPP command output reported on December 11, 2026:

- Application source: implemented
- Frontend production build: successfully verified
- Backend health endpoint: successfully verified
- Prisma client generation: successfully verified
- Windows/XAMPP MySQL migration: successfully applied the initial migration; Prisma reported the database schema was in sync
- Database seed: completed successfully
- Development servers: API and Vite both started successfully
- Automated functional tests: not yet executed
- Browser workflow testing: not yet reported; registration, login, role restrictions, course/material workflows, and assignment submission still need hands-on verification
- Dependency audit: installation reported 10 backend advisories (9 high, 1 moderate) and 6 frontend advisories (5 high, 1 moderate); not yet remediated
- Revised demo seed: source implemented; replaces the four earlier known demo courses and their attached records/files, preserves other course codes, and needs to be rerun on the Windows database after pulling the update

The successful setup and startup checks do not constitute end-to-end functional test coverage.

## 9. Known limitations

- A local MySQL server and valid `DATABASE_URL` are required.
- A MySQL database named `iskocentral` must be created before applying migrations.
- The frontend and backend require separate local processes.
- Material uploads are stored on the backend filesystem.
- Submission download and faculty submission review are intentionally out of scope.
- Late and repeated submission workflows are intentionally basic or unfinished.
- Dependencies have unresolved npm audit findings; avoid applying major upgrades without compatibility checks.

## 10. Recommended next development activities

1. Pull the UI/demo-content update, rerun `npm run db:seed`, and perform browser smoke tests for registration/login, role access, profile changes, courses/materials, and assignment posting/submission.
2. Resolve dependency audit findings through compatible updates and verify the build and database workflows; do not use `npm audit fix --force` blindly.
3. Record additional verified evidence separately from the approved reporting baseline.
4. Only after explicit approval, implement the remaining 20% of the assignment module.
