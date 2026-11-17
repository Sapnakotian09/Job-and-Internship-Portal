import os
from datetime import datetime, timedelta
from app.database import SessionLocal, Base, engine
from app.models.user import User
from app.models.profile import ApplicantProfile
from app.models.job import Job
from app.models.application import Application
from app.auth import hash_password
from app.config import RESUME_UPLOAD_DIR

def create_sample_pdf(file_path: str, title: str):
    stream = f"BT /F1 18 Tf 50 720 Td ({title}) Tj ET\n"
    stream += "BT /F1 12 Tf 50 680 Td (Candidate: Rahul Verma | Email: applicant@gmail.com | Phone: +91 98765 43210) Tj ET\n"
    stream += "BT /F1 12 Tf 50 650 Td (Education: B.Tech in Computer Science and Engineering - RV College of Engg) Tj ET\n"
    stream += "BT /F1 12 Tf 50 620 Td (Key Skills: React.js, Python, FastAPI, JavaScript, Tailwind, SQLite, Git) Tj ET\n"
    stream += "BT /F1 12 Tf 50 590 Td (Experience: Academic Projects & Open Source Contributions) Tj ET\n"
    stream_len = len(stream)

    pdf = (
        f"%PDF-1.4\n"
        f"1 0 obj <</Type /Catalog /Pages 2 0 R>> endobj\n"
        f"2 0 obj <</Type /Pages /Kids [3 0 R] /Count 1>> endobj\n"
        f"3 0 obj <</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources <</Font <</F1 5 0 R>>>>>> endobj\n"
        f"4 0 obj <</Length {stream_len}>> stream\n{stream}endstream\nendobj\n"
        f"5 0 obj <</Type /Font /Subtype /Type1 /BaseFont /Helvetica>> endobj\n"
        f"xref\n0 6\n"
        f"0000000000 65535 f\n"
        f"0000000009 00000 n\n"
        f"0000000058 00000 n\n"
        f"0000000115 00000 n\n"
        f"0000000234 00000 n\n"
        f"0000000305 00000 n\n"
        f"trailer <</Size 6 /Root 1 0 R>>\n"
        f"startxref\n382\n%%EOF\n"
    )
    with open(file_path, "wb") as f:
        f.write(pdf.encode("latin-1"))

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        if db.query(User).first():
            return

        recruiter_pw = hash_password("password123")
        recruiter1 = User(
            full_name="HR Priya Sharma",
            email="recruiter@technova.com",
            password_hash=recruiter_pw,
            role="recruiter"
        )
        db.add(recruiter1)
        db.commit()
        db.refresh(recruiter1)

        applicant_pw = hash_password("password123")
        applicant1 = User(
            full_name="Rahul Verma",
            email="applicant@gmail.com",
            password_hash=applicant_pw,
            role="applicant"
        )
        db.add(applicant1)
        db.commit()
        db.refresh(applicant1)

        sample_resume_file = "resume_user_rahul_demo.pdf"
        sample_resume_path = os.path.join(RESUME_UPLOAD_DIR, sample_resume_file)
        if not os.path.exists(sample_resume_path):
            create_sample_pdf(sample_resume_path, "Rahul Verma - Software Resume")

        profile1 = ApplicantProfile(
            user_id=applicant1.id,
            phone="+91 98765 43210",
            location="Bangalore, Karnataka",
            education="B.Tech in Computer Science and Engineering",
            college="RV College of Engineering",
            degree="Bachelor of Technology",
            graduation_year="2025",
            skills="React.js, JavaScript, Python, FastAPI, SQLite, Git, CSS3, REST APIs",
            experience="6-month web development internship building React applications.",
            resume_path=f"uploads/resumes/{sample_resume_file}"
        )
        db.add(profile1)
        db.commit()

        now = datetime.utcnow()
        deadline1 = (now + timedelta(days=30)).strftime("%Y-%m-%d")
        deadline2 = (now + timedelta(days=20)).strftime("%Y-%m-%d")

        jobs = [
            Job(
                recruiter_id=recruiter1.id,
                job_title="Full Stack Developer (React & FastAPI)",
                company_name="TechNova Solutions",
                description="Build web applications using React on the frontend and Python FastAPI with SQLite on the backend.",
                required_skills="React, JavaScript, Python, FastAPI, SQLite, Git",
                location="Bangalore, Karnataka",
                job_type="Full-time",
                experience_level="Entry Level",
                salary_or_stipend="₹6,50,000 - ₹9,00,000 / year",
                application_deadline=deadline1,
                is_active=True
            ),
            Job(
                recruiter_id=recruiter1.id,
                job_title="Frontend React Developer Intern",
                company_name="TechNova Solutions",
                description="Internship for students to build responsive web pages and connect React components with REST APIs.",
                required_skills="React.js, HTML5, CSS3, JavaScript",
                location="Remote",
                job_type="Internship",
                experience_level="Intern",
                salary_or_stipend="₹25,000 / month",
                application_deadline=deadline2,
                is_active=True
            ),
            Job(
                recruiter_id=recruiter1.id,
                job_title="Python Backend Intern",
                company_name="TechNova Solutions",
                description="Work with our backend team to build APIs using Python, FastAPI, and SQLAlchemy.",
                required_skills="Python, FastAPI, SQLAlchemy, SQLite, Git",
                location="Hyderabad, Telangana",
                job_type="Internship",
                experience_level="Intern",
                salary_or_stipend="₹20,000 / month",
                application_deadline=deadline2,
                is_active=True
            ),
            Job(
                recruiter_id=recruiter1.id,
                job_title="UI/UX & Frontend Developer",
                company_name="TechNova Solutions",
                description="Design clean layouts and build reusable React components for our web products.",
                required_skills="HTML5, CSS3, JavaScript, React.js, Figma",
                location="Pune, Maharashtra",
                job_type="Full-time",
                experience_level="Mid Level",
                salary_or_stipend="₹7,00,000 - ₹10,00,000 / year",
                application_deadline=deadline1,
                is_active=True
            )
        ]

        db.add_all(jobs)
        db.commit()

        for j in jobs:
            db.refresh(j)

        app1 = Application(
            applicant_id=applicant1.id,
            job_id=jobs[1].id,
            resume_path=f"uploads/resumes/{sample_resume_file}",
            cover_letter="I have built multiple React projects and would love to contribute my frontend skills to TechNova Solutions.",
            status="Shortlisted",
            applied_at=now - timedelta(days=2)
        )
        app2 = Application(
            applicant_id=applicant1.id,
            job_id=jobs[0].id,
            resume_path=f"uploads/resumes/{sample_resume_file}",
            cover_letter="I have strong experience in React and FastAPI integration with SQLite and look forward to this opportunity.",
            status="Under Review",
            applied_at=now - timedelta(days=1)
        )
        db.add_all([app1, app2])
        db.commit()

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
