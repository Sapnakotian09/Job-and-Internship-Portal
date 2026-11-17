import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { StatusBadge } from '../../components/StatusBadge';
import {
  FileText,
  Building2,
  Calendar,
  ExternalLink,
  Download,
  AlertCircle,
  Eye,
  X
} from 'lucide-react';

export const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications/my');
      setApplications(res.data);
    } catch (err) {
      console.error("Failed to load applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--slate-500)' }}>
        Loading your applications...
      </div>
    );
  }

  return (
    <div>

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', color: 'var(--slate-900)' }}>
          My Job & Internship Applications
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
          Monitor the live recruitment status of all positions you have applied for.
        </p>
      </div>

      {applications.length === 0 ? (
        <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '4rem 1.5rem', textAlign: 'center' }}>
          <FileText size={48} color="var(--slate-300)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', color: 'var(--slate-800)', marginBottom: '0.5rem' }}>
            No applications submitted yet
          </h3>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.92rem', marginBottom: '1.5rem', maxWidth: '420px', margin: '0 auto 1.5rem' }}>
            Explore verified technical roles and student internships tailored to your profile.
          </p>
          <Link to="/jobs" className="btn btn-primary">
            Explore Opportunities
          </Link>
        </div>
      ) : (
        <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', overflow: 'hidden', boxShadow: 'var(--shadow-card)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Job Title & Company</th>
                  <th>Job Type</th>
                  <th>Applied On</th>
                  <th>Current Status</th>
                  <th>Resume</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => {
                  const resumeName = app.resume_path ? app.resume_path.split('/').pop() : null;
                  const resumeUrl = resumeName ? `http://127.0.0.1:8000/api/uploads/resumes/${resumeName}` : null;

                  return (
                    <tr key={app.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', background: 'var(--slate-100)', color: 'var(--primary-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Building2 size={18} />
                          </div>
                          <div>
                            <Link to={`/jobs/${app.job?.id}`} style={{ fontWeight: 700, color: 'var(--slate-900)' }}>
                              {app.job?.job_title}
                            </Link>
                            <p style={{ fontSize: '0.82rem', color: 'var(--slate-500)', marginTop: '0.1rem' }}>
                              {app.job?.company_name} • {app.job?.location}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="badge-pill-type">
                          {app.job?.job_type || 'Full-time'}
                        </span>
                      </td>

                      <td style={{ color: 'var(--slate-600)', fontSize: '0.85rem' }}>
                        {new Date(app.applied_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>

                      <td>
                        <StatusBadge status={app.status} />
                      </td>

                      <td>
                        {resumeUrl ? (
                          <a
                            href={resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem', color: 'var(--primary-600)', fontWeight: 600 }}
                          >
                            <Download size={14} />
                            <span>PDF</span>
                          </a>
                        ) : (
                          <span style={{ fontSize: '0.82rem', color: 'var(--slate-400)' }}>None</span>
                        )}
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => setSelectedApp(app)}
                            className="btn btn-secondary btn-sm"
                            title="View Cover Letter & Details"
                          >
                            <Eye size={14} />
                            <span>Details</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedApp && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '560px' }}>
            <button
              onClick={() => setSelectedApp(null)}
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none' }}
            >
              <X size={20} color="var(--slate-500)" />
            </button>

            <div style={{ marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary-600)', textTransform: 'uppercase' }}>
                Application Breakdown
              </span>
              <h2 style={{ fontSize: '1.3rem', marginTop: '0.2rem' }}>
                {selectedApp.job?.job_title}
              </h2>
              <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
                {selectedApp.job?.company_name}
              </p>
            </div>

            <div style={{ background: 'var(--slate-50)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--slate-200)', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--slate-500)' }}>Current Status:</span>
                <StatusBadge status={selectedApp.status} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--slate-500)' }}>Submitted Date:</span>
                <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{new Date(selectedApp.applied_at).toLocaleString()}</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Cover Letter Submitted</label>
              <div style={{ background: '#ffffff', border: '1px solid var(--slate-200)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', color: 'var(--slate-700)', lineHeight: 1.6, maxHeight: '200px', overflowY: 'auto' }}>
                {selectedApp.cover_letter ? selectedApp.cover_letter : <em>No cover letter was included.</em>}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <Link to={`/jobs/${selectedApp.job?.id}`} className="btn btn-secondary btn-sm">
                View Job Posting
              </Link>
              <button onClick={() => setSelectedApp(null)} className="btn btn-primary btn-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
