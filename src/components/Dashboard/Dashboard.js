import { useEffect, useState, useCallback } from "react";
import { taskService } from "../../services/taskService";
import { useNavigate } from "react-router-dom";

export const Dashboard = ({ token }) => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 20,
    count: 0,
  });

  const loadTasks = useCallback(
    async (page = 1, per_page = 20, isSilent = false) => {
      try {
        if (!isSilent) setLoading(true);
        setError(null);
        const response = await taskService.loadTasks(token, page, per_page);
        setTasks(response.results || []);
        setPagination({
          page: response.page,
          per_page: response.per_page,
          count: response.count,
        });
      } catch (err) {
        console.error("[Dashboard] Error loading tasks:", err);
        setError(err.message || "Failed to load tasks. Please try again.");
        setTasks([]);
      } finally {
        if (!isSilent) setLoading(false);
      }
    },
    [token],
  );

  useEffect(() => {
    if (!token) return;
    loadTasks(pagination.page, pagination.per_page, false);
    const intervalId = setInterval(() => {
      loadTasks(pagination.page, pagination.per_page, true);
    }, 15000);

    return () => clearInterval(intervalId);
  }, [loadTasks, pagination.page, pagination.per_page, token]);

  const formatDate = (dateString) => {
    if (!dateString) return "--";
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    const colors = {
      "pending:upload": "#f59e0b",
      in_processing: "#3b82f6",
      completed: "#22c55e",
      failed: "#ef4444",
    };
    return colors[status] || "#64748b";
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ textAlign: "center" }}>Task Queue Status</h2>

      {error && (
        <div
          style={{
            backgroundColor: "#fee2e2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            padding: "12px",
            borderRadius: "6px",
            marginBottom: "16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>{error}</span>
          <button
            onClick={() => loadTasks(pagination.page, pagination.per_page)}
            style={{
              backgroundColor: "#dc2626",
              color: "white",
              border: "none",
              padding: "6px 12px",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "12px",
            }}
          >
            Retry
          </button>
        </div>
      )}

      {loading && (
        <p style={{ textAlign: "center", color: "#64748b" }}>
          Loading tasks...
        </p>
      )}

      {!loading && !error && tasks.length === 0 && (
        <p style={{ textAlign: "center", color: "#64748b" }}>No tasks yet</p>
      )}

      {!loading && !error && tasks.length > 0 && (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>File Name</th>
                <th>Type</th>
                <th>Status</th>
                <th>Algorithm</th>
                <th>Target Ratio</th>
                <th>Size (bytes)</th>
                <th>Submitted</th>
                <th>Started</th>
              </tr>
            </thead>

            <tbody>
              {tasks.map((task) => (
                <tr key={task.uuid}>
                  <td>{task.file_name}</td>
                  <td>{task.type}</td>
                  <td>
                    {" "}
                    {task.status === "finished" ? (
                      <button
                        onClick={() => navigate(`/viewer/${task.uuid}`)}
                        className="btn-view"
                        style={{
                          backgroundColor: "transparent",
                          color: "#22c55e",
                          border: "none",
                          padding: "4px 12px",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "16px",
                          fontWeight: "bold",
                        }}
                      >
                        View Result
                      </button>
                    ) : (
                      <span
                        style={{
                          color: getStatusColor(task.status),
                          fontWeight: "bold",
                        }}
                      >
                        {task.status}
                      </span>
                    )}
                  </td>
                  <td>{task.alg}</td>
                  <td>{(task.target_face_ratio * 100).toFixed(0)}%</td>
                  <td>{task.file_size_bytes.toLocaleString()}</td>
                  <td>{formatDate(task.submitted_at)}</td>
                  <td>{formatDate(task.processing_started_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div
            style={{
              textAlign: "center",
              marginTop: "20px",
              color: "#64748b",
              fontSize: "14px",
            }}
          >
            Page {pagination.page} of{" "}
            {Math.ceil(pagination.count / pagination.per_page)} (Total:{" "}
            {pagination.count})
          </div>
        </>
      )}
    </div>
  );
};
