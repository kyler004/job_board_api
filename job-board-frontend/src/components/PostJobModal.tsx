import React, { useState } from 'react';
import { X, Briefcase, MapPin, DollarSign, Building2, FileText, CheckCircle } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { Button } from './Button';
import './PostJobModal.css';

interface PostJobModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INITIAL_FORM = {
  title: '',
  company_id: '',
  description: '',
  requirements: '',
  location: '',
  salary_min: '',
  salary_max: '',
  job_type: 'full_time',
};

type FormData = typeof INITIAL_FORM;

export const PostJobModal: React.FC<PostJobModalProps> = ({ isOpen, onClose }) => {
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSuccess, setIsSuccess] = useState(false);
  const queryClient = useQueryClient();

  // Fetch the employer's companies
  const { data: companies } = useQuery({
    queryKey: ['my-companies'],
    queryFn: async () => {
      const res = await api.get('companies/');
      return res.data.results ?? res.data;
    },
    enabled: isOpen,
  });

  const createJob = useMutation({
    mutationFn: async (data: FormData) => {
      return api.post('jobs/', {
        ...data,
        company_id: parseInt(data.company_id),
        salary_min: data.salary_min ? parseFloat(data.salary_min) : null,
        salary_max: data.salary_max ? parseFloat(data.salary_max) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employer-jobs'] });
      setIsSuccess(true);
    },
    onError: (err: any) => {
      setErrors(err.response?.data || { title: 'Something went wrong. Please try again.' });
    },
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear the field's error on change
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<FormData> = {};
    if (!form.title.trim()) newErrors.title = 'Job title is required';
    if (!form.company_id) newErrors.company_id = 'Please select a company';
    if (!form.description.trim()) newErrors.description = 'Description is required';
    if (!form.requirements.trim()) newErrors.requirements = 'Requirements are required';
    if (!form.location.trim()) newErrors.location = 'Location is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    createJob.mutate(form);
  };

  const handleClose = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setIsSuccess(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="pjm-content glass" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={handleClose} aria-label="Close">
          <X size={22} />
        </button>

        {isSuccess ? (
          <div className="pjm-success">
            <CheckCircle size={52} color="var(--success)" />
            <h2>Job Posted!</h2>
            <p>Your vacancy is now live and visible to job seekers.</p>
            <Button variant="primary" onClick={handleClose}>Back to Dashboard</Button>
          </div>
        ) : (
          <>
            <div className="pjm-header">
              <div className="pjm-icon">
                <Briefcase size={26} />
              </div>
              <div>
                <h2>Post a New Job</h2>
                <p>Fill in the details to attract the best candidates</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="pjm-form">
              <div className="pjm-grid">
                {/* Job Title */}
                <div className={`pjm-field pjm-full ${errors.title ? 'has-error' : ''}`}>
                  <label>Job Title *</label>
                  <div className="pjm-input-wrap">
                    <Briefcase size={16} className="pjm-field-icon" />
                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Senior Backend Developer"
                    />
                  </div>
                  {errors.title && <span className="pjm-error">{errors.title}</span>}
                </div>

                {/* Company */}
                <div className={`pjm-field ${errors.company_id ? 'has-error' : ''}`}>
                  <label>Company *</label>
                  <div className="pjm-input-wrap">
                    <Building2 size={16} className="pjm-field-icon" />
                    <select name="company_id" value={form.company_id} onChange={handleChange}>
                      <option value="">Select a company…</option>
                      {companies?.map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  {errors.company_id && <span className="pjm-error">{errors.company_id}</span>}
                  {companies?.length === 0 && (
                    <span className="pjm-hint">You don't have a company yet. Create one first.</span>
                  )}
                </div>

                {/* Job Type */}
                <div className="pjm-field">
                  <label>Job Type</label>
                  <div className="pjm-input-wrap">
                    <select name="job_type" value={form.job_type} onChange={handleChange}>
                      <option value="full_time">Full Time</option>
                      <option value="part_time">Part Time</option>
                      <option value="contract">Contract</option>
                      <option value="internship">Internship</option>
                    </select>
                  </div>
                </div>

                {/* Location */}
                <div className={`pjm-field pjm-full ${errors.location ? 'has-error' : ''}`}>
                  <label>Location *</label>
                  <div className="pjm-input-wrap">
                    <MapPin size={16} className="pjm-field-icon" />
                    <input
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="e.g. Remote, New York, Paris"
                    />
                  </div>
                  {errors.location && <span className="pjm-error">{errors.location}</span>}
                </div>

                {/* Salary Min */}
                <div className="pjm-field">
                  <label>Salary Min (USD)</label>
                  <div className="pjm-input-wrap">
                    <DollarSign size={16} className="pjm-field-icon" />
                    <input
                      name="salary_min"
                      type="number"
                      value={form.salary_min}
                      onChange={handleChange}
                      placeholder="50000"
                      min="0"
                    />
                  </div>
                </div>

                {/* Salary Max */}
                <div className="pjm-field">
                  <label>Salary Max (USD)</label>
                  <div className="pjm-input-wrap">
                    <DollarSign size={16} className="pjm-field-icon" />
                    <input
                      name="salary_max"
                      type="number"
                      value={form.salary_max}
                      onChange={handleChange}
                      placeholder="90000"
                      min="0"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className={`pjm-field pjm-full ${errors.description ? 'has-error' : ''}`}>
                  <label>Description *</label>
                  <div className="pjm-input-wrap">
                    <FileText size={16} className="pjm-field-icon pjm-icon-top" />
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Describe the role, team, and what success looks like…"
                      rows={4}
                    />
                  </div>
                  {errors.description && <span className="pjm-error">{errors.description}</span>}
                </div>

                {/* Requirements */}
                <div className={`pjm-field pjm-full ${errors.requirements ? 'has-error' : ''}`}>
                  <label>Requirements *</label>
                  <div className="pjm-input-wrap">
                    <FileText size={16} className="pjm-field-icon pjm-icon-top" />
                    <textarea
                      name="requirements"
                      value={form.requirements}
                      onChange={handleChange}
                      placeholder="Skills, qualifications, and experience needed…"
                      rows={4}
                    />
                  </div>
                  {errors.requirements && <span className="pjm-error">{errors.requirements}</span>}
                </div>
              </div>

              <div className="pjm-actions">
                <Button variant="ghost" type="button" onClick={handleClose}>Cancel</Button>
                <Button variant="primary" type="submit" isLoading={createJob.isPending}>
                  Publish Job
                </Button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
