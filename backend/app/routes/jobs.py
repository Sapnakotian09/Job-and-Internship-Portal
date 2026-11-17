from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.database import get_db
from app.models.user import User
from app.models.job import Job
from app.models.application import Application
from app.schemas.job import JobCreate, JobUpdate, JobResponse
from app.schemas.application import ApplicationResponse
from app.auth import get_current_recruiter, get_optional_current_user

router = APIRouter(prefix="/api/jobs", tags=["Jobs & Internships"])

def enrich_job_response(job: Job, db: Session, current_user: Optional[User] = None) -> JobResponse:
    applicants_count = db.query(Application).filter(Application.job_id == job.id).count()
    has_applied = False
    if current_user and current_user.role == "applicant":
        has_applied = db.query(Application).filter(
            Application.job_id == job.id,
            Application.applicant_id == current_user.id
        ).first() is not None

    return JobResponse(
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
        applicants_count=applicants_count,
        has_applied=has_applied
    )

@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    job_in: JobCreate,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db)
):
    job = Job(
        recruiter_id=current_user.id,
        job_title=job_in.job_title.strip(),
        company_name=job_in.company_name.strip(),
        description=job_in.description.strip(),
        required_skills=job_in.required_skills.strip(),
        location=job_in.location.strip(),
        job_type=job_in.job_type.strip(),
        experience_level=job_in.experience_level.strip(),
        salary_or_stipend=job_in.salary_or_stipend.strip() if job_in.salary_or_stipend else None,
        application_deadline=job_in.application_deadline.strip() if job_in.application_deadline else None,
        is_active=True
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return enrich_job_response(job, db, current_user)

@router.get("", response_model=List[JobResponse])
def get_jobs(
    q: Optional[str] = Query(None, description="Search term for title, company, skills or description"),
    location: Optional[str] = Query(None, description="Filter by location"),
    job_type: Optional[str] = Query(None, description="Filter by job type"),
    experience_level: Optional[str] = Query(None, description="Filter by experience level"),
    is_active: Optional[bool] = Query(True, description="Filter active jobs"),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Job)
    if is_active is not None:
        query = query.filter(Job.is_active == is_active)

    if q:
        search_pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Job.job_title.ilike(search_pattern),
                Job.company_name.ilike(search_pattern),
                Job.required_skills.ilike(search_pattern),
                Job.description.ilike(search_pattern)
            )
        )

    if location and location.strip().lower() != "all":
        query = query.filter(Job.location.ilike(f"%{location.strip()}%"))

    if job_type and job_type.strip().lower() != "all":
        query = query.filter(Job.job_type.ilike(f"%{job_type.strip()}%"))

    if experience_level and experience_level.strip().lower() != "all":
        query = query.filter(Job.experience_level.ilike(f"%{experience_level.strip()}%"))

    jobs = query.order_by(Job.created_at.desc()).all()
    return [enrich_job_response(j, db, current_user) for j in jobs]

@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    job_id: int,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job with id {job_id} not found"
        )
    return enrich_job_response(job, db, current_user)

@router.get("/{job_id}/applications", response_model=List[ApplicationResponse])
def get_job_applications(
    job_id: int,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db)
):

    from app.routes.applications import enrich_application_response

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

@router.put("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    job_update: JobUpdate,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job with id {job_id} not found"
        )
    if job.recruiter_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to modify this job posting"
        )

    update_dict = job_update.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(job, key, value)

    db.commit()
    db.refresh(job)
    return enrich_job_response(job, db, current_user)

@router.delete("/{job_id}", status_code=status.HTTP_200_OK)
def delete_job(
    job_id: int,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job with id {job_id} not found"
        )
    if job.recruiter_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to delete this job posting"
        )

    db.delete(job)
    db.commit()
    return {"message": "Job posting deleted successfully", "job_id": job_id}
