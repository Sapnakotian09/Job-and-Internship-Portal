# JobConnect – Job and Internship Portal

A full-stack web application that connects students and job seekers with recruiters offering full-time jobs and internships.

## Features

### Public
- Landing page with search bar, live job/internship counts, and recent listings
- Browse, search, and filter jobs by keyword, type (`Full-time`, `Internship`, `Part-time`, `Contract`, `Remote`), experience level, and location
- Detailed job view with skills, compensation, and application deadline
- User registration and login with JWT authentication and role-based access

### Applicant
- Applicant dashboard showing profile completion percentage and application statistics
- Profile management with education, college, degree, graduation year, skills, experience, and PDF resume upload/download
- Apply modal supporting saved or newly uploaded PDF resumes and cover letters (with duplicate application prevention)
- Application tracker displaying live status (`Pending`, `Under Review`, `Shortlisted`, `Selected`, `Rejected`)

### Recruiter
- Recruiter dashboard with posted jobs and applicant counts
- Post new jobs or internships
- Manage jobs (edit details, toggle Active/Closed, delete postings)
- View applications per job, inspect applicant details, download PDF resumes, and update application statuses

## Tech Stack

- **Frontend:** React.js, Vite, React Router DOM, Axios, Lucide React, CSS3
- **Backend:** Python, FastAPI, Uvicorn, SQLAlchemy ORM, Pydantic
- **Database:** SQLite (`backend/jobconnect.db`)
- **Authentication:** JWT (`python-jose`) and `bcrypt` password hashing

## Project Structure

```text
├── backend/
│   ├── app/
│   │   ├── models/        # SQLAlchemy models (User, ApplicantProfile, Job, Application)
│   │   ├── routes/        # FastAPI endpoints (auth, profile, jobs, applications, recruiter, applicant)
│   │   ├── schemas/       # Pydantic request/response schemas
│   │   ├── services/      # Database seed script
│   │   ├── auth.py        # Password hashing, JWT & role dependencies
│   │   ├── config.py      # App settings and upload paths
│   │   ├── database.py    # SQLite connection and session setup
│   │   └── main.py        # FastAPI app entry point
│   ├── uploads/resumes/   # Uploaded PDF resumes
│   ├── requirements.txt
│   └── test_backend.py    # Backend integration tests
└── frontend/
    ├── src/
    │   ├── api/           # Axios client with JWT interceptor
    │   ├── components/    # Navbar, Footer, Sidebar, JobCard, StatusBadge, ApplyModal, ProtectedRoute
    │   ├── config/        # Job types, experience levels, status styles
    │   ├── context/       # AuthContext
    │   ├── pages/         # Public, Applicant, and Recruiter pages
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Setup & Running Locally

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- Backend API: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

- Frontend App: `http://localhost:5173`

### 3. Run Backend Tests

```bash
python backend/test_backend.py
```

## Test Accounts

- **Applicant:** `applicant@gmail.com` / `password123`
- **Recruiter:** `recruiter@technova.com` / `password123`
