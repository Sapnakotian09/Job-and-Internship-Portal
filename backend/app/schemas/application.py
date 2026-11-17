from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from app.schemas.job import JobResponse
from app.schemas.user import UserResponse
from app.schemas.profile import ProfileResponse

class ApplicationCreate(BaseModel):
    job_id: int
    cover_letter: Optional[str] = None
    use_profile_resume: bool = True

class ApplicationStatusUpdate(BaseModel):
    status: str

class ApplicantDetail(BaseModel):
    id: int
    full_name: str
    email: str
    profile: Optional[ProfileResponse] = None

class ApplicationResponse(BaseModel):
    id: int
    applicant_id: int
    job_id: int
    resume_path: Optional[str] = None
    cover_letter: Optional[str] = None
    status: str
    applied_at: datetime
    job: Optional[JobResponse] = None
    applicant: Optional[ApplicantDetail] = None

    class Config:
        from_attributes = True
