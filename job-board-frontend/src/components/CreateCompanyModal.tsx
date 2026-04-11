import React, { useState } from "react";
import {
  X,
  Building2,
  MapPin,
  Globe,
  FileText,
  CheckCircle,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { Button } from "./Button";
import "./CreateCompanyModal.css";

interface CreateCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INITIAL_FORM = {
  name: "",
  description: "",
  location: "",
  website: "",
};

type FormData = typeof INITIAL_FORM;

export const CreateCompanyModal: React.FC<CreateCompanyModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSuccess, setIsSuccess] = useState(false);
  const queryClient = useQueryClient();

  const createCompany = useMutation({
    mutationFn: async (data: FormData) => {
      return api.post("companies/", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-companies"] });
      setIsSuccess(true);
    },
    onError: (err: any) => {
      setErrors(
        err.response?.data || {
          name: "Something went wrong. Please try again.",
        },
      );
    },
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<FormData> = {};
    if (!form.name.trim()) newErrors.name = "Company name is required";
    if (!form.description.trim())
      newErrors.description = "Description is required";
    if (!form.location.trim()) newErrors.location = "Location is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    createCompany.mutate(form);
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
      <div className="ccm-content glass" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={handleClose} aria-label="Close">
          <X size={22} />
        </button>

        {isSuccess ? (
          <div className="ccm-success">
            <CheckCircle size={52} color="var(--success)" />
            <h2>Company Created!</h2>
            <p>
              You can now post job openings for <strong>{form.name}</strong>.
            </p>
            <Button variant="primary" onClick={handleClose}>
              Awesome
            </Button>
          </div>
        ) : (
          <>
            <div className="ccm-header">
              <div className="ccm-icon">
                <Building2 size={26} />
              </div>
              <div>
                <h2>Register Company</h2>
                <p>Create a profile for your organization</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="ccm-form">
              <div className="ccm-field pjm-full">
                <label>Company Name *</label>
                <div className="pjm-input-wrap">
                  <Building2 size={16} className="pjm-field-icon" />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Acme Corp"
                  />
                </div>
                {errors.name && (
                  <span className="pjm-error">{errors.name}</span>
                )}
              </div>

              <div className="ccm-field pjm-full">
                <label>Location *</label>
                <div className="pjm-input-wrap">
                  <MapPin size={16} className="pjm-field-icon" />
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. San Francisco, CA"
                  />
                </div>
                {errors.location && (
                  <span className="pjm-error">{errors.location}</span>
                )}
              </div>

              <div className="ccm-field pjm-full">
                <label>Website (Optional)</label>
                <div className="pjm-input-wrap">
                  <Globe size={16} className="pjm-field-icon" />
                  <input
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    placeholder="https://example.com"
                  />
                </div>
                {errors.website && (
                  <span className="pjm-error">{errors.website}</span>
                )}
              </div>

              <div className="ccm-field pjm-full">
                <label>Description *</label>
                <div className="pjm-input-wrap">
                  <FileText size={16} className="pjm-field-icon pjm-icon-top" />
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Tell us about your company, mission, and culture…"
                    rows={4}
                  />
                </div>
                {errors.description && (
                  <span className="pjm-error">{errors.description}</span>
                )}
              </div>

              <div className="ccm-actions">
                <Button variant="ghost" type="button" onClick={handleClose}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  isLoading={createCompany.isPending}
                >
                  Create Company
                </Button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
