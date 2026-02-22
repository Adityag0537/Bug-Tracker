import { useContext, useEffect, useMemo, useState } from "react";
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
  const [activeTab, setActiveTab] = useState("recent");

  const fetchStats = async () => {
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
  };

  useEffect(() => {
    fetchStats();
  }, []);

  
  const openCount = stats?.statusStats?.find((x) => x.name === "Open")?.value ?? 0;
  const inProgCount = stats?.statusStats?.find((x) => x.name === "In Progress")?.value ?? 0;
  const closedCount = stats?.statusStats?.find((x) => x.name === "Closed")?.value ?? 0;

  const recentBugs = stats?.recentBugs || [];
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
      { key: "assigned", label: "Assigned", data: myAssigned, empty: "Nothing assigned to you" },
      { key: "created", label: "Created", data: myCreated, empty: "You haven't created any recent bugs" },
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

  return (
    <>
      <Header />

      <div className="dash-container dash-modern">
        
        <div className="dash-hero">
          <div className="dash-hero-left">
            <h2 className="dash-title">Dashboard</h2>
            <p className="dash-subtitle">
              Welcome <span className="dash-name">{user?.name}</span>
              {isAdmin ? <span className="dash-badge">Admin</span> : null}
            </p>
          </div>

          
          <div className="dash-hero-actions">
            <button
              className="dash-btn dash-btn-primary dash-btn-modern"
              onClick={() => navigate("/bugs")}
            >
              <span className="btn-icon">🐞</span>
              View Bugs
            </button>

            <button
              className="dash-btn dash-btn-ghost dash-btn-modern"
              onClick={fetchStats}
              disabled={loading}
            >
              <span className={`btn-icon ${loading ? "spin" : ""}`}>⟳</span>
              {loading ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>

       
        <div className="dash-cards">
          <StatCard title="Total Bugs" value={loading ? "…" : stats?.totalBugs ?? 0} />
          <StatCard title="Open" value={loading ? "…" : openCount} />
          <StatCard title="In Progress" value={loading ? "…" : inProgCount} />
          <StatCard title="Closed" value={loading ? "…" : closedCount} />
        </div>

        
        <div className="dash-main">
          <div className="dash-left">
            <DashboardCharts
              loading={loading}
              statusStats={stats?.statusStats || []}
              priorityStats={stats?.priorityStats || []}
              trend={stats?.trend || []}
            />
          </div>

          <div className="dash-right">
            <div className="dash-panel">
              <div className="dash-panel-header">
                <h3 className="dash-panel-title">Recent Activity</h3>
              </div>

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
        </div>
      </div>
    </>
  );
};

export default Dashboard;