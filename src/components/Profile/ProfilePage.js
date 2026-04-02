import React, { useEffect, useState } from "react";
import { taskService } from "../../services/taskService";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const ProfilePage = ({ user, token }) => {
  const [stats, setStats] = useState({
    totalOptimizations: 0,
    avgProcessTime: "0s",
    avgReduction: "0%",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await taskService.getPersonalAnalytics(token);
        const countData = await taskService.getPersonalAnalytics(
          token,
          ["status"],
          ["cnt"],
        );
        const processData = await taskService.getPersonalAnalytics(
          token,
          ["processing_time_s", "target_face_ratio"],
          ["avg", "avg"],
        );
        const ratioData = await taskService.getPersonalAnalytics(
          token,
          ["target_face_ratio"],
          ["avg"],
        );
        const rawTime = Number(processData.processing_time_s_avg || 0);
        const rawRatio = Number(ratioData.target_face_ratio_avg || 0);
        const finishedCount = countData.status_val_cnts?.finished || 0;
        setStats({
          totalOptimizations: finishedCount,
          avgProcessTime: `${rawTime.toFixed(1)}s`,
          avgReduction:
            rawRatio > 0 ? `${((1 - rawRatio) * 100).toFixed(0)}%` : "0%",
        });
      } catch (err) {
        console.error("Could not load profile stats");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchStats();
  }, [token]);

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="avatar-circle">{user.name[0]}</div>
        <div>
          <h2 style={{ margin: 0 }}>{user.name}</h2>
          <p style={{ color: "#94a3b8", margin: "4px 0" }}>
            {user.email} • <span style={{ color: "#3b82f6" }}>{user.tier}</span>
          </p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="limit-card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
            {loading ? "..." : stats.totalOptimizations}
          </div>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
            Total Optimizations
          </div>
        </div>
        <div className="limit-card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
            {loading ? "..." : stats.avgProcessTime}
          </div>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
            Avg. Process Time
          </div>
        </div>
        <div className="limit-card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
            {loading ? "..." : stats.avgReduction}
          </div>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
            Avg. Reduction
          </div>
        </div>
      </div>
    </div>
  );
};
