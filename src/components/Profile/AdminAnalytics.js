import React, { useEffect, useState } from "react";
import { taskService } from "../../services/taskService";

export const AdminDashboard = ({ token }) => {
  const [batchStats, setBatchStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const data = await taskService.getBatchAnalytics(
          token, 
          [1, 2, 3], 
          ["status", "processing_time_s"], 
          ["cnt", "avg"]
        );
        setBatchStats(data);
      } catch (err) {
        console.error("Admin access denied or network error");
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, [token]);

  if (loading) return <div>Loading System Metrics...</div>;

  return (
    <div className="admin-container">
      <h2>System-Wide Analytics</h2>
      <table>
        <thead>
          <tr>
            <th>User ID</th>
            <th>Finished Tasks</th>
            <th>Avg. Time</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(batchStats).map(([userId, stats]) => (
            <tr key={userId}>
              <td>{userId}</td>
              <td>{stats.status_val_cnts?.finished || 0}</td>
              <td>{Number(stats.processing_time_s_avg || 0).toFixed(2)}s</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};