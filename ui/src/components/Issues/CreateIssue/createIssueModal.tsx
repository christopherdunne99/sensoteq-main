import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import "./CreateIssue.css";

interface CreateIssueData {
  title: string;
  description: string;
  status?: string;
}

interface CreateIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateIssueModal = ({
  isOpen,
  onClose,
}: CreateIssueModalProps) => {
  const [formData, setFormData] = useState<CreateIssueData>({
    title: "",
    description: "",
    status: "open",
  });

  const queryClient = useQueryClient();

  const createIssueMutation = useMutation({
    mutationFn: async (newIssue: CreateIssueData) => {
      const response = await fetch("http://localhost:3010/api/createIssues", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newIssue),
      });
      if (!response.ok) {
        throw new Error("Failed to create issue");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      handleClose();
    },
  });

  const handleClose = () => {
    setFormData({ title: "", description: "", status: "open" });
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title.trim() && formData.description.trim()) {
      createIssueMutation.mutate(formData);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3 className="modal-title">Create New Issue</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              rows={4}
              className="form-textarea"
            />
          </div>

          <div className="form-group-last">
            <label className="form-label">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="form-select"
            >
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className="button-container">
            <button
              type="button"
              onClick={handleClose}
              className="cancel-button"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createIssueMutation.isPending}
              className={`submit-button ${createIssueMutation.isPending ? "disabled" : ""}`}
            >
              {createIssueMutation.isPending ? "Creating..." : "Create Issue"}
            </button>
          </div>
        </form>

        {createIssueMutation.error && (
          <div className="error-message">
            Error: {createIssueMutation.error.message}
          </div>
        )}
      </div>
    </div>
  );
};
