# IskoCentral

Web-based LMS prototype for the BSIT 3-1 Project Management course.

The interface uses a PUP-inspired maroon, gold, and warm-neutral palette; it does not use official university artwork.

## Reporting scope

- Account Management: 100% reporting baseline
- Course Material Management: 100% reporting baseline
- Assignment Posting and Submission: 80% reporting baseline
- Grade Recording and Viewing: 0%, not implemented

The 80% and 0% figures are approved academic reporting estimates, not calculated implementation metrics.

## Setup on Windows PowerShell

Prerequisites:
- Node.js and npm
- A running local MySQL server

With XAMPP, start **MySQL** (Apache is optional and FileZilla is not needed). Open phpMyAdmin and create an empty database named `iskocentral` using `utf8mb4` collation.

From the project root in Windows PowerShell:

```powershell
npm install
npm --prefix backend install
npm --prefix frontend install
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` with your MySQL credentials if they differ from the usual XAMPP default (`root` with no password). Replace `JWT_SECRET` with a long random secret, and set a private `FACULTY_REGISTRATION_CODE` if faculty self-registration is needed. Never commit `backend\.env`.

```powershell
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:5173`.

Demo accounts after seeding:
- Faculty: `faculty@iskocentral.local` / `Faculty123!`
- Student: `student@iskocentral.local` / `Student123!`

These are local demonstration credentials. Change or remove them before any non-local deployment.
The seed creates the seven subjects shown in the provided course list, with 14 downloadable PDF/TXT/CSV resources, nine assignment postings, and two example submissions (PDF and TXT). Rerun `npm run db:seed` after pulling updates to populate the sample content in an existing local database. The seed replaces its four known earlier demo courses and their attached records/files; it leaves courses with other codes untouched.

Stop the processes with `Ctrl+C`.
