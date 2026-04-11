import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Header } from '../components/Header';
import { SeekerDashboard } from '../features/SeekerDashboard';
import { EmployerDashboard } from '../features/EmployerDashboard';
import './DashboardPage.css';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="dashboard-page">
      <Header />
      
      <main className="container">
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Managing your {user.role === 'employer' ? 'postings and candidates' : 'active applications'}</p>
          </div>
        </div>

        {user.role === 'employer' ? (
          <EmployerDashboard />
        ) : (
          <SeekerDashboard />
        )}
      </main>
    </div>
  );
};
