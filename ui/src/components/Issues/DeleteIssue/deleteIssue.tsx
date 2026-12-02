import { useMutation, useQueryClient } from "@tanstack/react-query";
import "./delete.css";

interface Issue {
  id: string;
  title: string;
  description: string;
  status?: string;
  profileDate?: string;
}

interface DeleteIssueModalProps {
  isOpen: boolean;
  issue: Issue | null;
  onClose: () => void;
}

export const DeleteIssueModal = ({
  isOpen,
  issue,
  onClose,
}: DeleteIssueModalProps) => {
  const queryClient = useQueryClient();

  const deleteIssueMutation = useMutation({
    mutationFn: async (issueId: string) => {
      const response = await fetch(
        `http://localhost:3010/api/deleteIssues/${issueId}`,
        {
          method: "DELETE",
        },
      );
      if (!response.ok) {
        throw new Error("Failed to delete issue");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      onClose();
    },
  });

  const handleDelete = () => {
    if (issue) {
      deleteIssueMutation.mutate(issue.id);
    }
  };

  if (!isOpen || !issue) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3 className="modal-title">Delete Issue</h3>

        <p className="confirmation-message">
          Are you sure you want to delete this issue?
        </p>

        <div className="issue-details">
          <div className="issue-detail">
            <span className="detail-label">ID: </span>
            <span className="detail-value">{issue.id}</span>
          </div>
          <div className="issue-detail">
            <span className="detail-label">Title: </span>
            <span className="detail-value">{issue.title}</span>
          </div>
          <div className="issue-detail">
            <span className="detail-label">Status: </span>
            <span className="detail-value">{issue.status || "N/A"}</span>
          </div>
        </div>

        <p className="warning-text">This action cannot be undone.</p>

        <div className="button-container">
          <button type="button" onClick={onClose} className="cancel-button">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleteIssueMutation.isPending}
            className="delete-button"
          >
            {deleteIssueMutation.isPending ? "Deleting..." : "Delete Issue"}
          </button>
        </div>

        {deleteIssueMutation.error && (
          <div className="error-message">
            Error: {deleteIssueMutation.error.message}
          </div>
        )}
      </div>
    </div>
  );
};
