import React from 'react';
import { MapPin, Briefcase, Clock, DollarSign, ArrowUpRight } from 'lucide-react';
import { Button } from './Button';
import './JobCard.css';

interface JobCardProps {
  job: {
    id: number;
    title: string;
    company_name: string;
    company_location: string;
    location: string;
    salary_min: string | null;
    salary_max: string | null;
    job_type: string;
    created_at: string;
  };
  onClick?: () => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onClick }) => {
  const formatSalary = (min: string | null, max: string | null) => {
    if (!min && !max) return 'Salary not disclosed';
    if (min && !max) return `$${parseInt(min).toLocaleString()}+`;
    if (!min && max) return `Up to $${parseInt(max).toLocaleString()}`;
    return `$${parseInt(min!).toLocaleString()} - $${parseInt(max!).toLocaleString()}`;
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const created = new Date(dateString);
    const diffInDays = Math.floor((now.getTime() - created.getTime()) / (1000 * 3600 * 24));
    
    if (diffInDays === 0) return 'Published today';
    if (diffInDays === 1) return '1 day ago';
    return `${diffInDays} days ago`;
  };

  return (
    <div className="job-card glass" onClick={onClick}>
      <div className="job-card-header">
        <div className="company-logo-placeholder">
          {job.company_name.charAt(0)}
        </div>
        <div className="job-meta">
          <h3 className="job-title">{job.title}</h3>
          <p className="company-name">{job.company_name}</p>
        </div>
        <div className="job-action-icon">
          <ArrowUpRight size={20} />
        </div>
      </div>

      <div className="job-details">
        <div className="detail-item">
          <MapPin size={16} />
          <span>{job.location}</span>
        </div>
        <div className="detail-item">
          <Briefcase size={16} />
          <span className="capitalize">{job.job_type.replace('_', ' ')}</span>
        </div>
        <div className="detail-item">
          <DollarSign size={16} />
          <span>{formatSalary(job.salary_min, job.salary_max)}</span>
        </div>
      </div>

      <div className="job-card-footer">
        <div className="posted-at">
          <Clock size={14} />
          <span>{getTimeAgo(job.created_at)}</span>
        </div>
        <Button variant="ghost" size="sm" className="view-btn">
          View Detail
        </Button>
      </div>
    </div>
  );
};
