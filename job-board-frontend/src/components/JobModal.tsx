import React, { useState } from 'react';
import { X, MapPin, Briefcase, DollarSign, Clock, Send, CheckCircle } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';
import api from '../services/api';
import './JobModal.css';

interface JobModalProps {
  jobId: number | null;
  onClose: () => void;
}

export const JobModal: React.FC<JobModalProps> = ({ jobId, onClose }) => {
  const [job, setJob] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (jobId) {
      setIsLoading(true);
      api.get(`jobs/${jobId}/`)
        .then(res => setJob(res.data))
        .catch(err => setError('Failed to load job details'))
        .finally(() => setIsLoading(false));
    }
  }, [jobId]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsApplying(true);
    setError('');

    try {
      await api.post('applications/', {
        job: jobId,
        cover_letter: coverLetter
      });
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.non_field_errors?.[0] || 'Already applied or job closed');
    } finally {
      setIsApplying(false);
    }
  };

  if (!jobId) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <X size={24} />
        </button>

        {isLoading ? (
          <div className="modal-loading">Loading details...</div>
        ) : job ? (
          <div className="modal-body">
            <div className="modal-header">
              <h1>{job.title}</h1>
              <div className="company-info">
                <span className="company-tag">{job.company.name}</span>
                <span className="location-tag"><MapPin size={14} /> {job.location}</span>
              </div>
            </div>

            <div className="modal-scrollable">
              <div className="job-info-grid">
                <div className="info-card">
                  <Briefcase size={18} />
                  <div>
                    <label>Job Type</label>
                    <p>{job.job_type.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="info-card">
                  <DollarSign size={18} />
                  <div>
                    <label>Salary Range</label>
                    <p>${parseInt(job.salary_min).toLocaleString()} - ${parseInt(job.salary_max).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="description-section">
                <h3>Description</h3>
                <p>{job.description}</p>
              </div>

              <div className="description-section">
                <h3>Requirements</h3>
                <p>{job.requirements}</p>
              </div>

              {!isSuccess ? (
                <form onSubmit={handleApply} className="apply-form">
                  <h3>Apply for this position</h3>
                  <textarea
                    placeholder="Write a brief cover letter..."
                    value={coverLetter}
                    onChange={e => setCoverLetter(e.target.value)}
                    required
                  />
                  {error && <p className="apply-error">{error}</p>}
                  <Button 
                    type="submit" 
                    fullWidth 
                    isLoading={isApplying}
                    rightIcon={<Send size={18} />}
                  >
                    Submit Application
                  </Button>
                </form>
              ) : (
                <div className="success-message">
                  <CheckCircle size={48} color="var(--success)" />
                  <h3>Application Sent!</h3>
                  <p>The employer has been notified. You can track your application in the dashboard.</p>
                  <Button variant="secondary" onClick={onClose}>Close</Button>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
