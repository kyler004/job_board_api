import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Users, Briefcase, Check, X, Eye, Building2 } from 'lucide-react';
import api from '../services/api';
import { Button } from '../components/Button';
import { PostJobModal } from '../components/PostJobModal';
import { CreateCompanyModal } from '../components/CreateCompanyModal';
import './Dashboard.css';

export const EmployerDashboard: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'jobs' | 'applications'>('jobs');
  const [isPostJobModalOpen, setIsPostJobModalOpen] = useState(false);
  const [isCreateCompanyModalOpen, setIsCreateCompanyModalOpen] = useState(false);

  // Fetch Jobs posted by this employer
  const { data: jobs, isLoading: jobsLoading } = useQuery({
    queryKey: ['employer-jobs'],
    queryFn: async () => {
      const res = await api.get('jobs/?is_active=true'); 
      return res.data.results ?? res.data;
    }
  });

  // Fetch Applications for jobs posted by this employer
  const { data: applications, isLoading: appsLoading } = useQuery({
    queryKey: ['employer-applications'],
    queryFn: async () => {
      const res = await api.get('applications/');
      return res.data.results ?? res.data;
    }
  });

  const updateApplicationStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number, status: string }) => {
      return api.patch(`applications/${id}/`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employer-applications'] });
    }
  });

  if (jobsLoading || appsLoading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="employer-dashboard">
      <div className="dashboard-tabs">
        <button 
          className={activeTab === 'jobs' ? 'active' : ''} 
          onClick={() => setActiveTab('jobs')}
        >
          My Job Postings
        </button>
        <button 
          className={activeTab === 'applications' ? 'active' : ''} 
          onClick={() => setActiveTab('applications')}
        >
          Received Applications
        </button>
      </div>

      {activeTab === 'jobs' ? (
        <div className="tab-content">
          <div className="tab-header">
             <h3>Active Postings ({jobs?.length || 0})</h3>
             <div className="tab-actions">
               <Button 
                 variant="glass" 
                 size="sm" 
                 leftIcon={<Building2 size={16} />}
                 onClick={() => setIsCreateCompanyModalOpen(true)}
               >
                 Register Company
               </Button>
               <Button 
                 variant="primary" 
                 size="sm" 
                 leftIcon={<Plus size={16} />}
                 onClick={() => setIsPostJobModalOpen(true)}
               >
                 Post New Job
               </Button>
             </div>
          </div>
          
          <div className="table-container glass">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Salary Range</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {jobs?.map((job: any) => (
                  <tr key={job.id}>
                    <td><strong>{job.title}</strong></td>
                    <td>{job.location}</td>
                    <td className="capitalize">{job.job_type.replace('_', ' ')}</td>
                    <td>${parseInt(job.salary_min).toLocaleString()} - ${parseInt(job.salary_max).toLocaleString()}</td>
                    <td>
                       <span className={`status-badge ${job.status}`}>
                         {job.status}
                       </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="tab-content">
          <div className="tab-header">
             <h3>All Candidates ({applications?.length || 0})</h3>
          </div>

          <div className="table-container glass">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Applied For</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications?.map((app: any) => (
                  <tr key={app.id}>
                    <td>
                      <div className="applicant-cell">
                        <div className="avatar">{app.applicant_name.charAt(0)}</div>
                        <span>{app.applicant_name}</span>
                      </div>
                    </td>
                    <td>{app.job_title}</td>
                    <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                    <td>
                       <span className={`status-badge ${app.status}`}>
                         {app.status}
                       </span>
                    </td>
                    <td>
                      <div className="action-row">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="accept-btn"
                          onClick={() => updateApplicationStatus.mutate({ id: app.id, status: 'accepted' })}
                        >
                          <Check size={18} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="reject-btn"
                          onClick={() => updateApplicationStatus.mutate({ id: app.id, status: 'rejected' })}
                        >
                          <X size={18} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PostJobModal 
        isOpen={isPostJobModalOpen} 
        onClose={() => setIsPostJobModalOpen(false)} 
      />

      <CreateCompanyModal 
        isOpen={isCreateCompanyModalOpen} 
        onClose={() => setIsCreateCompanyModalOpen(false)} 
      />
    </div>
  );
};
