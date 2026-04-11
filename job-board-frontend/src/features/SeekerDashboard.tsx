import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Clock, CheckCircle, XCircle, FileText, ExternalLink } from 'lucide-react';
import api from '../services/api';
import './Dashboard.css';

export const SeekerDashboard: React.FC = () => {
  const { data: applications, isLoading } = useQuery({
    queryKey: ['my-applications'],
    queryFn: async () => {
      const res = await api.get('applications/');
      return res.data.results ?? res.data; // handle both paginated and non-paginated
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return <CheckCircle size={16} color="var(--success)" />;
      case 'rejected': return <XCircle size={16} color="var(--danger)" />;
      default: return <Clock size={16} color="var(--warning)" />;
    }
  };

  if (isLoading) return <div className="loading">Loading applications...</div>;

  return (
    <div className="seeker-dashboard">
      <div className="stats-grid">
        <div className="stat-card glass">
          <label>Total Applied</label>
          <p>{applications?.length || 0}</p>
        </div>
        <div className="stat-card glass">
          <label>Accepted</label>
          <p>{applications?.filter((a: any) => a.status === 'accepted').length || 0}</p>
        </div>
        <div className="stat-card glass">
          <label>Pending</label>
          <p>{applications?.filter((a: any) => a.status === 'pending').length || 0}</p>
        </div>
      </div>

      <div className="table-container glass">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Job Title</th>
              <th>Applied Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {applications?.map((app: any) => (
              <tr key={app.id}>
                <td>
                  <div className="job-info-cell">
                    <span className="job-title-main">{app.job_title}</span>
                  </div>
                </td>
                <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge ${app.status}`}>
                    {getStatusIcon(app.status)}
                    {app.status}
                  </span>
                </td>
                <td>
                  <button className="icon-btn" title="View Details">
                    <ExternalLink size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {(!applications || applications.length === 0) && (
              <tr>
                <td colSpan={4} className="empty-table">
                  You haven't applied to any jobs yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
