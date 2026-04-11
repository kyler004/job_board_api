import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { Button } from '../components/Button';
import './NotFoundPage.css';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="notfound-container">
      <div className="notfound-background">
        <div className="glow-orb orb-1"></div>
        <div className="glow-orb orb-2"></div>
      </div>
      
      <div className="notfound-content glass">
        <div className="notfound-icon-wrap">
          <div className="notfound-icon">
            <Search size={48} />
          </div>
          <div className="notfound-404">404</div>
        </div>

        <h1>Lost in the Cloud?</h1>
        <p>
          The page you're looking for was either relocated, removed, or never existed in this dimension.
        </p>

        <div className="notfound-actions">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            leftIcon={<ArrowLeft size={18} />}
          >
            Go Back
          </Button>
          <Button 
            variant="primary" 
            onClick={() => navigate('/')}
            leftIcon={<Home size={18} />}
          >
            Return Home
          </Button>
        </div>
      </div>

      <div className="notfound-footer">
        © 2026 Antigravity Job Board. All systems operational.
      </div>
    </div>
  );
};
