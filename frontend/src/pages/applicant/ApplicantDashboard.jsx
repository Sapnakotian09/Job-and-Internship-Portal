import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';
import { StatusBadge } from '../../components/StatusBadge';
import { JobCard } from '../../components/JobCard';
import { ApplyModal } from '../../components/ApplyModal';
import {
  FileText,
  Clock,
  Award,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  ChevronRight,
  TrendingUp,
  UserCheck
} from 'lucide-react';

export const ApplicantDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeApplyJob, setActiveApplyJob] = useState(null);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/applicant/dashboard');
      setDashboardData(res.data);
    } catch (err) {
      console.error("Failed to load applicant dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleApplySuccess = () => {
    fetchDashboard();
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--slate-500)' }}>
        Loading your dashboard...
      </div>
    );
  }

  const stats = dashboardData?.stats || {
    total_applications: 0,
    pending_applications: 0,
    shortlisted_applications: 0,
    selected_applications: 0
  };

  const profileComp = dashboardData?.profile_completion || {
    is_complete: false,
    completion_percentage: 0
  };

  const recentApps = dashboardData?.recent_applications || [];
  const recentJobs = dashboardData?.recent_jobs || [];

  return (
    <div>

      <div style={{ background: '#ffffff', border: '1px solid var(--slate-200)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
        <div>
          <h1 style={{ fontSize: '1.55rem', color: 'var(--slate-900)' }}>
            Welcome, {user?.full_name}
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            View your application status and browse new job openings.
          </p>
        </div>

        <div style={{ background: 'var(--slate-50)', border: '1px solid var(--slate-200)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', minWidth: '240px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--slate-700)' }}>
              Profile Completion
            </span>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: profileComp.completion_percentage >= 70 ? '#059669' : 'var(--primary-600)' }}>
              {profileComp.completion_percentage}%
            </span>
          </div>
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{
                width: `${profileComp.completion_percentage}%`,
                background: profileComp.completion_percentage >= 70 ? 'linear-gradient(90deg, #10b981, #059669)' : undefined
              }}
            />
          </div>
          <div style={{ marginTop: '0.5rem', textAlign: 'right' }}>
            <Link to="/applicant/profile" style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary-600)' }}>
              {profileComp.completion_percentage < 100 ? 'Complete Profile →' : 'View Profile →'}
            </Link>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-val">{stats.total_applications}</div>
            <div className="stat-label">Total Applications</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary-600)' }}>
            <FileText size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val">{stats.pending_applications}</div>
            <div className="stat-label">Pending Review</div>
          </div>
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
            <Clock size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val">{stats.shortlisted_applications}</div>
            <div className="stat-label">Shortlisted Candidates</div>
          </div>
          <div className="stat-icon" style={{ background: '#f3e8ff', color: '#7e22ce' }}>
            <Award size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val">{stats.selected_applications}</div>
            <div className="stat-label">Selected Offers</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--success-50)', color: 'var(--success-600)' }}>
            <CheckCircle2 size={22} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem' }}>

        <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '1.5rem', boxShadow: 'var(--shadow-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.15rem', color: 'var(--slate-900)' }}>
              Recent Applications
            </h2>
            <Link to="/applicant/applications" style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--primary-600)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <span>View All</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          {recentApps.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--slate-500)', fontSize: '0.9rem' }}>
              <FileText size={32} color="var(--slate-300)" style={{ margin: '0 auto 0.75rem' }} />
              <p>You haven't submitted any job applications yet.</p>
              <Link to="/jobs" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
                Browse Opportunities
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentApps.map(app => (
                <div
                  key={app.id}
                  style={{
                    padding: '1rem',
                    border: '1px solid var(--slate-200)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'var(--slate-50)'
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--slate-900)' }}>
                      {app.job?.job_title || 'Software Role'}
                    </h4>
                    <p style={{ fontSize: '0.82rem', color: 'var(--slate-500)', marginTop: '0.15rem' }}>
                      {app.job?.company_name} • Applied on {new Date(app.applied_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <StatusBadge status={app.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Job Opportunities */}
        <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '1.5rem', boxShadow: 'var(--shadow-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.15rem', color: 'var(--slate-900)' }}>
              Latest Openings
            </h2>
            <Link to="/jobs" style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--primary-600)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <span>Browse All</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {recentJobs.slice(0, 3).map(job => (
              <div
                key={job.id}
                style={{
                  padding: '1rem',
                  border: '1px solid var(--slate-200)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--slate-900)' }}>
                    {job.job_title}
                  </h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--slate-500)', marginTop: '0.15rem' }}>
                    {job.company_name} • {job.location} ({job.job_type})
                  </p>
                </div>
                <div>
                  {job.has_applied ? (
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary-600)' }}>Applied</span>
                  ) : (
                    <button
                      onClick={() => setActiveApplyJob(job)}
                      className="btn btn-outline btn-sm"
                    >
                      Apply
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {activeApplyJob && (
        <ApplyModal
          job={activeApplyJob}
          onClose={() => setActiveApplyJob(null)}
          onSuccess={handleApplySuccess}
        />
      )}
    </div>
  );
};
