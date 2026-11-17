from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.profile import ApplicantProfile
from app.models.job import Job
from app.models.application import Application
from app.schemas.job import JobResponse
from app.schemas.application import ApplicationResponse
from app.routes.profile import calculate_completion
from app.routes.applications import enrich_application_response
from app.routes.jobs import enrich_job_response
from app.auth import get_current_applicant

router = APIRouter(prefix="/api/applicant", tags=["Applicant Dashboard"])

@router.get("/dashboard")
def get_applicant_dashboard(
    current_user: User = Depends(get_current_applicant),
    db: Session = Depends(get_db)
):
    profile = db.query(ApplicantProfile).filter(ApplicantProfile.user_id == current_user.id).first()
    completion_data = calculate_completion(profile, current_user)

    user_apps = db.query(Application).filter(Application.applicant_id == current_user.id).all()
    total_applications = len(user_apps)
    pending_applications = sum(1 for a in user_apps if a.status.lower() == "pending")
    shortlisted_applications = sum(1 for a in user_apps if a.status.lower() == "shortlisted")
    selected_applications = sum(1 for a in user_apps if a.status.lower() == "selected")
    rejected_applications = sum(1 for a in user_apps if a.status.lower() == "rejected")

    recent_apps = sorted(user_apps, key=lambda a: a.applied_at, reverse=True)[:5]

    recent_jobs = db.query(Job).filter(Job.is_active == True).order_by(Job.created_at.desc()).limit(4).all()

    return {
        "user": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "role": current_user.role,
        },
        "profile_completion": completion_data,
        "stats": {
            "total_applications": total_applications,
            "pending_applications": pending_applications,
            "shortlisted_applications": shortlisted_applications,
            "selected_applications": selected_applications,
            "rejected_applications": rejected_applications,
        },
        "recent_applications": [enrich_application_response(a) for a in recent_apps],
        "recent_jobs": [enrich_job_response(j, db, current_user) for j in recent_jobs]
    }
