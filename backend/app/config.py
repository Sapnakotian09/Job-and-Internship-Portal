import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATABASE_PATH = os.path.join(BASE_DIR, "jobconnect.db")
DATABASE_URL = f"sqlite:///{DATABASE_PATH}"

SECRET_KEY = os.getenv("JWT_SECRET", "jobconnect-secret-key-2026")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7

UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
RESUME_UPLOAD_DIR = os.path.join(UPLOAD_DIR, "resumes")
os.makedirs(RESUME_UPLOAD_DIR, exist_ok=True)

ALLOWED_RESUME_EXTENSIONS = {".pdf"}
MAX_RESUME_SIZE_MB = 10

JOB_TYPES = ["Full-time", "Internship", "Part-time", "Contract", "Remote"]
EXPERIENCE_LEVELS = ["Entry Level", "Mid Level", "Senior Level", "Intern", "Director"]
APPLICATION_STATUSES = ["Pending", "Under Review", "Shortlisted", "Rejected", "Selected"]
