import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Building2, Mail, MapPin, Globe, CheckCircle2, AlertCircle, Save } from 'lucide-react';

export const CompanyProfile = () => {
  const { user } = useAuth();

  const [companyData, setCompanyData] = useState({
    company_name: 'TechNova Solutions',
    industry: 'Information Technology & Software Services',
    website: 'https://technovasolutions.com',
    headquarters: 'Bangalore, Karnataka, India',
    company_size: '50-200 Employees',
    about: 'TechNova Solutions is a software company focused on web development, cloud applications, and modern digital products.'
  });

  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', color: 'var(--slate-900)' }}>
          Company Profile
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
          Manage your organization details, hiring branding, and recruiter contact info.
        </p>
      </div>

      {saved && (
        <div style={{ background: 'var(--success-50)', border: '1px solid #a7f3d0', color: '#065f46', padding: '0.85rem 1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
          <CheckCircle2 size={18} />
          <span>Company profile updated successfully!</span>
        </div>
      )}

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--slate-100)' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-md)', background: 'var(--primary-100)', color: 'var(--primary-700)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Building2 size={32} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.3rem', color: 'var(--slate-900)' }}>{companyData.company_name}</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--slate-500)' }}>
                Managing Recruiter: <strong>{user?.full_name}</strong> ({user?.email})
              </p>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input
                type="text"
                className="form-input"
                value={companyData.company_name}
                onChange={(e) => setCompanyData({ ...companyData, company_name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Industry Domain</label>
              <input
                type="text"
                className="form-input"
                value={companyData.industry}
                onChange={(e) => setCompanyData({ ...companyData, industry: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Website URL</label>
              <input
                type="url"
                className="form-input"
                value={companyData.website}
                onChange={(e) => setCompanyData({ ...companyData, website: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Headquarters Location</label>
              <input
                type="text"
                className="form-input"
                value={companyData.headquarters}
                onChange={(e) => setCompanyData({ ...companyData, headquarters: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Company Overview & Culture</label>
            <textarea
              className="form-textarea"
              rows={4}
              value={companyData.about}
              onChange={(e) => setCompanyData({ ...companyData, about: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary">
              <Save size={16} />
              <span>Save Company Details</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
