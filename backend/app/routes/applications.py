import os
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.profile import ApplicantProfile
from app.models.job import Job
from app.models.application import Application
from app.schemas.application import ApplicationResponse, ApplicationStatusUpdate
from app.schemas.job import JobResponse
from app.schemas.profile import ProfileResponse
from app.auth import get_current_applicant, get_current_recruiter
from app.config import (
    APPLICATION_STATUSES,
    RESUME_UPLOAD_DIR,
    ALLOWED_RESUME_EXTENSIONS,
    MAX_RESUME_SIZE_MB
)

router = APIRouter(prefix="/api/applications", tags=["Applications"])

def enrich_application_response(app: Application) -> ApplicationResponse:
    job = app.job
    applicant = app.applicant
    applicant_profile = applicant.profile if applicant else None

    profile_resp = None
    if applicant_profile:
        profile_resp = ProfileResponse(
            id=applicant_profile.id,
            user_id=applicant.id,
            full_name=applicant.full_name,
            email=applicant.email,
            phone=applicant_profile.phone,
            location=applicant_profile.location,
            education=applicant_profile.education,
            college=applicant_profile.college,
            degree=applicant_profile.degree,
            graduation_year=applicant_profile.graduation_year,
            skills=applicant_profile.skills,
            experience=applicant_profile.experience,
            resume_path=applicant_profile.resume_path,
            is_complete=True,
            completion_percentage=100
        )

    job_resp = None
    if job:
        job_resp = JobResponse(
            id=job.id,
            recruiter_id=job.recruiter_id,
            job_title=job.job_title,
            company_name=job.company_name,
            description=job.description,
            required_skills=job.required_skills,
            location=job.location,
            job_type=job.job_type,
            experience_level=job.experience_level,
            salary_or_stipend=job.salary_or_stipend,
            application_deadline=job.application_deadline,
            is_active=job.is_active,
            created_at=job.created_at,
            applicants_count=0,
            has_applied=True
        )

    return ApplicationResponse(
        id=app.id,
        applicant_id=app.applicant_id,
        job_id=app.job_id,
        resume_path=app.resume_path,
        cover_letter=app.cover_letter,
        status=app.status,
        applied_at=app.applied_at,
        job=job_resp,
        applicant={
            "id": applicant.id,
            "full_name": applicant.full_name,
            "email": applicant.email,
            "profile": profile_resp
        } if applicant else None
    )

@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def submit_application(
    job_id: int = Form(...),
    cover_letter: Optional[str] = Form(None),
    resume: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_applicant),
    db: Session = Depends(get_db)
):

    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    if not job.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This job posting is no longer active.")

    existing_app = db.query(Application).filter(
        Application.applicant_id == current_user.id,
        Application.job_id == job_id
    ).first()
    if existing_app:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already submitted an application for this opportunity."
        )

    profile = db.query(ApplicantProfile).filter(ApplicantProfile.user_id == current_user.id).first()
    resume_path = None

    if resume and resume.filename:

        _, ext = os.path.splitext(resume.filename.lower())
        if ext not in ALLOWED_RESUME_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file type '{ext}'. Only PDF resumes (.pdf) are supported."
            )
        content = await resume.read()
        if len(content) / (1024 * 1024) > MAX_RESUME_SIZE_MB:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Resume file exceeds {MAX_RESUME_SIZE_MB}MB limit."
            )
        unique_name = f"resume_user_{current_user.id}_{uuid.uuid4().hex[:8]}.pdf"
        file_path = os.path.join(RESUME_UPLOAD_DIR, unique_name)
        with open(file_path, "wb") as f:
            f.write(content)
        resume_path = f"uploads/resumes/{unique_name}"

        if profile and not profile.resume_path:
            profile.resume_path = resume_path
            db.commit()
    elif profile and profile.resume_path:

        resume_path = profile.resume_path
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A resume is required to apply. Please upload a PDF resume or attach one in your profile."
        )

    new_application = Application(
        applicant_id=current_user.id,
        job_id=job.id,
        resume_path=resume_path,
        cover_letter=cover_letter.strip() if cover_letter else None,
        status="Pending"
    )
    db.add(new_application)
    db.commit()
    db.refresh(new_application)

    return enrich_application_response(new_application)

@router.get("/my", response_model=List[ApplicationResponse])
def get_my_applications(
    current_user: User = Depends(get_current_applicant),
    db: Session = Depends(get_db)
):
    apps = db.query(Application).filter(
        Application.applicant_id == current_user.id
    ).order_by(Application.applied_at.desc()).all()

    return [enrich_application_response(a) for a in apps]

@router.get("/job/{job_id}", response_model=List[ApplicationResponse])
def get_job_applications(
    job_id: int,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    if job.recruiter_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view applications for this job."
        )

    apps = db.query(Application).filter(Application.job_id == job_id).order_by(Application.applied_at.desc()).all()
    return [enrich_application_response(a) for a in apps]

@router.put("/{application_id}/status", response_model=ApplicationResponse)
def update_application_status(
    application_id: int,
    status_update: ApplicationStatusUpdate,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db)
):
    new_status = status_update.status.strip()
    if new_status not in APPLICATION_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status '{new_status}'. Allowed statuses: {', '.join(APPLICATION_STATUSES)}"
        )

    app = db.query(Application).filter(Application.id == application_id).first()
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    job = db.query(Job).filter(Job.id == app.job_id).first()
    if not job or job.recruiter_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to update this application status."
        )

    app.status = new_status
    db.commit()
    db.refresh(app)

    return enrich_application_response(app)
