import os
import sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from fastapi.testclient import TestClient
from app.main import app
from app.services.seed_data import seed_database

def run_tests():
    print("=" * 60)
    print("RUNNING JOBCONNECT BACKEND INTEGRATION TEST SUITE")
    print("=" * 60)

    seed_database()

    with TestClient(app) as client:

        res = client.get("/api/health")
        assert res.status_code == 200, f"Health check failed: {res.text}"
        print("[PASS] 1. Health Check (/api/health) returned 200 OK")

        res = client.post("/api/auth/login", json={
            "email": "recruiter@technova.com",
            "password": "password123"
        })
        assert res.status_code == 200, f"Recruiter login failed: {res.text}"
        recruiter_token = res.json()["access_token"]
        recruiter_headers = {"Authorization": f"Bearer {recruiter_token}"}
        print("[PASS] 2. Demo Recruiter login succeeded")

        res = client.post("/api/auth/login", json={
            "email": "applicant@gmail.com",
            "password": "password123"
        })
        assert res.status_code == 200, f"Applicant login failed: {res.text}"
        applicant_token = res.json()["access_token"]
        applicant_headers = {"Authorization": f"Bearer {applicant_token}"}
        print("[PASS] 3. Demo Applicant login succeeded")

        test_email = "test.seeker@example.com"
        res = client.post("/api/auth/register", json={
            "full_name": "Test Job Seeker",
            "email": test_email,
            "password": "securepassword123",
            "role": "applicant"
        })
        assert res.status_code in [201, 409], f"Register failed: {res.text}"
        if res.status_code == 201:
            new_seeker_token = res.json()["access_token"]
            new_seeker_headers = {"Authorization": f"Bearer {new_seeker_token}"}
            print("[PASS] 4. New Applicant registration succeeded")
        else:

            res_log = client.post("/api/auth/login", json={"email": test_email, "password": "securepassword123"})
            new_seeker_headers = {"Authorization": f"Bearer {res_log.json()['access_token']}"}
            print("[PASS] 4. Test Applicant account ready")

        res_dup = client.post("/api/auth/register", json={
            "full_name": "Duplicate Tester",
            "email": test_email,
            "password": "password123",
            "role": "applicant"
        })
        assert res_dup.status_code == 409, "Duplicate email registration was not prevented!"
        print("[PASS] 5. Duplicate email registration prevented (HTTP 409 Conflict)")

        res_prof = client.put("/api/profile", json={
            "phone": "+91 9988776655",
            "location": "Mumbai, Maharashtra",
            "education": "Master of Computer Applications",
            "college": "VJTI Mumbai",
            "degree": "MCA",
            "graduation_year": "2024",
            "skills": "React, Python, FastAPI, TypeScript, Docker",
            "experience": "Fresher with 2 academic capstone projects in full stack web development"
        }, headers=new_seeker_headers)
        assert res_prof.status_code == 200, f"Profile update failed: {res_prof.text}"
        print("[PASS] 6. Applicant profile updated successfully")

        res_job = client.post("/api/jobs", json={
            "job_title": "Junior React & Node Developer",
            "company_name": "TechNova Solutions",
            "description": "Looking for a smart developer proficient in React frontend, responsive CSS and REST API integrations.",
            "required_skills": "React, JavaScript, HTML5, CSS3, REST API",
            "location": "Bangalore, Karnataka",
            "job_type": "Full-time",
            "experience_level": "Entry Level",
            "salary_or_stipend": "₹6,00,000 - ₹8,00,000 / year",
            "application_deadline": "2026-12-31"
        }, headers=recruiter_headers)
        assert res_job.status_code == 201, f"Job posting failed: {res_job.text}"
        created_job = res_job.json()
        job_id = created_job["id"]
        print(f"[PASS] 7. Recruiter posted job ID #{job_id} successfully")

        res_forbidden = client.post("/api/jobs", json={
            "job_title": "Fake Job by Applicant",
            "company_name": "Hacker Inc",
            "description": "This should be blocked by RBAC",
            "required_skills": "None",
            "location": "Remote",
            "job_type": "Full-time",
            "experience_level": "Entry Level"
        }, headers=applicant_headers)
        assert res_forbidden.status_code == 403, f"RBAC failed, applicant was able to post job! Status: {res_forbidden.status_code}"
        print("[PASS] 8. RBAC enforced: Applicant cannot post job (HTTP 403 Forbidden)")

        res_jobs = client.get("/api/jobs?q=React")
        assert res_jobs.status_code == 200
        jobs_list = res_jobs.json()
        assert len(jobs_list) > 0, "Job search returned 0 items"
        print(f"[PASS] 9. Job search and filtering verified ({len(jobs_list)} jobs found for 'React')")

        res_internships = client.get("/api/jobs?job_type=Internship")
        assert res_internships.status_code == 200
        internships = res_internships.json()
        assert all("internship" in j["job_type"].lower() for j in internships)
        print(f"[PASS] 10. Filter by job_type='Internship' verified ({len(internships)} internships)")

        res_apply = client.post("/api/applications", data={
            "job_id": job_id,
            "cover_letter": "I have solid React and modern frontend skills and would excel in this role."
        }, headers=applicant_headers)
        assert res_apply.status_code == 201, f"Application submission failed: {res_apply.text}"
        app_data = res_apply.json()
        app_id = app_data["id"]
        print(f"[PASS] 11. Job application submitted successfully (App ID #{app_id})")

        res_dup_app = client.post("/api/applications", data={
            "job_id": job_id,
            "cover_letter": "Applying second time to test duplicate check"
        }, headers=applicant_headers)
        assert res_dup_app.status_code == 409, f"Duplicate application was not prevented: {res_dup_app.status_code}"
        print("[PASS] 12. Duplicate application prevented (HTTP 409 Conflict)")

        res_my_apps = client.get("/api/applications/my", headers=applicant_headers)
        assert res_my_apps.status_code == 200
        my_apps = res_my_apps.json()
        assert any(a["id"] == app_id for a in my_apps), "Submitted application missing from applicant list"
        print(f"[PASS] 13. Applicant can track applications ({len(my_apps)} total applications found)")

        res_rec_apps = client.get(f"/api/jobs/{job_id}/applications", headers=recruiter_headers)
        assert res_rec_apps.status_code == 200
        job_apps = res_rec_apps.json()
        assert len(job_apps) >= 1
        print(f"[PASS] 14. Recruiter can view applications for posted job ({len(job_apps)} applicants)")

        res_status = client.put(f"/api/applications/{app_id}/status", json={
            "status": "Shortlisted"
        }, headers=recruiter_headers)
        assert res_status.status_code == 200, f"Status update failed: {res_status.text}"
        assert res_status.json()["status"] == "Shortlisted"
        print("[PASS] 15. Recruiter updated application status to 'Shortlisted'")

        res_my_apps2 = client.get("/api/applications/my", headers=applicant_headers)
        target_app = next(a for a in res_my_apps2.json() if a["id"] == app_id)
        assert target_app["status"] == "Shortlisted", f"Expected 'Shortlisted', got '{target_app['status']}'"
        print("[PASS] 16. Updated status immediately reflected in applicant dashboard ('Shortlisted')")

        res_dash = client.get("/api/recruiter/dashboard", headers=recruiter_headers)
        assert res_dash.status_code == 200
        dash_stats = res_dash.json()["stats"]
        assert dash_stats["total_jobs_posted"] >= 1
        assert dash_stats["total_applicants"] >= 1
        print(f"[PASS] 17. Recruiter Dashboard stats verified: {dash_stats}")

        res_app_dash = client.get("/api/applicant/dashboard", headers=applicant_headers)
        assert res_app_dash.status_code == 200
        app_dash_data = res_app_dash.json()
        assert app_dash_data["stats"]["total_applications"] >= 1
        assert "profile_completion" in app_dash_data
        print(f"[PASS] 18. Applicant Dashboard metrics verified: {app_dash_data['stats']}")

        client.delete(f"/api/jobs/{job_id}", headers=recruiter_headers)
        from app.database import SessionLocal
        from app.models.user import User
        db = SessionLocal()
        try:
            u = db.query(User).filter(User.email == test_email).first()
            if u:
                db.delete(u)
                db.commit()
        finally:
            db.close()

        print("=" * 60)
        print("ALL 18 INTEGRATION TESTS PASSED SUCCESSFULLY! (100% PASS RATE)")
        print("=" * 60)

if __name__ == "__main__":
    run_tests()
