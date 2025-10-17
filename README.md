# Internship Portal (Dark Mode by Default)

A simple full-stack app where companies can post internships and students can apply. The frontend is Vite + React with Tailwind styles (dark theme by default). The backend is Express with SQLite (better-sqlite3). Resumes can be uploaded in PDF/DOC/DOCX.

## Features
- Companies: create companies, post internships
- Students: view internships, submit applications with optional resume upload
- API: `/api/companies`, `/api/internships`, `/api/applications`
- Dark mode UI by default

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the dev servers (client + API):

```bash
npm run dev
```

- Client runs on `http://localhost:5173`
- API runs on `http://localhost:5174`
- Vite proxies `/api/*` to the API

The SQLite database is created at `db/app.db` automatically.

## API Overview

- POST `/api/companies` { name, website? } → { id, name, website }
- POST `/api/internships` { companyId, title, description, location?, isRemote?, stipend?, deadline? } → { id }
- GET `/api/internships` → list with company info
- POST `/api/applications` (multipart/form-data) fields: internshipId, fullName, email, coverLetter?, resume(File)

Uploads are stored in `uploads/resumes` and served from `/uploads/resumes/...`.

## Production build

```bash
npm run build
```

Then run only the server if you deploy the API separately. If you want to serve a static build, configure Express to serve `dist` (not required for dev in this setup).
