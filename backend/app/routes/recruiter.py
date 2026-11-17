from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.job import Job
from app.models.application import Application
from app.schemas.job import JobResponse
from app.schemas.application import ApplicationResponse
from app.routes.applications import enrich_application_response
from app.routes.jobs import enrich_job_response
from app.auth import get_current_recruiter

router = APIRouter(prefix="/api/recruiter", tags=["Recruiter"])

@router.get("/dashboard")
def get_recruiter_dashboard(
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db)
):

    recruiter_jobs = db.query(Job).filter(Job.recruiter_id == current_user.id).all()
    job_ids = [j.id for j in recruiter_jobs]

    total_jobs_posted = len(recruiter_jobs)
    active_jobs = sum(1 for j in recruiter_jobs if j.is_active)

    if job_ids:
        all_apps = db.query(Application).filter(Application.job_id.in_(job_ids)).all()
    else:
        all_apps = []

    total_applicants = len(all_apps)
    pending_applications = sum(1 for a in all_apps if a.status.lower() == "pending")
    shortlisted_applicants = sum(1 for a in all_apps if a.status.lower() == "shortlisted")
    selected_applicants = sum(1 for a in all_apps if a.status.lower() == "selected")
    rejected_applicants = sum(1 for a in all_apps if a.status.lower() == "rejected")

    recent_apps = sorted(all_apps, key=lambda a: a.applied_at, reverse=True)[:5]

    return {
        "stats": {
            "total_jobs_posted": total_jobs_posted,
            "active_jobs": active_jobs,
            "total_applicants": total_applicants,
            "pending_applications": pending_applications,
            "shortlisted_applicants": shortlisted_applicants,
            "selected_applicants": selected_applicants,
            "rejected_applicants": rejected_applicants,
        },
        "recent_applications": [enrich_application_response(a) for a in recent_apps]
    }

@router.get("/jobs", response_model=List[JobResponse])
def get_recruiter_jobs(
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db)
):
    jobs = db.query(Job).filter(Job.recruiter_id == current_user.id).order_by(Job.created_at.desc()).all()
    return [enrich_job_response(j, db, current_user) for j in jobs]

@router.get("/applications", response_model=List[ApplicationResponse])
def get_all_recruiter_applications(
    job_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db)
):
    recruiter_jobs = db.query(Job).filter(Job.recruiter_id == current_user.id).all()
    job_ids = [j.id for j in recruiter_jobs]

    if not job_ids:
        return []

    query = db.query(Application).filter(Application.job_id.in_(job_ids))
    if job_id:
        query = query.filter(Application.job_id == job_id)
    if status and status.strip().lower() != "all":
        query = query.filter(Application.status.ilike(status.strip()))

    apps = query.order_by(Application.applied_at.desc()).all()
    return [enrich_application_response(a) for a in apps]
