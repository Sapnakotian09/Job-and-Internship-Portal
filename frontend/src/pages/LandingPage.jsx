import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { JobCard } from '../components/JobCard';
import { ApplyModal } from '../components/ApplyModal';
import {
  Search,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  FileText,
  Users,
  ArrowRight
} from 'lucide-react';

export const LandingPage = () => {
  const [allJobs, setAllJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeApplyJob, setActiveApplyJob] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/jobs');
        setAllJobs(res.data);
      } catch (err) {
        console.error('Failed to load jobs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/jobs');
    }
  };

  const handleApplySuccess = (jobId) => {
    setAllJobs(prev =>
      prev.map(j => (j.id === jobId ? { ...j, has_applied: true } : j))
    );
  };

  const featuredJobs = allJobs.slice(0, 6);
  const fullTimeCount = allJobs.filter(j => j.job_type === 'Full-time').length;
  const internshipCount = allJobs.filter(j => j.job_type === 'Internship').length;
  const companyCount = new Set(allJobs.map(j => j.company_name)).size;

  return (
    <div>

      <section style={{ background: '#ffffff', padding: '3.5rem 0', borderBottom: '1px solid var(--slate-200)' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '780px' }}>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 700, color: 'var(--slate-900)', marginBottom: '1rem' }}>
            Find Jobs and Internships on <span style={{ color: 'var(--primary-600)' }}>JobConnect</span>
          </h1>

          <p style={{ fontSize: '1.05rem', color: 'var(--slate-600)', marginBottom: '2rem' }}>
            A simple portal connecting students and job seekers with companies offering full-time roles and internships.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              gap: '0.5rem',
              maxWidth: '580px',
              margin: '0 auto 1.5rem',
              background: '#ffffff',
              padding: '0.4rem',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--slate-300)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, paddingLeft: '0.6rem' }}>
              <Search size={18} color="var(--slate-400)" />
              <input
                type="text"
                placeholder="Search by job title, skill, or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.95rem', color: 'var(--slate-800)' }}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </form>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.9rem', flexWrap: 'wrap' }}>
            <Link to="/jobs" className="btn btn-primary">
              <Briefcase size={17} />
              <span>Browse Jobs</span>
            </Link>
            <Link to="/jobs?type=Internship" className="btn btn-secondary">
              <GraduationCap size={17} />
              <span>Browse Internships</span>
            </Link>
          </div>
        </div>
      </section>

      <section style={{ padding: '2rem 0', background: 'var(--primary-50)', borderBottom: '1px solid var(--slate-200)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', textAlign: 'center' }}>
            <div style={{ padding: '0.5rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary-700)' }}>{allJobs.length}</div>
              <div style={{ color: 'var(--slate-600)', fontSize: '0.88rem' }}>Open Positions</div>
            </div>
            <div style={{ padding: '0.5rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary-700)' }}>{fullTimeCount}</div>
              <div style={{ color: 'var(--slate-600)', fontSize: '0.88rem' }}>Full-Time Jobs</div>
            </div>
            <div style={{ padding: '0.5rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary-700)' }}>{internshipCount}</div>
              <div style={{ color: 'var(--slate-600)', fontSize: '0.88rem' }}>Internships</div>
            </div>
            <div style={{ padding: '0.5rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary-700)' }}>{companyCount}</div>
              <div style={{ color: 'var(--slate-600)', fontSize: '0.88rem' }}>Companies Hiring</div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '3rem 0', background: 'var(--slate-50)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--slate-900)' }}>
              Recent Jobs & Internships
            </h2>
            <Link to="/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600, color: 'var(--primary-600)', fontSize: '0.92rem' }}>
              <span>View All</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 0', color: 'var(--slate-500)' }}>
              Loading jobs...
            </div>
          ) : featuredJobs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 0', color: 'var(--slate-500)' }}>
              No jobs posted yet.
            </div>
          ) : (
            <div className="jobs-grid">
              {featuredJobs.map(job => (
                <JobCard
                  key={job.id}
                  job={job}
                  onApplyClick={(j) => setActiveApplyJob(j)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="about" style={{ padding: '3.5rem 0', background: '#ffffff', borderTop: '1px solid var(--slate-200)' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
            <h2 style={{ fontSize: '1.6rem', color: 'var(--slate-900)', marginBottom: '0.6rem' }}>
              About JobConnect
            </h2>
            <p style={{ color: 'var(--slate-600)', maxWidth: '620px', margin: '0 auto', fontSize: '0.95rem' }}>
              JobConnect helps students and freshers apply to relevant roles while letting recruiters post jobs and review applications easily.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            <div style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', background: 'var(--slate-50)', border: '1px solid var(--slate-200)' }}>
              <div style={{ marginBottom: '0.75rem', color: 'var(--primary-600)' }}>
                <FileText size={24} />
              </div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>Resume Upload</h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.88rem' }}>
                Create your profile, add your education and skills, and upload your PDF resume once to apply quickly.
              </p>
            </div>

            <div style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', background: 'var(--slate-50)', border: '1px solid var(--slate-200)' }}>
              <div style={{ marginBottom: '0.75rem', color: 'var(--primary-600)' }}>
                <CheckCircle2 size={24} />
              </div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>Status Tracking</h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.88rem' }}>
                See live status updates on your applications from Pending and Under Review to Shortlisted or Selected.
              </p>
            </div>

            <div style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', background: 'var(--slate-50)', border: '1px solid var(--slate-200)' }}>
              <div style={{ marginBottom: '0.75rem', color: 'var(--primary-600)' }}>
                <Users size={24} />
              </div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>Recruiter Dashboard</h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.88rem' }}>
                Recruiters can post full-time jobs or internships, view candidate profiles, download resumes, and manage applicants.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '2.5rem 0', background: 'var(--slate-100)', borderTop: '1px solid var(--slate-200)' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '640px' }}>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--slate-900)', marginBottom: '0.6rem' }}>
            Looking to hire?
          </h2>
          <p style={{ color: 'var(--slate-600)', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
            Register as a recruiter to post job openings and internship opportunities.
          </p>
          <Link to="/register?role=recruiter" className="btn btn-primary">
            Register as Recruiter
          </Link>
        </div>
      </section>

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
