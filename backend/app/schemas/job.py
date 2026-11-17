from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

class JobBase(BaseModel):
    job_title: str = Field(..., min_length=2, max_length=150)
    company_name: str = Field(..., min_length=2, max_length=150)
    description: str = Field(..., min_length=10)
    required_skills: str = Field(..., min_length=2)
    location: str = Field(..., min_length=2, max_length=100)
    job_type: str = Field(default="Full-time")
    experience_level: str = Field(default="Entry Level")
    salary_or_stipend: Optional[str] = None
    application_deadline: Optional[str] = None

class JobCreate(JobBase):
    pass

class JobUpdate(BaseModel):
    job_title: Optional[str] = None
    company_name: Optional[str] = None
    description: Optional[str] = None
    required_skills: Optional[str] = None
    location: Optional[str] = None
    job_type: Optional[str] = None
    experience_level: Optional[str] = None
    salary_or_stipend: Optional[str] = None
    application_deadline: Optional[str] = None
    is_active: Optional[bool] = None

class JobResponse(JobBase):
    id: int
    recruiter_id: int
    is_active: bool
    created_at: datetime
    applicants_count: int = 0
    has_applied: bool = False

    class Config:
        from_attributes = True
