import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Mail, Lock, Briefcase, GraduationCap, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import api from '../services/api';
import './RegisterPage.css';

export const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password1: '',
    password2: '',
    role: 'job_seeker' as 'employer' | 'job_seeker'
  });
  const [error, setError] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError({});
    setIsLoading(true);

    try {
      const response = await api.post('auth/registration/', formData);
      const { access, refresh } = response.data;
      await login(access, refresh);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data || { non_field_errors: ['Something went wrong'] });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card glass">
        <div className="auth-header">
          <div className="auth-logo">
            <UserPlus size={32} color="var(--accent-secondary)" />
          </div>
          <h1>Join Our Platform</h1>
          <p>Find your next opportunity or hire the best talent</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="role-selector">
            <div 
              className={`role-option ${formData.role === 'job_seeker' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, role: 'job_seeker' })}
            >
              <GraduationCap size={24} />
              <span>Job Seeker</span>
            </div>
            <div 
              className={`role-option ${formData.role === 'employer' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, role: 'employer' })}
            >
              <Briefcase size={24} />
              <span>Employer</span>
            </div>
          </div>

          <Input
            label="Username"
            placeholder="johndoe"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            error={error.username?.[0]}
            leftIcon={<User size={18} />}
            required
          />

          <Input
            label="Email"
            type="email"
            placeholder="john@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={error.email?.[0]}
            leftIcon={<Mail size={18} />}
            required
          />

          <div className="dual-input">
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={formData.password1}
              onChange={(e) => setFormData({ ...formData, password1: e.target.value })}
              error={error.password1?.[0]}
              leftIcon={<Lock size={18} />}
              required
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              value={formData.password2}
              onChange={(e) => setFormData({ ...formData, password2: e.target.value })}
              error={error.password2?.[0]}
              leftIcon={<Lock size={18} />}
              required
            />
          </div>

          <Button 
            type="submit" 
            fullWidth 
            isLoading={isLoading}
            variant="primary"
            rightIcon={<ArrowRight size={18} />}
          >
            Create Account
          </Button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Sign In</Link></p>
        </div>
      </div>
    </div>
  );
};
