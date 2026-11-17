import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Mail, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer style={{ background: '#ffffff', borderTop: '1px solid var(--slate-200)', marginTop: 'auto', padding: '2.5rem 0 1.25rem 0' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>

          <div>
            <div className="brand-logo" style={{ marginBottom: '0.75rem' }}>
              <div className="brand-icon-box" style={{ width: '30px', height: '30px' }}>
                <Briefcase size={16} />
              </div>
              <span>JobConnect</span>
            </div>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.88rem', lineHeight: 1.5 }}>
              Job and Internship Portal for students, job seekers, and recruiters.
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--slate-900)', marginBottom: '0.75rem' }}>
              Links
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
              <li><Link to="/" style={{ color: 'var(--slate-600)' }}>Home</Link></li>
              <li><Link to="/jobs" style={{ color: 'var(--slate-600)' }}>Browse Jobs</Link></li>
              <li><Link to="/jobs?type=Internship" style={{ color: 'var(--slate-600)' }}>Internships</Link></li>
              <li><Link to="/register" style={{ color: 'var(--slate-600)' }}>Register</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--slate-900)', marginBottom: '0.75rem' }}>
              Contact
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.88rem', color: 'var(--slate-600)' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={15} color="var(--primary-600)" />
                <span>contact@jobconnect.com</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={15} color="var(--primary-600)" />
                <span>Bangalore, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--slate-200)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--slate-500)' }}>
          <p>© {new Date().getFullYear()} JobConnect. All rights reserved.</p>
          <p>Built with React & FastAPI</p>
        </div>
      </div>
    </footer>
  );
};
