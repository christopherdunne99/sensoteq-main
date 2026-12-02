import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { CreateIssueModal } from "./CreateIssue/createIssueModal.tsx";
import { EditIssueModal } from "./EditIssue/editIssue.tsx";
import { DeleteIssueModal } from "./DeleteIssue/deleteIssue.tsx";
import "./Index.css";

interface Issue {
  id: string;
  title: string;
  description: string;
  status?: string;
  profileDate?: string;
}

export const IssuesComponent = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const {
    data: issues,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["issues", statusFilter],
    queryFn: async () => {
      const url =
        statusFilter === "all"
          ? "http://localhost:3010/api/issues"
          : `http://localhost:3010/api/issues?status=${encodeURIComponent(statusFilter)}`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch issues");
      }
      const data = await response.json();
      return data as Issue[];
    },
  });

  // Filter issues based on status
  const filteredIssues = useMemo(() => {
    if (!issues) return [];
    if (statusFilter === "all") return issues;
    return issues.filter((issue) => issue.status === statusFilter);
  }, [issues, statusFilter]);

  const handleEditClick = (issue: Issue) => {
    setSelectedIssue(issue);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (issue: Issue) => {
    setSelectedIssue(issue);
    setIsDeleteModalOpen(true);
  };

  const handleEditClose = () => {
    setIsEditModalOpen(false);
    setSelectedIssue(null);
  };

  const handleDeleteClose = () => {
    setIsDeleteModalOpen(false);
    setSelectedIssue(null);
  };

  // Get unique status values for the filter dropdown
  const statusOptions = useMemo(() => {
    const allStatuses =
      issues?.map((issue) => issue.status).filter(Boolean) || [];
    const uniqueStatuses = Array.from(new Set(allStatuses));
    return ["all", ...uniqueStatuses];
  }, [issues]);

  const getStatusClass = (status: string) => {
    switch (status) {
      case "open":
        return "status-open";
      case "in-progress":
        return "status-in-progress";
      case "closed":
        return "status-closed";
      default:
        return "status-default";
    }
  };

  if (isLoading) return <div>Loading issues...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div className="issues-container">
      <div className="issues-header">
        <h2 className="issues-title">Issues</h2>
        <div className="issues-controls">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="status-filter"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === "all" ? "Filter by status" : status}
              </option>
            ))}
          </select>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="create-button"
          >
            Create Issue
          </button>
        </div>
      </div>

      <div className="table-container">
        <table className="issues-table">
          <thead>
            <tr>
              <th className="table-header">ID</th>
              <th className="table-header">Title</th>
              <th className="table-header">Description</th>
              <th className="table-header">Status</th>
              <th className="table-header">Profile Date</th>
              <th className="table-header">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredIssues.map((issue: Issue) => (
              <tr key={issue.id} className="table-row">
                <td className="table-cell">{issue.id}</td>
                <td className="table-cell">{issue.title}</td>
                <td className="table-cell description-cell">
                  {issue.description}
                </td>
                <td className="table-cell">
                  <span
                    className={`status-badge ${getStatusClass(issue.status || "")}`}
                  >
                    {issue.status || "N/A"}
                  </span>
                </td>
                <td className="table-cell">
                  {issue.profileDate
                    ? new Date(issue.profileDate).toLocaleDateString("en-UK", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "N/A"}
                </td>
                <td className="table-cell">
                  <div className="actions-container">
                    <button
                      className="edit-button"
                      onClick={() => handleEditClick(issue)}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-button"
                      onClick={() => handleDeleteClick(issue)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isCreateModalOpen && (
        <CreateIssueModal onClose={() => setIsCreateModalOpen(false)} isOpen />
      )}
      {isEditModalOpen && selectedIssue && (
        <EditIssueModal
          issue={selectedIssue}
          onClose={handleEditClose}
          isOpen
        />
      )}
      {isDeleteModalOpen && selectedIssue && (
        <DeleteIssueModal
          issue={selectedIssue}
          onClose={handleDeleteClose}
          isOpen
        />
      )}
    </div>
  );
};
