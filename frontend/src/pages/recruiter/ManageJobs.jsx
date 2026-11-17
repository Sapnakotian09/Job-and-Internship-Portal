import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { JOB_TYPES, EXPERIENCE_LEVELS } from '../../config/constants';
import {
  Briefcase,
  Users,
  Edit2,
  Trash2,
  PlusCircle,
  ToggleLeft,
  ToggleRight,
  X,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2
} from 'lucide-react';

export const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingJob, setEditingJob] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [notification, setNotification] = useState({ type: '', text: '' });

  const fetchJobs = async () => {
    try {
      const res = await api.get('/recruiter/jobs');
      setJobs(res.data);
    } catch (err) {
      console.error("Failed to load recruiter jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleEditClick = (job) => {
    setEditingJob(job);
    setEditForm({
      job_title: job.job_title,
      company_name: job.company_name,
      description: job.description,
      required_skills: job.required_skills,
      location: job.location,
      job_type: job.job_type,
      experience_level: job.experience_level,
      salary_or_stipend: job.salary_or_stipend || '',
      application_deadline: job.application_deadline || '',
      is_active: job.is_active
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      const res = await api.put(`/jobs/${editingJob.id}`, editForm);
      setJobs(prev => prev.map(j => j.id === editingJob.id ? res.data : j));
      setEditingJob(null);
      setNotification({ type: 'success', text: 'Job posting details updated successfully!' });
      setTimeout(() => setNotification({ type: '', text: '' }), 3000);
    } catch (err) {
      setNotification({ type: 'error', text: 'Failed to update job posting.' });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleToggleActive = async (job) => {
    try {
      const updated = !job.is_active;
      const res = await api.put(`/jobs/${job.id}`, { is_active: updated });
      setJobs(prev => prev.map(j => j.id === job.id ? res.data : j));
      setNotification({
        type: 'success',
        text: `Job posting marked as ${updated ? 'Active' : 'Closed / Inactive'}.`
      });
      setTimeout(() => setNotification({ type: '', text: '' }), 3000);
    } catch (err) {
      setNotification({ type: 'error', text: 'Failed to toggle status.' });
    }
  };

  const handleDeleteJob = async (jobId) => {
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs(prev => prev.filter(j => j.id !== jobId));
      setDeleteConfirmId(null);
      setNotification({ type: 'success', text: 'Job posting deleted permanently.' });
      setTimeout(() => setNotification({ type: '', text: '' }), 3000);
    } catch (err) {
      setNotification({ type: 'error', text: 'Failed to delete job posting.' });
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--slate-500)' }}>
        Loading posted jobs...
      </div>
    );
  }

  return (
    <div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--slate-900)' }}>
            Manage Job Postings
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
            Review, edit, activate/close, or delete opportunities you have published.
          </p>
        </div>

        <Link to="/recruiter/post-job" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>Post New Opportunity</span>
        </Link>
      </div>

      {notification.text && (
        <div
          style={{
            background: notification.type === 'success' ? 'var(--success-50)' : 'var(--danger-50)',
            border: `1px solid ${notification.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            color: notification.type === 'success' ? '#065f46' : '#991b1b',
            padding: '0.85rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.9rem'
          }}
        >
          {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{notification.text}</span>
        </div>
      )}

      {jobs.length === 0 ? (
        <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '4rem 1.5rem', textAlign: 'center' }}>
          <Briefcase size={44} color="var(--slate-300)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--slate-800)', marginBottom: '0.5rem' }}>
            You haven't posted any jobs yet
          </h3>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Reach top engineering and tech talent by posting your first role.
          </p>
          <Link to="/recruiter/post-job" className="btn btn-primary">
            Post an Opportunity
          </Link>
        </div>
      ) : (
        <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', overflow: 'hidden', boxShadow: 'var(--shadow-card)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Position & Details</th>
                  <th>Location & Type</th>
                  <th>Status</th>
                  <th>Applicants</th>
                  <th>Posted Date</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map(job => (
                  <tr key={job.id}>
                    <td>
                      <Link to={`/jobs/${job.id}`} style={{ fontWeight: 700, color: 'var(--slate-900)' }}>
                        {job.job_title}
                      </Link>
                      <p style={{ fontSize: '0.82rem', color: 'var(--slate-500)', marginTop: '0.1rem' }}>
                        {job.company_name} • {job.experience_level}
                      </p>
                    </td>

                    <td>
                      <div style={{ fontSize: '0.88rem', color: 'var(--slate-700)' }}>{job.location}</div>
                      <span className="badge-pill-type" style={{ fontSize: '0.72rem', marginTop: '0.2rem', display: 'inline-block' }}>
                        {job.job_type}
                      </span>
                    </td>

                    <td>
                      <button
                        onClick={() => handleToggleActive(job)}
                        style={{ background: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}
                        title="Click to toggle Active / Closed"
                      >
                        {job.is_active ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'var(--success-50)', color: 'var(--success-700)', padding: '0.25rem 0.65rem', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', fontWeight: 600, border: '1px solid #a7f3d0' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#059669' }}></span>
                            Active
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'var(--slate-100)', color: 'var(--slate-600)', padding: '0.25rem 0.65rem', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', fontWeight: 600, border: '1px solid var(--slate-300)' }}>
                            Closed
                          </span>
                        )}
                      </button>
                    </td>

                    <td>
                      <Link
                        to={`/recruiter/applications?job_id=${job.id}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, color: 'var(--primary-600)', fontSize: '0.88rem' }}
                      >
                        <Users size={15} />
                        <span>{job.applicants_count} applicants</span>
                      </Link>
                    </td>

                    <td style={{ color: 'var(--slate-500)', fontSize: '0.85rem' }}>
                      {new Date(job.created_at).toLocaleDateString()}
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                        <button
                          onClick={() => handleEditClick(job)}
                          className="btn btn-secondary btn-sm"
                          title="Edit Details"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(job.id)}
                          className="btn btn-secondary btn-sm"
                          style={{ color: 'var(--danger-600)' }}
                          title="Delete Job"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Job Modal */}
      {editingJob && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <button
              onClick={() => setEditingJob(null)}
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none' }}
            >
              <X size={20} color="var(--slate-500)" />
            </button>

            <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>Edit Opportunity</h2>

            <form onSubmit={handleEditSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Job Title</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editForm.job_title}
                    onChange={(e) => setEditForm(prev => ({ ...prev, job_title: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editForm.company_name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, company_name: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editForm.location}
                    onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Opportunity Type</label>
                  <select
                    className="form-select"
                    value={editForm.job_type}
                    onChange={(e) => setEditForm(prev => ({ ...prev, job_type: e.target.value }))}
                  >
                    {JOB_TYPES.filter(t => t !== 'All').map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Experience Level</label>
                  <select
                    className="form-select"
                    value={editForm.experience_level}
                    onChange={(e) => setEditForm(prev => ({ ...prev, experience_level: e.target.value }))}
                  >
                    {EXPERIENCE_LEVELS.filter(e => e !== 'All').map(e => (
                      <option key={e} value={e}>{e}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Compensation / Stipend</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editForm.salary_or_stipend}
                    onChange={(e) => setEditForm(prev => ({ ...prev, salary_or_stipend: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Required Skills</label>
                <input
                  type="text"
                  className="form-input"
                  value={editForm.required_skills}
                  onChange={(e) => setEditForm(prev => ({ ...prev, required_skills: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  value={editForm.description}
                  onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={() => setEditingJob(null)}
                  className="btn btn-secondary btn-sm"
                  disabled={saveLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={saveLoading}
                >
                  {saveLoading ? 'Saving...' : 'Update Posting'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '440px', textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--danger-50)', color: 'var(--danger-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <Trash2 size={24} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Confirm Delete Posting</h3>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Are you sure you want to permanently delete this opportunity? All associated applications will also be removed.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button onClick={() => setDeleteConfirmId(null)} className="btn btn-secondary btn-sm">
                Cancel
              </button>
              <button onClick={() => handleDeleteJob(deleteConfirmId)} className="btn btn-danger btn-sm">
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
