from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    recruiter_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    job_title = Column(String(150), nullable=False, index=True)
    company_name = Column(String(150), nullable=False, index=True)
    description = Column(Text, nullable=False)
    required_skills = Column(String(255), nullable=False)
    location = Column(String(100), nullable=False, index=True)
    job_type = Column(String(50), nullable=False, default="Full-time")
    experience_level = Column(String(50), nullable=False, default="Entry Level")
    salary_or_stipend = Column(String(100), nullable=True)
    application_deadline = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    recruiter = relationship("User", back_populates="jobs")
    applications = relationship("Application", back_populates="job", cascade="all, delete-orphan")
