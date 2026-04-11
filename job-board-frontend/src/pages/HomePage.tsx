import React, { useState } from 'react';
import { Search, MapPin, Filter, Sparkles } from 'lucide-react';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { JobFeed } from '../components/JobFeed';
import { JobModal } from '../components/JobModal';
import './HomePage.css';

export const HomePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

  return (
    <div className="home-page">
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="hero">
          <div className="container">
            <div className="hero-content">
              <div className="badge glass">
                <Sparkles size={14} />
                <span>Modern recruitment platform</span>
              </div>
              <h1>Discover Your Next <span className="gradient-text">Career Milestone</span></h1>
              <p className="hero-subtext">
                Connect with the world's leading companies and find opportunities 
                that match your skills and ambitions.
              </p>

              <div className="search-bar-container glass">
                <div className="search-input-group">
                  <Search className="search-icon" size={20} />
                  <input 
                    type="text" 
                    placeholder="Job title, keywords..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="divider" />
                <div className="search-input-group">
                  <MapPin className="search-icon" size={20} />
                  <input 
                    type="text" 
                    placeholder="Location..." 
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <Button variant="primary" size="lg">Find Jobs</Button>
              </div>

              <div className="hero-tags">
                <span>Popular:</span>
                <a href="#">Frontend</a>
                <a href="#">Django</a>
                <a href="#">Product Manager</a>
                <a href="#">Remote</a>
              </div>
            </div>
          </div>
          
          {/* Decorative Elements */}
          <div className="blob blob-1" />
          <div className="blob blob-2" />
        </section>

        {/* Job Feed */}
        <section className="feed-controls container">
          <div className="section-header">
            <h2>Recent Job Postings</h2>
            <Button variant="glass" size="sm" leftIcon={<Filter size={16} />}>
              Advanced Filters
            </Button>
          </div>
          
          <JobFeed 
            searchTerm={searchTerm} 
            location={location} 
            onJobClick={(id) => setSelectedJobId(id)} 
          />
        </section>

        <JobModal 
          jobId={selectedJobId} 
          onClose={() => setSelectedJobId(null)} 
        />
      </main>
    </div>
  );
};
