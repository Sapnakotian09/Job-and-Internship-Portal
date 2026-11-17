import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import { JobCard } from '../components/JobCard';
import { ApplyModal } from '../components/ApplyModal';
import { JOB_TYPES, EXPERIENCE_LEVELS } from '../config/constants';
import { Search, MapPin, Filter, Briefcase, RotateCcw, AlertCircle } from 'lucide-react';

export const JobsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialQuery);
  const [selectedType, setSelectedType] = useState(initialType);
  const [selectedExp, setSelectedExp] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [activeApplyJob, setActiveApplyJob] = useState(null);

  const [availableLocations, setAvailableLocations] = useState(['All']);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.q = search.trim();
      if (selectedType !== 'All') params.job_type = selectedType;
      if (selectedExp !== 'All') params.experience_level = selectedExp;
      if (selectedLocation !== 'All') params.location = selectedLocation;

      const res = await api.get('/jobs', { params });
      setJobs(res.data);

      if (availableLocations.length <= 1) {
        const locs = Array.from(new Set(res.data.map(j => j.location).filter(Boolean)));
        setAvailableLocations(['All', ...locs]);
      }
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [selectedType, selectedExp, selectedLocation]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedType('All');
    setSelectedExp('All');
    setSelectedLocation('All');
    setSearchParams({});
  };

  const handleApplySuccess = (jobId) => {
    setJobs(prev =>
      prev.map(j => j.id === jobId ? { ...j, has_applied: true } : j)
    );
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>

      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.65rem', color: 'var(--slate-900)' }}>
          Browse Jobs & Internships
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
          Search and filter available full-time jobs and internship openings.
        </p>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid var(--slate-200)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '2rem', boxShadow: 'var(--shadow-sm)' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>

          <div>
            <label className="form-label">Search Keywords</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '2.4rem' }}
                placeholder="Title, skill, company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Search size={18} color="var(--slate-400)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div>
            <label className="form-label">Opportunity Type</label>
            <select
              className="form-select"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              {JOB_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Experience Level</label>
            <select
              className="form-select"
              value={selectedExp}
              onChange={(e) => setSelectedExp(e.target.value)}
            >
              {EXPERIENCE_LEVELS.map(exp => (
                <option key={exp} value={exp}>{exp}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Location</label>
            <select
              className="form-select"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
            >
              {availableLocations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              <Search size={16} />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-secondary"
              title="Reset Filters"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </form>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--slate-100)', flexWrap: 'wrap' }}>
          {['All', 'Full-time', 'Internship'].map(tab => (
            <button
              key={tab}
              onClick={() => setSelectedType(tab)}
              style={{
                padding: '0.35rem 0.85rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.82rem',
                fontWeight: 600,
                border: '1px solid',
                borderColor: selectedType === tab ? 'var(--primary-600)' : 'var(--slate-200)',
                background: selectedType === tab ? 'var(--primary-600)' : '#ffffff',
                color: selectedType === tab ? '#ffffff' : 'var(--slate-600)',
                cursor: 'pointer'
              }}
            >
              {tab === 'All' ? 'All Roles' : tab}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <p style={{ fontSize: '0.92rem', color: 'var(--slate-600)' }}>
          Showing <strong>{jobs.length}</strong> matching opportunit{jobs.length === 1 ? 'y' : 'ies'}
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--slate-500)' }}>
          Loading opportunities...
        </div>
      ) : jobs.length === 0 ? (
        <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
          <Briefcase size={40} color="var(--slate-300)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--slate-800)', marginBottom: '0.5rem' }}>
            No opportunities match your filter criteria
          </h3>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Try clearing the search query or selecting "All" under the filters.
          </p>
          <button onClick={handleResetFilters} className="btn btn-secondary btn-sm">
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="jobs-grid">
          {jobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onApplyClick={(j) => setActiveApplyJob(j)}
            />
          ))}
        </div>
      )}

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
