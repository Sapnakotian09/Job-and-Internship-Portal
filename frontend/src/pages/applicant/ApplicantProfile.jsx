import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Calendar,
  Briefcase,
  Code,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Download,
  Loader2
} from 'lucide-react';

export const ApplicantProfile = () => {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    phone: '',
    location: '',
    education: '',
    college: '',
    degree: '',
    graduation_year: '',
    skills: '',
    experience: ''
  });

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const fetchProfile = async () => {
    try {
      const res = await api.get('/profile');
      setProfile(res.data);
      setFormData({
        phone: res.data.phone || '',
        location: res.data.location || '',
        education: res.data.education || '',
        college: res.data.college || '',
        degree: res.data.degree || '',
        graduation_year: res.data.graduation_year || '',
        skills: res.data.skills || '',
        experience: res.data.experience || ''
      });
    } catch (err) {
      console.error("Failed to load profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage({ type: '', text: '' });

    try {
      const res = await api.put('/profile', formData);
      setProfile(res.data);
      setStatusMessage({ type: 'success', text: 'Profile details updated successfully!' });
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setStatusMessage({ type: 'error', text: 'Only PDF resume files (.pdf) are allowed.' });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setStatusMessage({ type: 'error', text: 'File exceeds 10MB limit.' });
      return;
    }

    const uploadData = new FormData();
    uploadData.append('file', file);

    setUploadingResume(true);
    setStatusMessage({ type: '', text: '' });

    try {
      const res = await api.post('/profile/resume', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile(res.data);
      setStatusMessage({ type: 'success', text: 'Resume uploaded successfully!' });
    } catch (err) {
      const detail = err.response?.data?.detail || 'Resume upload failed.';
      setStatusMessage({ type: 'error', text: detail });
    } finally {
      setUploadingResume(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--slate-500)' }}>
        Loading your profile...
      </div>
    );
  }

  const resumeFileName = profile?.resume_path ? profile.resume_path.split('/').pop() : null;
  const resumeDownloadUrl = resumeFileName ? `http://127.0.0.1:8000/api/uploads/resumes/${resumeFileName}` : null;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', color: 'var(--slate-900)' }}>
          Candidate Profile
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
          Keep your professional profile and resume up-to-date to impress prospective employers.
        </p>
      </div>

      {statusMessage.text && (
        <div
          style={{
            background: statusMessage.type === 'success' ? 'var(--success-50)' : 'var(--danger-50)',
            border: `1px solid ${statusMessage.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            color: statusMessage.type === 'success' ? '#065f46' : '#991b1b',
            padding: '0.85rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.9rem'
          }}
        >
          {statusMessage.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '1.5rem', marginBottom: '2rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', color: 'var(--slate-900)' }}>Profile Strength</h3>
            {profile?.is_complete ? (
              <span className="badge badge-selected">Complete</span>
            ) : (
              <span className="badge badge-pending">Incomplete</span>
            )}
          </div>
          <span style={{ fontWeight: 700, color: 'var(--primary-600)' }}>
            {profile?.completion_percentage || 0}%
          </span>
        </div>
        <div className="progress-bar-container">
          <div
            className="progress-bar-fill"
            style={{ width: `${profile?.completion_percentage || 0}%` }}
          />
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--slate-500)', marginTop: '0.5rem' }}>
          Tip: Ensure you have added your phone, college, degree, skills, and uploaded a valid PDF resume.
        </p>
      </div>

      <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '1.75rem', marginBottom: '2rem', boxShadow: 'var(--shadow-sm)' }}>
        <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Resume Document</h3>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
          Upload your official PDF resume for recruiters to review during application evaluation.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', padding: '1rem', background: 'var(--slate-50)', border: '1px solid var(--slate-200)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: 'var(--radius-md)', background: 'var(--primary-100)', color: 'var(--primary-700)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={22} />
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--slate-800)' }}>
                {resumeFileName ? resumeFileName : 'No resume uploaded yet'}
              </p>
              <span style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                {resumeFileName ? 'Ready for recruiter review' : 'Please upload your PDF resume (Max 10MB)'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {resumeDownloadUrl && (
              <a
                href={resumeDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <Download size={15} />
                <span>Download Resume</span>
              </a>
            )}

            <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              <span>{uploadingResume ? 'Uploading...' : resumeFileName ? 'Replace Resume' : 'Upload PDF'}</span>
              <input
                type="file"
                accept=".pdf"
                onChange={handleResumeUpload}
                disabled={uploadingResume}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>
      </div>

      <div className="form-card">
        <form onSubmit={handleProfileSubmit}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--slate-100)', paddingBottom: '0.5rem' }}>
            Personal & Academic Information
          </h3>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={user?.full_name || ''}
                disabled
                style={{ background: 'var(--slate-100)', cursor: 'not-allowed' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={user?.email || ''}
                disabled
                style={{ background: 'var(--slate-100)', cursor: 'not-allowed' }}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                name="phone"
                className="form-input"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Location / City</label>
              <input
                type="text"
                name="location"
                className="form-input"
                placeholder="e.g. Bangalore, Karnataka"
                value={formData.location}
                onChange={handleChange}
              />
            </div>
          </div>

          <h3 style={{ fontSize: '1.15rem', margin: '1.5rem 0 1.25rem', borderBottom: '1px solid var(--slate-100)', paddingBottom: '0.5rem' }}>
            Education & Academic Details
          </h3>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">College / University Name</label>
              <input
                type="text"
                name="college"
                className="form-input"
                placeholder="e.g. RV College of Engineering"
                value={formData.college}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Degree & Major</label>
              <input
                type="text"
                name="degree"
                className="form-input"
                placeholder="e.g. B.Tech in Computer Science"
                value={formData.degree}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Graduation Year</label>
              <input
                type="text"
                name="graduation_year"
                className="form-input"
                placeholder="e.g. 2025"
                value={formData.graduation_year}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Overall Education Summary</label>
              <input
                type="text"
                name="education"
                className="form-input"
                placeholder="e.g. Undergraduate, CGPA: 8.8 / 10"
                value={formData.education}
                onChange={handleChange}
              />
            </div>
          </div>

          <h3 style={{ fontSize: '1.15rem', margin: '1.5rem 0 1.25rem', borderBottom: '1px solid var(--slate-100)', paddingBottom: '0.5rem' }}>
            Technical Skills & Experience
          </h3>

          <div className="form-group">
            <label className="form-label">Technical Skills (Comma Separated)</label>
            <input
              type="text"
              name="skills"
              className="form-input"
              placeholder="e.g. React.js, Python, FastAPI, JavaScript, Tailwind CSS, SQLite, Git"
              value={formData.skills}
              onChange={handleChange}
            />
            <p style={{ fontSize: '0.78rem', color: 'var(--slate-500)', marginTop: '0.35rem' }}>
              These skills will match with recruiter job requirements during candidate search.
            </p>
          </div>

          <div className="form-group">
            <label className="form-label">Experience & Academic Projects</label>
            <textarea
              name="experience"
              className="form-textarea"
              rows={4}
              placeholder="Summarize your internship experience, academic capstones, hackathon projects or leadership roles..."
              value={formData.experience}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <span>Save Profile Information</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
