from typing import Optional
from pydantic import BaseModel

class ProfileUpdate(BaseModel):
    phone: Optional[str] = None
    location: Optional[str] = None
    education: Optional[str] = None
    college: Optional[str] = None
    degree: Optional[str] = None
    graduation_year: Optional[str] = None
    skills: Optional[str] = None
    experience: Optional[str] = None

class ProfileResponse(BaseModel):
    id: int
    user_id: int
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    education: Optional[str] = None
    college: Optional[str] = None
    degree: Optional[str] = None
    graduation_year: Optional[str] = None
    skills: Optional[str] = None
    experience: Optional[str] = None
    resume_path: Optional[str] = None
    is_complete: bool = False
    completion_percentage: int = 0

    class Config:
        from_attributes = True

