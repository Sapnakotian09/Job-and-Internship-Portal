import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, User as UserIcon, LogOut, PlusCircle, FileText, CheckCircle2 } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="container nav-wrapper">

        <Link to="/" className="brand-logo">
          <div className="brand-icon-box">
            <Briefcase size={22} />
          </div>
          <span>JobConnect</span>
        </Link>

        <ul className="nav-links">
          <li>
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/jobs" className={`nav-link ${isActive('/jobs') ? 'active' : ''}`}>
              Browse Jobs
            </Link>
          </li>
          <li>
            <Link to="/jobs?type=Internship" className={`nav-link ${location.search.includes('Internship') ? 'active' : ''}`}>
              Internships
            </Link>
          </li>
          <li>
            <a href="/#about" className="nav-link">
              About
            </a>
          </li>
        </ul>

        <div className="nav-actions">
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {user.role === 'applicant' ? (
                <>
                  <Link to="/applicant/dashboard" className={`btn btn-sm ${isActive('/applicant/dashboard') ? 'btn-primary' : 'btn-secondary'}`}>
                    Dashboard
                  </Link>
                  <Link to="/applicant/applications" className="btn btn-sm btn-secondary" title="My Applications">
                    <FileText size={16} />
                    <span>Applications</span>
                  </Link>
                  <Link to="/applicant/profile" className="btn btn-sm btn-secondary" title="My Profile">
                    <UserIcon size={16} />
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/recruiter/dashboard" className={`btn btn-sm ${isActive('/recruiter/dashboard') ? 'btn-primary' : 'btn-secondary'}`}>
                    Dashboard
                  </Link>
                  <Link to="/recruiter/post-job" className="btn btn-sm btn-primary">
                    <PlusCircle size={16} />
                    <span>Post Job</span>
                  </Link>
                </>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingLeft: '0.5rem', borderLeft: '1px solid var(--slate-200)' }}>
                <div className="avatar-initials" style={{ width: '32px', height: '32px', fontSize: '0.85rem' }}>
                  {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div style={{ display: 'none', md: 'block' }}>
                  <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--slate-800)', margin: 0 }}>
                    {user.full_name}
                  </p>
                  <span style={{ fontSize: '0.7rem', color: 'var(--slate-500)', textTransform: 'capitalize' }}>
                    {user.role}
                  </span>
                </div>
              </div>

              <button onClick={handleLogout} className="btn btn-sm btn-secondary" title="Logout">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
