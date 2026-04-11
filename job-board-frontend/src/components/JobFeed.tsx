import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { JobCard } from './JobCard';
import api from '../services/api';
import './JobFeed.css';

interface JobFeedProps {
  searchTerm?: string;
  location?: string;
  onJobClick?: (id: number) => void;
}

export const JobFeed: React.FC<JobFeedProps> = ({ searchTerm, location, onJobClick }) => {
  const fetchJobs = async () => {
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (location) params.append('location', location);
    // Showing only 'open' jobs by default as per our backend logic
    
    const response = await api.get(`jobs/?${params.toString()}`);
    return response.data.results;
  };

  const { data: jobs, isLoading, error } = useQuery({
    queryKey: ['jobs', searchTerm, location],
    queryFn: fetchJobs,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  if (isLoading) {
    return (
      <div className="job-grid">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="job-card skeleton glass">
            <div className="skeleton-header" />
            <div className="skeleton-body" />
            <div className="skeleton-footer" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="feed-error glass">
        <p>Unable to load job postings. Please try again later.</p>
      </div>
    );
  }

  if (jobs?.length === 0) {
    return (
      <div className="feed-empty glass">
        <p>No jobs found matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="job-grid">
      {jobs?.map((job: any) => (
        <JobCard key={job.id} job={job} onClick={() => onJobClick?.(job.id)} />
      ))}
    </div>
  );
};
