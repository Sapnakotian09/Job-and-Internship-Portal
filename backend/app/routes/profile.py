import os
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.profile import ApplicantProfile
from app.schemas.profile import ProfileUpdate, ProfileResponse
from app.auth import get_current_applicant
from app.config import RESUME_UPLOAD_DIR, ALLOWED_RESUME_EXTENSIONS, MAX_RESUME_SIZE_MB

router = APIRouter(prefix="/api/profile", tags=["Applicant Profile"])

def calculate_completion(profile: Optional[ApplicantProfile], user: User) -> dict:
    if not profile:
        return {"is_complete": False, "completion_percentage": 0}

    fields = [
        bool(profile.phone and profile.phone.strip()),
        bool(profile.location and profile.location.strip()),
        bool((profile.college and profile.college.strip()) or (profile.education and profile.education.strip())),
        bool(profile.degree and profile.degree.strip()),
        bool(profile.graduation_year and profile.graduation_year.strip()),
        bool(profile.skills and profile.skills.strip()),
        bool(profile.resume_path and profile.resume_path.strip()),
    ]
    completed_count = sum(fields)
    total_fields = len(fields)
    pct = int((completed_count / total_fields) * 100)

    is_complete = completed_count >= 5 and bool(profile.resume_path)
    return {
        "is_complete": is_complete,
        "completion_percentage": pct
    }

def format_profile_response(profile: ApplicantProfile, user: User) -> ProfileResponse:
    stats = calculate_completion(profile, user)
    return ProfileResponse(
        id=profile.id,
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        phone=profile.phone,
        location=profile.location,
        education=profile.education,
        college=profile.college,
        degree=profile.degree,
        graduation_year=profile.graduation_year,
        skills=profile.skills,
        experience=profile.experience,
        resume_path=profile.resume_path,
        is_complete=stats["is_complete"],
        completion_percentage=stats["completion_percentage"]
    )

@router.get("", response_model=ProfileResponse)
def get_applicant_profile(
    current_user: User = Depends(get_current_applicant),
    db: Session = Depends(get_db)
):
    profile = db.query(ApplicantProfile).filter(ApplicantProfile.user_id == current_user.id).first()
    if not profile:
        profile = ApplicantProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return format_profile_response(profile, current_user)

@router.put("", response_model=ProfileResponse)
def update_applicant_profile(
    profile_data: ProfileUpdate,
    current_user: User = Depends(get_current_applicant),
    db: Session = Depends(get_db)
):
    profile = db.query(ApplicantProfile).filter(ApplicantProfile.user_id == current_user.id).first()
    if not profile:
        profile = ApplicantProfile(user_id=current_user.id)
        db.add(profile)

    update_dict = profile_data.model_dump(exclude_unset=True)
    for field, value in update_dict.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return format_profile_response(profile, current_user)

@router.post("/resume", response_model=ProfileResponse)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_applicant),
    db: Session = Depends(get_db)
):

    filename = file.filename or ""
    _, ext = os.path.splitext(filename.lower())
    if ext not in ALLOWED_RESUME_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type '{ext}'. Only PDF resumes (.pdf) are supported."
        )

    content = await file.read()
    file_size_mb = len(content) / (1024 * 1024)
    if file_size_mb > MAX_RESUME_SIZE_MB:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum allowed size of {MAX_RESUME_SIZE_MB}MB."
        )

    unique_name = f"resume_user_{current_user.id}_{uuid.uuid4().hex[:8]}.pdf"
    file_path = os.path.join(RESUME_UPLOAD_DIR, unique_name)

    with open(file_path, "wb") as f:
        f.write(content)

    profile = db.query(ApplicantProfile).filter(ApplicantProfile.user_id == current_user.id).first()
    if not profile:
        profile = ApplicantProfile(user_id=current_user.id)
        db.add(profile)

    profile.resume_path = f"uploads/resumes/{unique_name}"
    db.commit()
    db.refresh(profile)

    return format_profile_response(profile, current_user)
