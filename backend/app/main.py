import os
from datetime import datetime
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from app.config import RESUME_UPLOAD_DIR
from app.database import Base, engine
from app.services.seed_data import seed_database
from app.routes import (
    auth_router,
    profile_router,
    jobs_router,
    applications_router,
    recruiter_router,
    applicant_router,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="JobConnect - Job and Internship Portal API",
    description="Backend REST API for JobConnect",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(jobs_router)
app.include_router(applications_router)
app.include_router(recruiter_router)
app.include_router(applicant_router)

@app.on_event("startup")
def on_startup():

    os.makedirs(RESUME_UPLOAD_DIR, exist_ok=True)
    try:
        seed_database()
    except Exception as e:
        print(f"Startup seed notice: {e}")

@app.get("/", tags=["General"])
def root():

    return {
        "message": "JobConnect API is running",
        "docs": "/docs",
        "health": "/api/health"
    }

@app.get("/api/health", tags=["General"])
def health_check():

    return {
        "status": "ok",
        "app": "JobConnect – Job and Internship Portal",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat(),
        "database": "SQLite (Connected)",
    }

@app.get("/api/uploads/resumes/{filename}", tags=["General"])
def get_resume_file(filename: str):

    clean_filename = os.path.basename(filename)
    file_path = os.path.join(RESUME_UPLOAD_DIR, clean_filename)

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Resume file '{clean_filename}' was not found on the server."
        )

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=clean_filename,
        content_disposition_type="inline"
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
