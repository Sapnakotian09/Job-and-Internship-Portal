import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Calendar, Banknote, CheckCircle, ArrowRight, Building } from 'lucide-react';

export const JobCard = ({ job, onApplyClick }) => {
  const isInternship = job.job_type && job.job_type.toLowerCase().includes('intern');
  const skillsList = job.required_skills ? job.required_skills.split(',').map(s => s.trim()) : [];

  const formattedDate = new Date(job.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="job-card">
      <div>
        <div className="job-card-header">
          <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
            <div className="company-logo-placeholder">
              <Building size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--slate-900)' }}>
                {job.job_title}
              </h3>
              <p style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--primary-700)', marginTop: '0.1rem' }}>
                {job.company_name}
              </p>
            </div>
          </div>

          <span
            className="badge-pill-type"
            style={{
              backgroundColor: isInternship ? '#f0fdf4' : 'var(--primary-50)',
              color: isInternship ? '#15803d' : 'var(--primary-700)',
              borderColor: isInternship ? '#bbf7d0' : 'var(--primary-200)',
              fontWeight: 600
            }}
          >
            {job.job_type}
          </span>
        </div>

        <div className="job-meta-row">
          <div className="job-meta-item">
            <MapPin size={14} color="var(--slate-400)" />
            <span>{job.location}</span>
          </div>
          {job.salary_or_stipend && (
            <div className="job-meta-item">
              <Banknote size={14} color="#059669" />
              <span style={{ color: '#047857', fontWeight: 600 }}>{job.salary_or_stipend}</span>
            </div>
          )}
          <div className="job-meta-item">
            <Briefcase size={14} color="var(--slate-400)" />
            <span>{job.experience_level}</span>
          </div>
          <div className="job-meta-item">
            <Calendar size={14} color="var(--slate-400)" />
            <span>Posted {formattedDate}</span>
          </div>
        </div>

        <p style={{ color: 'var(--slate-600)', fontSize: '0.86rem', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: '0.75rem 0' }}>
          {job.description}
        </p>

        <div className="skills-tags">
          {skillsList.slice(0, 4).map((skill, idx) => (
            <span key={idx} className="skill-tag">
              {skill}
            </span>
          ))}
          {skillsList.length > 4 && (
            <span className="skill-tag" style={{ background: 'transparent', color: 'var(--slate-400)' }}>
              +{skillsList.length - 4} more
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--slate-100)' }}>
        <Link to={`/jobs/${job.id}`} style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-600)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <span>View Details</span>
          <ArrowRight size={14} />
        </Link>

        {job.has_applied ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'var(--primary-50)', color: 'var(--primary-700)', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.82rem', fontWeight: 600, border: '1px solid var(--primary-200)' }}>
            <CheckCircle size={14} />
            <span>Applied</span>
          </span>
        ) : (
          <button
            onClick={() => onApplyClick(job)}
            className="btn btn-primary btn-sm"
          >
            Apply Now
          </button>
        )}
      </div>
    </div>
  );
};
