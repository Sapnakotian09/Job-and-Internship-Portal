import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { APPLICATION_STATUSES } from '../../config/constants';
import { StatusBadge } from '../../components/StatusBadge';
import {
  Users,
  Briefcase,
  FileText,
  Download,
  Eye,
  CheckCircle2,
  AlertCircle,
  Filter,
  X,
  GraduationCap,
  Mail,
  Phone,
  MapPin,
  Calendar
} from 'lucide-react';

export const ManageApplications = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryJobId = searchParams.get('job_id') || 'All';
  const queryStatus = searchParams.get('status') || 'All';

  const [applications, setApplications] = useState([]);
  const [recruiterJobs, setRecruiterJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJobId, setSelectedJobId] = useState(queryJobId);
  const [selectedStatus, setSelectedStatus] = useState(queryStatus);
  const [selectedAppDetail, setSelectedAppDetail] = useState(null);
  const [notification, setNotification] = useState({ type: '', text: '' });
  const [updatingId, setUpdatingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appsRes, jobsRes] = await Promise.all([
        api.get('/recruiter/applications', {
          params: {
            job_id: selectedJobId !== 'All' ? selectedJobId : undefined,
            status: selectedStatus !== 'All' ? selectedStatus : undefined
          }
        }),
        api.get('/recruiter/jobs')
      ]);
      setApplications(appsRes.data);
      setRecruiterJobs(jobsRes.data);
    } catch (err) {
      console.error("Failed to load recruiter applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedJobId, selectedStatus]);

  const handleStatusChange = async (appId, newStatus) => {
    setUpdatingId(appId);
    try {
      const res = await api.put(`/applications/${appId}/status`, { status: newStatus });
      setApplications(prev => prev.map(a => a.id === appId ? res.data : a));
      if (selectedAppDetail && selectedAppDetail.id === appId) {
        setSelectedAppDetail(res.data);
      }
      setNotification({
        type: 'success',
        text: `Application status updated to '${newStatus}'. The applicant will see this update immediately.`
      });
      setTimeout(() => setNotification({ type: '', text: '' }), 3500);
    } catch (err) {
      setNotification({ type: 'error', text: 'Failed to update application status.' });
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--slate-500)' }}>
        Loading candidate applications...
      </div>
    );
  }

  return (
    <div>

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', color: 'var(--slate-900)' }}>
          Candidate Applications
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
          Evaluate applicant profiles, review PDF resumes, and update hiring stage statuses.
        </p>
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

      <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '1.25rem', marginBottom: '1.75rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={18} color="var(--primary-600)" />
          <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--slate-700)' }}>Filter By:</span>
        </div>

        <div style={{ flex: 1, minWidth: '220px' }}>
          <select
            className="form-select"
            value={selectedJobId}
            onChange={(e) => {
              setSelectedJobId(e.target.value);
              setSearchParams({ job_id: e.target.value, status: selectedStatus });
            }}
          >
            <option value="All">All Job Postings ({recruiterJobs.length})</option>
            {recruiterJobs.map(j => (
              <option key={j.id} value={j.id}>{j.job_title} ({j.job_type})</option>
            ))}
          </select>
        </div>

        <div style={{ minWidth: '180px' }}>
          <select
            className="form-select"
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setSearchParams({ job_id: selectedJobId, status: e.target.value });
            }}
          >
            <option value="All">All Statuses</option>
            {APPLICATION_STATUSES.map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        {(selectedJobId !== 'All' || selectedStatus !== 'All') && (
          <button
            onClick={() => {
              setSelectedJobId('All');
              setSelectedStatus('All');
              setSearchParams({});
            }}
            className="btn btn-secondary btn-sm"
          >
            Reset Filters
          </button>
        )}
      </div>

      {applications.length === 0 ? (
        <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '4rem 1.5rem', textAlign: 'center' }}>
          <Users size={44} color="var(--slate-300)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--slate-800)', marginBottom: '0.5rem' }}>
            No applications found matching criteria
          </h3>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
            {selectedJobId !== 'All' || selectedStatus !== 'All'
              ? 'Try choosing "All" in the filters above.'
              : 'As candidates apply for your positions, their profiles will appear here.'}
          </p>
        </div>
      ) : (
        <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', overflow: 'hidden', boxShadow: 'var(--shadow-card)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Candidate Details</th>
                  <th>Position</th>
                  <th>Education & Skills</th>
                  <th>Resume</th>
                  <th>Application Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => {
                  const resumeName = app.resume_path ? app.resume_path.split('/').pop() : null;
                  const resumeUrl = resumeName ? `http://127.0.0.1:8000/api/uploads/resumes/${resumeName}` : null;
                  const profile = app.applicant?.profile;

                  return (
                    <tr key={app.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--slate-900)' }}>
                          {app.applicant?.full_name}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
                          {app.applicant?.email}
                        </div>
                        {profile?.phone && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)', marginTop: '0.1rem' }}>
                            {profile.phone}
                          </div>
                        )}
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--slate-800)' }}>
                          {app.job?.job_title}
                        </div>
                        <span className="badge-pill-type" style={{ fontSize: '0.72rem' }}>
                          {app.job?.job_type}
                        </span>
                      </td>

                      <td style={{ maxWidth: '240px' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--slate-800)' }}>
                          {profile?.degree || profile?.college || 'Student'}
                        </div>
                        {profile?.skills && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '0.2rem' }} title={profile.skills}>
                            {profile.skills}
                          </div>
                        )}
                      </td>

                      <td>
                        {resumeUrl ? (
                          <a
                            href={resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem' }}
                          >
                            <Download size={13} />
                            <span>View PDF</span>
                          </a>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--slate-400)' }}>No file</span>
                        )}
                      </td>

                      <td>

                        <select
                          className="form-select"
                          style={{ fontSize: '0.82rem', padding: '0.35rem 0.6rem', width: 'auto', fontWeight: 600 }}
                          value={app.status}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          disabled={updatingId === app.id}
                        >
                          {APPLICATION_STATUSES.map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => setSelectedAppDetail(app)}
                          className="btn btn-secondary btn-sm"
                        >
                          <Eye size={14} />
                          <span>Review</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedAppDetail && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '620px' }}>
            <button
              onClick={() => setSelectedAppDetail(null)}
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none' }}
            >
              <X size={20} color="var(--slate-500)" />
            </button>

            <div style={{ marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary-600)', textTransform: 'uppercase' }}>
                Applicant Assessment
              </span>
              <h2 style={{ fontSize: '1.35rem', color: 'var(--slate-900)', marginTop: '0.2rem' }}>
                {selectedAppDetail.applicant?.full_name}
              </h2>
              <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
                Applying for: <strong>{selectedAppDetail.job?.job_title}</strong> ({selectedAppDetail.job?.job_type})
              </p>
            </div>

            <div style={{ background: 'var(--slate-50)', border: '1px solid var(--slate-200)', borderRadius: 'var(--radius-md)', padding: '1rem', marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.86rem' }}>
              <div>
                <span style={{ color: 'var(--slate-400)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Email</span>
                <span style={{ fontWeight: 600 }}>{selectedAppDetail.applicant?.email}</span>
              </div>
              <div>
                <span style={{ color: 'var(--slate-400)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Phone</span>
                <span style={{ fontWeight: 600 }}>{selectedAppDetail.applicant?.profile?.phone || 'Not provided'}</span>
              </div>
              <div>
                <span style={{ color: 'var(--slate-400)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>College / Degree</span>
                <span style={{ fontWeight: 600 }}>{selectedAppDetail.applicant?.profile?.degree || selectedAppDetail.applicant?.profile?.college || 'Not specified'}</span>
              </div>
              <div>
                <span style={{ color: 'var(--slate-400)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Graduation Year</span>
                <span style={{ fontWeight: 600 }}>{selectedAppDetail.applicant?.profile?.graduation_year || 'N/A'}</span>
              </div>
            </div>

            {selectedAppDetail.applicant?.profile?.skills && (
              <div style={{ marginBottom: '1.25rem' }}>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--slate-700)', marginBottom: '0.4rem' }}>
                  Candidate Technical Skills
                </h4>
                <div className="skills-tags">
                  {selectedAppDetail.applicant.profile.skills.split(',').map((s, idx) => (
                    <span key={idx} className="skill-tag" style={{ background: 'var(--primary-50)', color: 'var(--primary-800)' }}>
                      {s.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedAppDetail.applicant?.profile?.experience && (
              <div style={{ marginBottom: '1.25rem' }}>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--slate-700)', marginBottom: '0.4rem' }}>
                  Experience & Background
                </h4>
                <div style={{ fontSize: '0.88rem', color: 'var(--slate-600)', background: '#fff', border: '1px solid var(--slate-200)', borderRadius: 'var(--radius-md)', padding: '0.75rem', lineHeight: 1.5 }}>
                  {selectedAppDetail.applicant.profile.experience}
                </div>
              </div>
            )}

            <div style={{ marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--slate-700)', marginBottom: '0.4rem' }}>
                Cover Letter Note
              </h4>
              <div style={{ fontSize: '0.88rem', color: 'var(--slate-600)', background: '#fff', border: '1px solid var(--slate-200)', borderRadius: 'var(--radius-md)', padding: '0.75rem', lineHeight: 1.5 }}>
                {selectedAppDetail.cover_letter || <em>No cover letter submitted.</em>}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--slate-200)', paddingTop: '1.25rem', marginTop: '1.25rem' }}>
              <div>
                <span style={{ fontSize: '0.82rem', color: 'var(--slate-500)', display: 'block', marginBottom: '0.3rem' }}>
                  Change Hiring Stage:
                </span>
                <select
                  className="form-select"
                  style={{ width: 'auto', fontWeight: 600, fontSize: '0.88rem' }}
                  value={selectedAppDetail.status}
                  onChange={(e) => handleStatusChange(selectedAppDetail.id, e.target.value)}
                >
                  {APPLICATION_STATUSES.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {selectedAppDetail.resume_path && (
                  <a
                    href={`http://127.0.0.1:8000/api/uploads/resumes/${selectedAppDetail.resume_path.split('/').pop()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <Download size={15} />
                    <span>Download Resume PDF</span>
                  </a>
                )}
                <button onClick={() => setSelectedAppDetail(null)} className="btn btn-secondary btn-sm">
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
