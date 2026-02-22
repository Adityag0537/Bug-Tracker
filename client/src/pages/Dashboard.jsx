import { useContext, useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import StatCard from "../components/StatCard";
import BugList from "../components/BugList";
import DashboardCharts from "../components/DashboardCharts";
import { AuthContext } from "../context/AuthContext";
import { getDashboardStats } from "../services/dashboardService";

import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === "admin";

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState("recent"); // recent | assigned | created | unassigned

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // ✅ make recentBugs stable (fixes exhaustive-deps warnings)
  const recentBugs = useMemo(() => stats?.recentBugs || [], [stats]);

  const myId = user?.id || user?._id;

  const myAssigned = useMemo(
    () => recentBugs.filter((b) => b.assignedTo?._id === myId),
    [recentBugs, myId]
  );

  const myCreated = useMemo(
    () => recentBugs.filter((b) => b.createdBy?._id === myId),
    [recentBugs, myId]
  );

  const unassigned = useMemo(
    () => recentBugs.filter((b) => !b.assignedTo),
    [recentBugs]
  );

  const tabConfig = useMemo(() => {
    const base = [
      { key: "recent", label: "Recent", data: recentBugs, empty: "No recent bugs" },
      { key: "assigned", label: "Assigned to me", data: myAssigned, empty: "Nothing assigned to you" },
      { key: "created", label: "Created by me", data: myCreated, empty: "You haven't created any recent bugs" },
    ];

    if (isAdmin) {
      base.push({
        key: "unassigned",
        label: "Unassigned",
        data: unassigned,
        empty: "No unassigned recent bugs",
      });
    }

    return base;
  }, [recentBugs, myAssigned, myCreated, unassigned, isAdmin]);

  const active = tabConfig.find((t) => t.key === activeTab) || tabConfig[0];

  // Your controller returns statusStats as [{name, value}]
  const statusMap = useMemo(() => {
    const map = { open: 0, "in-progress": 0, closed: 0 };
    (stats?.statusStats || []).forEach((s) => {
      if (s?.name === "Open") map.open = s.value;
      if (s?.name === "In Progress") map["in-progress"] = s.value;
      if (s?.name === "Closed") map.closed = s.value;
    });
    return map;
  }, [stats]);

  const priorityMap = useMemo(() => {
    const map = { low: 0, medium: 0, high: 0 };
    (stats?.priorityStats || []).forEach((p) => {
      if (p?.name === "Low") map.low = p.value;
      if (p?.name === "Medium") map.medium = p.value;
      if (p?.name === "High") map.high = p.value;
    });
    return map;
  }, [stats]);

  return (
    <>
      <Header />

      <div className="dash-container">
        <div className="dash-topbar">
          <div>
            <h2 className="dash-title">Dashboard</h2>
            <p className="dash-subtitle">
              Welcome {user?.name}
              {isAdmin ? " (Admin)" : ""}
            </p>
          </div>

          <div className="dash-actions">
            <button className="dash-btn" onClick={() => navigate("/bugs")}>
              Open Bugs
            </button>
            <button className="dash-btn" onClick={fetchStats} disabled={loading}>
              Refresh
            </button>
          </div>
        </div>

        <div className="dash-grid dash-grid-compact">
          <StatCard title="Total Bugs" value={loading ? "…" : stats?.totalBugs ?? 0} />
          <StatCard title="Open" value={loading ? "…" : statusMap.open} />
          <StatCard title="In Progress" value={loading ? "…" : statusMap["in-progress"]} />
          <StatCard title="Closed" value={loading ? "…" : statusMap.closed} />
        </div>

        <DashboardCharts
          loading={loading}
          statusMap={statusMap}
          priorityMap={priorityMap}
          statusStats={stats?.statusStats}
          priorityStats={stats?.priorityStats}
          trend={stats?.trend}
        />

        <div className="dash-panel">
          <div className="dash-tabs">
            {tabConfig.map((t) => (
              <button
                key={t.key}
                className={`dash-tab ${activeTab === t.key ? "active" : ""}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <BugList loading={loading} bugs={active.data} showMeta emptyText={active.empty} />
        </div>
      </div>
    </>
  );
};

export default Dashboard;