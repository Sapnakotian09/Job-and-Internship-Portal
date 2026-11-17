import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { JOB_TYPES, EXPERIENCE_LEVELS } from '../../config/constants';
import { PlusCircle, AlertCircle, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';

export const PostJob = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    job_title: '',
    company_name: '',
    description: '',
    required_skills: '',
    location: '',
    job_type: 'Full-time',
    experience_level: 'Entry Level',
    salary_or_stipend: '',
    application_deadline: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.job_title.trim() || !formData.company_name.trim() || !formData.description.trim() || !formData.required_skills.trim() || !formData.location.trim()) {
      setError('Please fill in all mandatory fields (Title, Company, Description, Skills, Location).');
      return;
    }

    if (formData.description.trim().length < 10) {
      setError('Please provide a descriptive job outline (at least 10 characters).');
      return;
    }

    setLoading(true);
    try {
      await api.post('/jobs', formData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/recruiter/manage-jobs');
      }, 1500);
    } catch (err) {
      const detail = err.response?.data?.detail || 'Failed to publish job opportunity.';
      setError(detail);
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto' }}>
      <button
        onClick={() => navigate('/recruiter/manage-jobs')}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--slate-500)', fontSize: '0.88rem', fontWeight: 600, background: 'none', marginBottom: '1.5rem' }}
      >
        <ArrowLeft size={16} />
        <span>Back to Manage Jobs</span>
      </button>

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', color: 'var(--slate-900)' }}>
          Post a New Opportunity
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
          Publish full-time technical jobs or student internships to our talent pool.
        </p>
      </div>

      {error && (
        <div style={{ background: 'var(--danger-50)', border: '1px solid #fecaca', color: '#991b1b', padding: '0.85rem 1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div style={{ background: 'var(--success-50)', border: '1px solid #a7f3d0', color: '#065f46', padding: '0.85rem 1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
          <CheckCircle2 size={18} />
          <span>Opportunity published successfully! Redirecting to Manage Jobs...</span>
        </div>
      )}

      <div className="form-card">
        <form onSubmit={handleSubmit}>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Job Title *</label>
              <input
                type="text"
                name="job_title"
                className="form-input"
                placeholder="e.g. Junior React Developer or Python AI Intern"
                value={formData.job_title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Company Name *</label>
              <input
                type="text"
                name="company_name"
                className="form-input"
                placeholder="e.g. TechNova Solutions"
                value={formData.company_name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Location *</label>
              <input
                type="text"
                name="location"
                className="form-input"
                placeholder="e.g. Bangalore, Karnataka (or Remote)"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Opportunity Type *</label>
              <select
                name="job_type"
                className="form-select"
                value={formData.job_type}
                onChange={handleChange}
              >
                {JOB_TYPES.filter(t => t !== 'All').map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Experience Level *</label>
              <select
                name="experience_level"
                className="form-select"
                value={formData.experience_level}
                onChange={handleChange}
              >
                {EXPERIENCE_LEVELS.filter(e => e !== 'All').map(e => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Salary or Monthly Stipend</label>
              <input
                type="text"
                name="salary_or_stipend"
                className="form-input"
                placeholder="e.g. ₹25,000 / month or ₹8,00,000 / year"
                value={formData.salary_or_stipend}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Application Deadline</label>
              <input
                type="date"
                name="application_deadline"
                className="form-input"
                value={formData.application_deadline}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Required Skills (Comma separated) *</label>
              <input
                type="text"
                name="required_skills"
                className="form-input"
                placeholder="e.g. React.js, Python, FastAPI, SQLite, Git"
                value={formData.required_skills}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Detailed Job / Internship Description *</label>
            <textarea
              name="description"
              className="form-textarea"
              rows={6}
              placeholder="Outline role responsibilities, team structure, qualifications, and learning outcomes..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              onClick={() => navigate('/recruiter/manage-jobs')}
              className="btn btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Publishing Listing...</span>
                </>
              ) : (
                <>
                  <PlusCircle size={16} />
                  <span>Publish Opportunity</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
