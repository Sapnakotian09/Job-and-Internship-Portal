from app.routes.auth import router as auth_router
from app.routes.profile import router as profile_router
from app.routes.jobs import router as jobs_router
from app.routes.applications import router as applications_router
from app.routes.recruiter import router as recruiter_router
from app.routes.applicant import router as applicant_router

__all__ = [
    "auth_router",
    "profile_router",
    "jobs_router",
    "applications_router",
    "recruiter_router",
    "applicant_router",
]

