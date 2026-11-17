import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Sidebar } from './components/Sidebar';
import { ProtectedRoute } from './components/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { JobsPage } from './pages/JobsPage';
import { JobDetailPage } from './pages/JobDetailPage';

import { ApplicantDashboard } from './pages/applicant/ApplicantDashboard';
import { ApplicantProfile } from './pages/applicant/ApplicantProfile';
import { MyApplications } from './pages/applicant/MyApplications';

import { RecruiterDashboard } from './pages/recruiter/RecruiterDashboard';
import { PostJob } from './pages/recruiter/PostJob';
import { ManageJobs } from './pages/recruiter/ManageJobs';
import { ManageApplications } from './pages/recruiter/ManageApplications';
import { CompanyProfile } from './pages/recruiter/CompanyProfile';

const DashboardWrapper = ({ children, allowedRole }) => (
  <ProtectedRoute allowedRole={allowedRole}>
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        {children}
      </main>
    </div>
  </ProtectedRoute>
);

export default function App() {
  return (
    <div className="app-container">
      <Navbar />
      <div className="main-content">
        <Routes>

          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />

          <Route
            path="/applicant/dashboard"
            element={
              <DashboardWrapper allowedRole="applicant">
                <ApplicantDashboard />
              </DashboardWrapper>
            }
          />
          <Route
            path="/applicant/profile"
            element={
              <DashboardWrapper allowedRole="applicant">
                <ApplicantProfile />
              </DashboardWrapper>
            }
          />
          <Route
            path="/applicant/applications"
            element={
              <DashboardWrapper allowedRole="applicant">
                <MyApplications />
              </DashboardWrapper>
            }
          />

          <Route
            path="/recruiter/dashboard"
            element={
              <DashboardWrapper allowedRole="recruiter">
                <RecruiterDashboard />
              </DashboardWrapper>
            }
          />
          <Route
            path="/recruiter/post-job"
            element={
              <DashboardWrapper allowedRole="recruiter">
                <PostJob />
              </DashboardWrapper>
            }
          />
          <Route
            path="/recruiter/manage-jobs"
            element={
              <DashboardWrapper allowedRole="recruiter">
                <ManageJobs />
              </DashboardWrapper>
            }
          />
          <Route
            path="/recruiter/applications"
            element={
              <DashboardWrapper allowedRole="recruiter">
                <ManageApplications />
              </DashboardWrapper>
            }
          />
          <Route
            path="/recruiter/company-profile"
            element={
              <DashboardWrapper allowedRole="recruiter">
                <CompanyProfile />
              </DashboardWrapper>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}
