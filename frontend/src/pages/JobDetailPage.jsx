import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { ApplyModal } from '../components/ApplyModal';
import {
  Building2,
  MapPin,
  Briefcase,
  Banknote,
  Calendar,
  Clock,
  ArrowLeft,
  CheckCircle,
  Share2
} from 'lucide-react';

export const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data);
      } catch (err) {
        setError('Job posting not found or has been removed.');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleApplySuccess = () => {
    setJob(prev => ({ ...prev, has_applied: true }));
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center', color: 'var(--slate-500)' }}>
        Loading job details...
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1rem' }}>Position Not Found</h2>
        <p style={{ color: 'var(--slate-500)', marginBottom: '1.5rem' }}>{error}</p>
        <Link to="/jobs" className="btn btn-primary btn-sm">
          Browse All Jobs
        </Link>
      </div>
    );
  }

  const isInternship = job.job_type && job.job_type.toLowerCase().includes('intern');
  const skillsList = job.required_skills ? job.required_skills.split(',').map(s => s.trim()) : [];

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', maxWidth: '960px' }}>

      <Link to="/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--slate-500)', fontSize: '0.88rem', fontWeight: 600, marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} />
        <span>Back to Opportunities</span>
      </Link>

      <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '2rem', marginBottom: '2rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-md)', background: 'var(--primary-50)', color: 'var(--primary-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--primary-100)' }}>
              <Building2 size={30} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.65rem', color: 'var(--slate-900)' }}>{job.job_title}</h1>
              <p style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--primary-700)', marginTop: '0.2rem' }}>
                {job.company_name}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {job.has_applied ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--primary-50)', color: 'var(--primary-700)', border: '1px solid var(--primary-200)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: '0.9rem' }}>
                <CheckCircle size={16} />
                <span>Application Submitted</span>
              </span>
            ) : (
              <button onClick={() => setShowApplyModal(true)} className="btn btn-primary btn-lg">
                Apply Now
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginTop: '1.75rem', paddingTop: '1.5rem', borderTop: '1px solid var(--slate-100)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <MapPin size={18} color="var(--primary-600)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', fontWeight: 600 }}>Location</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--slate-800)' }}>{job.location}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Briefcase size={18} color="var(--primary-600)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', fontWeight: 600 }}>Role Type</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--slate-800)' }}>{job.job_type}</div>
            </div>
          </div>

          {job.salary_or_stipend && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Banknote size={18} color="#059669" />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', fontWeight: 600 }}>Compensation</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#047857' }}>{job.salary_or_stipend}</div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Calendar size={18} color="var(--primary-600)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', fontWeight: 600 }}>Deadline</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--slate-800)' }}>
                {job.application_deadline || 'Open until filled'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div>
          <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '2rem', marginBottom: '1.5rem', boxShadow: 'var(--shadow-card)' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Opportunity Description</h2>
            <div style={{ color: 'var(--slate-700)', fontSize: '0.95rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {job.description}
            </div>
          </div>

          <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '2rem', boxShadow: 'var(--shadow-card)' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Required Skills & Tech Stack</h2>
            <div className="skills-tags" style={{ gap: '0.5rem' }}>
              {skillsList.map((skill, idx) => (
                <span
                  key={idx}
                  className="skill-tag"
                  style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem', background: 'var(--primary-50)', color: 'var(--primary-800)', border: '1px solid var(--primary-200)', borderRadius: 'var(--radius-md)' }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '1.5rem', boxShadow: 'var(--shadow-card)' }}>
            <h3 style={{ fontSize: '1.05rem', marginBottom: '1rem', borderBottom: '1px solid var(--slate-100)', paddingBottom: '0.5rem' }}>
              About the Company
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
              <Building2 size={20} color="var(--primary-600)" />
              <strong style={{ fontSize: '0.95rem' }}>{job.company_name}</strong>
            </div>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '1.25rem' }}>
              Hiring on JobConnect.
            </p>

            <div style={{ borderTop: '1px solid var(--slate-100)', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--slate-500)' }}>Experience:</span>
                <span style={{ fontWeight: 600 }}>{job.experience_level}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--slate-500)' }}>Applicants:</span>
                <span style={{ fontWeight: 600 }}>{job.applicants_count} applied</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--slate-500)' }}>Posted:</span>
                <span style={{ fontWeight: 600 }}>{new Date(job.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              {job.has_applied ? (
                <div style={{ textAlign: 'center', padding: '0.6rem', background: 'var(--primary-50)', color: 'var(--primary-700)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600 }}>
                  You have applied
                </div>
              ) : (
                <button
                  onClick={() => setShowApplyModal(true)}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  Apply for this role
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {showApplyModal && (
        <ApplyModal
          job={job}
          onClose={() => setShowApplyModal(false)}
          onSuccess={handleApplySuccess}
        />
      )}
    </div>
  );
};
