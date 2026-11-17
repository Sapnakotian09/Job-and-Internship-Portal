import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';
import { StatusBadge } from '../../components/StatusBadge';
import {
  Briefcase,
  Users,
  Clock,
  Award,
  CheckCircle2,
  PlusCircle,
  FileText,
  ChevronRight,
  TrendingUp,
  Building2
} from 'lucide-react';

export const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/recruiter/dashboard');
      setData(res.data);
    } catch (err) {
      console.error("Failed to load recruiter dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--slate-500)' }}>
        Loading recruitment dashboard...
      </div>
    );
  }

  const stats = data?.stats || {
    total_jobs_posted: 0,
    active_jobs: 0,
    total_applicants: 0,
    pending_applications: 0,
    shortlisted_applicants: 0
  };

  const recentApps = data?.recent_applications || [];

  return (
    <div>

      <div style={{ background: '#ffffff', border: '1px solid var(--slate-200)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
        <div>
          <h1 style={{ fontSize: '1.55rem', color: 'var(--slate-900)' }}>
            Welcome, {user?.full_name}
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Manage your job postings and review candidate applications.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/recruiter/post-job" className="btn btn-primary">
            <PlusCircle size={17} />
            <span>Post a Job</span>
          </Link>
          <Link to="/recruiter/manage-jobs" className="btn btn-secondary">
            <Briefcase size={17} />
            <span>Manage Jobs</span>
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-val">{stats.total_jobs_posted}</div>
            <div className="stat-label">Total Jobs Posted</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary-600)' }}>
            <Briefcase size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val">{stats.active_jobs}</div>
            <div className="stat-label">Active Postings</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--success-50)', color: 'var(--success-600)' }}>
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val">{stats.total_applicants}</div>
            <div className="stat-label">Total Candidate Applications</div>
          </div>
          <div className="stat-icon" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
            <Users size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val">{stats.pending_applications}</div>
            <div className="stat-label">Pending Reviews</div>
          </div>
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
            <Clock size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val">{stats.shortlisted_applicants}</div>
            <div className="stat-label">Shortlisted Candidates</div>
          </div>
          <div className="stat-icon" style={{ background: '#f3e8ff', color: '#7e22ce' }}>
            <Award size={22} />
          </div>
        </div>
      </div>

      <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '1.75rem', boxShadow: 'var(--shadow-card)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', color: 'var(--slate-900)' }}>
              Recent Candidate Applications
            </h2>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.85rem' }}>
              Latest applicants across all your active positions
            </p>
          </div>
          <Link to="/recruiter/applications" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--primary-600)' }}>
            <span>View All Applications</span>
            <ChevronRight size={16} />
          </Link>
        </div>

        {recentApps.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--slate-500)' }}>
            <Users size={40} color="var(--slate-300)" style={{ margin: '0 auto 0.75rem' }} />
            <p>No candidate applications received yet.</p>
            <Link to="/recruiter/post-job" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
              Create Job Posting
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Position</th>
                  <th>Applied On</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentApps.map(app => (
                  <tr key={app.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--slate-900)' }}>
                        {app.applicant?.full_name}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                        {app.applicant?.email}
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--slate-800)' }}>
                        {app.job?.job_title}
                      </div>
                      <span className="badge-pill-type" style={{ fontSize: '0.72rem' }}>
                        {app.job?.job_type}
                      </span>
                    </td>

                    <td style={{ color: 'var(--slate-500)', fontSize: '0.85rem' }}>
                      {new Date(app.applied_at).toLocaleDateString()}
                    </td>

                    <td>
                      <StatusBadge status={app.status} />
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <Link to="/recruiter/applications" className="btn btn-secondary btn-sm">
                        Review Candidate
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
