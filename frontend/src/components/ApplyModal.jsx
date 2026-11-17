import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { X, Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export const ApplyModal = ({ job, onClose, onSuccess }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [useProfileResume, setUseProfileResume] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'applicant') return;

    const fetchProfile = async () => {
      try {
        const res = await api.get('/profile');
        setProfile(res.data);
        if (!res.data.resume_path) {
          setUseProfileResume(false);
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoadingProfile(false);
      }
    };
    fetchProfile();
  }, [user]);

  if (!user) {
    return (
      <div className="modal-overlay">
        <div className="modal-content" style={{ maxWidth: '440px', textAlign: 'center' }}>
          <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none' }}>
            <X size={20} color="var(--slate-500)" />
          </button>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary-100)', color: 'var(--primary-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <AlertCircle size={24} />
          </div>
          <h3 style={{ marginBottom: '0.5rem' }}>Login Required</h3>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            You need to be signed in as a job seeker to submit applications.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <button onClick={() => navigate('/login')} className="btn btn-primary btn-sm">
              Sign In
            </button>
            <button onClick={() => navigate('/register')} className="btn btn-secondary btn-sm">
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user.role !== 'applicant') {
    return (
      <div className="modal-overlay">
        <div className="modal-content" style={{ maxWidth: '440px', textAlign: 'center' }}>
          <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none' }}>
            <X size={20} color="var(--slate-500)" />
          </button>
          <h3 style={{ marginBottom: '0.5rem' }}>Recruiter Account</h3>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Recruiters cannot apply for jobs. Please log in with an Applicant account to submit applications.
          </p>
          <button onClick={onClose} className="btn btn-secondary btn-sm">
            Close
          </button>
        </div>
      </div>
    );
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        setError('Only PDF resumes (.pdf) are supported.');
        setSelectedFile(null);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('Resume file must be under 10MB.');
        setSelectedFile(null);
        return;
      }
      setError('');
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (useProfileResume && (!profile || !profile.resume_path)) {
      setError('Please upload a PDF resume to proceed.');
      return;
    }
    if (!useProfileResume && !selectedFile) {
      setError('Please choose a PDF resume file to upload.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('job_id', job.id);
      if (coverLetter.trim()) {
        formData.append('cover_letter', coverLetter.trim());
      }
      if (!useProfileResume && selectedFile) {
        formData.append('resume', selectedFile);
      }

      await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSuccess(true);
      if (onSuccess) {
        onSuccess(job.id);
      }
    } catch (err) {
      const detail = err.response?.data?.detail || 'Failed to submit application. Please try again.';
      setError(detail);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <X size={20} color="var(--slate-500)" />
        </button>

        {success ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--success-50)', color: 'var(--success-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <CheckCircle2 size={32} />
            </div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Application Submitted!</h3>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              Your application for <strong>{job.job_title}</strong> at <strong>{job.company_name}</strong> has been successfully sent to the recruiter.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button onClick={() => navigate('/applicant/applications')} className="btn btn-primary btn-sm">
                View My Applications
              </button>
              <button onClick={onClose} className="btn btn-secondary btn-sm">
                Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary-600)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Job Application
              </span>
              <h2 style={{ fontSize: '1.25rem', color: 'var(--slate-900)', marginTop: '0.2rem' }}>
                {job.job_title}
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--slate-500)' }}>
                {job.company_name} • {job.location}
              </p>
            </div>

            {error && (
              <div style={{ background: 'var(--danger-50)', border: '1px solid #fecaca', color: '#991b1b', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div style={{ background: 'var(--slate-50)', border: '1px solid var(--slate-200)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', marginBottom: '1.25rem', fontSize: '0.86rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <span style={{ color: 'var(--slate-500)' }}>Applying as:</span>
                  <span style={{ fontWeight: 600, color: 'var(--slate-800)' }}>{user.full_name} ({user.email})</span>
                </div>
                {profile && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--slate-500)' }}>Education:</span>
                    <span style={{ fontWeight: 500, color: 'var(--slate-700)' }}>{profile.degree || profile.education || 'Not specified'}</span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Resume (PDF)</label>
                {profile && profile.resume_path ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '0.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.88rem' }}>
                      <input
                        type="radio"
                        name="resume_opt"
                        checked={useProfileResume}
                        onChange={() => setUseProfileResume(true)}
                      />
                      <span>Use my saved profile resume ({profile.resume_path.split('/').pop()})</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.88rem' }}>
                      <input
                        type="radio"
                        name="resume_opt"
                        checked={!useProfileResume}
                        onChange={() => setUseProfileResume(false)}
                      />
                      <span>Upload a new resume for this application</span>
                    </label>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.82rem', color: 'var(--warning-600)', marginBottom: '0.5rem' }}>
                    You have not added a resume to your profile yet. Please upload a PDF file below.
                  </p>
                )}

                {(!useProfileResume || !profile?.resume_path) && (
                  <div style={{ border: '1.5px dashed var(--slate-300)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center', background: '#fafbfc' }}>
                    <input
                      type="file"
                      accept=".pdf"
                      id="resume-file"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />
                    <label htmlFor="resume-file" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                      <Upload size={22} color="var(--primary-600)" />
                      <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--primary-600)' }}>
                        {selectedFile ? selectedFile.name : 'Choose a PDF resume (Max 10MB)'}
                      </span>
                    </label>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Cover Letter / Note to Recruiter (Optional)</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  placeholder="Introduce yourself and explain why you're a great fit for this position..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Submit Application</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
