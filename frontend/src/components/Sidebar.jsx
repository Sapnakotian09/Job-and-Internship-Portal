import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  User,
  Search,
  GraduationCap,
  FileCheck2,
  PlusCircle,
  Briefcase,
  Users,
  Building2,
  LogOut
} from 'lucide-react';

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const isApplicant = user.role.toLowerCase() === 'applicant';

  return (
    <aside className="sidebar">
      <div>
        <div style={{ marginBottom: '1.5rem', padding: '0 0.5rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--slate-400)' }}>
            {isApplicant ? 'Applicant Navigation' : 'Recruiter Portal'}
          </span>
        </div>

        <ul className="sidebar-menu">
          {isApplicant ? (
            <>
              <li>
                <NavLink to="/applicant/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/applicant/profile" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <User size={18} />
                  <span>My Profile</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/jobs" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <Search size={18} />
                  <span>Browse Jobs</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/jobs?type=Internship" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <GraduationCap size={18} />
                  <span>Browse Internships</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/applicant/applications" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <FileCheck2 size={18} />
                  <span>My Applications</span>
                </NavLink>
              </li>
            </>
          ) : (
            <>
              <li>
                <NavLink to="/recruiter/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/recruiter/company-profile" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <Building2 size={18} />
                  <span>Company Profile</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/recruiter/post-job" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <PlusCircle size={18} />
                  <span>Post a Job</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/recruiter/manage-jobs" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <Briefcase size={18} />
                  <span>Manage Jobs</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/recruiter/applications" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <Users size={18} />
                  <span>View Applications</span>
                </NavLink>
              </li>
            </>
          )}
        </ul>
      </div>

      <div className="sidebar-user">
        <div className="user-badge">
          <div className="avatar-initials">
            {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--slate-800)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
              {user.full_name}
            </p>
            <p style={{ fontSize: '0.72rem', color: 'var(--slate-500)', textTransform: 'capitalize' }}>
              {user.role} Account
            </p>
          </div>
        </div>

        <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ width: '100%', gap: '0.5rem' }}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
