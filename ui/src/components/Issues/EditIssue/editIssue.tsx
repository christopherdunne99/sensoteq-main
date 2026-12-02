import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import "./editIssue.css";

interface Issue {
  id: string;
  title: string;
  description: string;
  status?: string;
  profileDate?: string;
}

interface EditIssueData {
  id: string;
  title: string;
  description: string;
  status: string;
}

interface EditIssueModalProps {
  isOpen: boolean;
  issue: Issue | null;
  onClose: () => void;
}

export const EditIssueModal = ({
  isOpen,
  issue,
  onClose,
}: EditIssueModalProps) => {
  const [formData, setFormData] = useState<EditIssueData>({
    id: "",
    title: "",
    description: "",
    status: "open",
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    if (issue) {
      setFormData({
        id: issue.id,
        title: issue.title,
        description: issue.description,
        status: issue.status || "open",
      });
    }
  }, [issue]);

  const updateIssueMutation = useMutation({
    mutationFn: async (updatedIssue: EditIssueData) => {
      const response = await fetch(
        `http://localhost:3010/api/updateIssue/${updatedIssue.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: updatedIssue.title,
            description: updatedIssue.description,
            status: updatedIssue.status,
            profileDate: new Date().toISOString(),
          }),
        },
      );
      if (!response.ok) {
        throw new Error("Failed to update issue");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      handleClose();
    },
  });

  const handleClose = () => {
    setFormData({
      id: "",
      title: "",
      description: "",
      status: "open",
    });
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title.trim() && formData.description.trim()) {
      updateIssueMutation.mutate(formData);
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
        <h3 className="modal-title">Edit Issue</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">ID</label>
            <input
              type="text"
              value={formData.id}
              disabled
              className="form-input-disabled"
            />
          </div>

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
              disabled={updateIssueMutation.isPending}
              className="submit-button"
            >
              {updateIssueMutation.isPending ? "Updating..." : "Update Issue"}
            </button>
          </div>
        </form>

        {updateIssueMutation.error && (
          <div className="error-message">
            Error: {updateIssueMutation.error.message}
          </div>
        )}
      </div>
    </div>
  );
};
