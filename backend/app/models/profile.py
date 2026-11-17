from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class ApplicantProfile(Base):
    __tablename__ = "applicant_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    phone = Column(String(30), nullable=True)
    location = Column(String(100), nullable=True)
    education = Column(String(100), nullable=True)
    college = Column(String(150), nullable=True)
    degree = Column(String(100), nullable=True)
    graduation_year = Column(String(10), nullable=True)
    skills = Column(Text, nullable=True)
    experience = Column(Text, nullable=True)
    resume_path = Column(String(255), nullable=True)

    user = relationship("User", back_populates="profile")
