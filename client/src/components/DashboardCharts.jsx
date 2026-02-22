import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Cell,
} from "recharts";

import "./DashboardCharts.css";

const STATUS_COLORS = {
  Open: "#22c55e",          
  "In Progress": "#f59e0b", 
  Closed: "#ef4444",        
};

const PRIORITY_COLORS = {
  Low: "#3b82f6",     
  Medium: "#f97316",  
  High: "#ef4444",   
};

const normalizeStats = (arr, keys) => {
  

  const map = {};

  (arr || []).forEach((x) => {
    if (!x || typeof x !== "object") return;

    if (x._id != null && x.count != null) {
      map[String(x._id)] = Number(x.count) || 0;
      return;
    }

    if (x.name != null && x.value != null) {
      map[String(x.name)] = Number(x.value) || 0;
      return;
    }
  });

  return keys.map((k) => {
    let val = map[k.idKey];

    if (val == null) val = map[k.label];

    if (val == null && Array.isArray(k.alias)) {
      for (const a of k.alias) {
        if (map[a] != null) {
          val = map[a];
          break;
        }
      }
    }

    return { name: k.label, value: Number(val) || 0 };
  });
};

const hasNonZero = (arr) => Array.isArray(arr) && arr.some((x) => (x?.value || 0) > 0);

const DashboardCharts = ({
  loading,
  statusMap,
  priorityMap,
  statusStats,    
  priorityStats,  
  trend,
}) => {
  const useStatusArray = Array.isArray(statusStats) && statusStats.length > 0;
  const usePriorityArray = Array.isArray(priorityStats) && priorityStats.length > 0;

  const statusData = useStatusArray
    ? normalizeStats(statusStats, [
        { idKey: "open", label: "Open", alias: ["open", "Open"] },
        {
          idKey: "in-progress",
          label: "In Progress",
          alias: ["in progress", "in_progress", "In Progress"],
        },
        { idKey: "closed", label: "Closed", alias: ["closed", "Closed"] },
      ])
    : [
        { name: "Open", value: Number(statusMap?.open) || 0 },
        { name: "In Progress", value: Number(statusMap?.["in-progress"]) || 0 },
        { name: "Closed", value: Number(statusMap?.closed) || 0 },
      ];

  const priorityData = usePriorityArray
    ? normalizeStats(priorityStats, [
        { idKey: "low", label: "Low", alias: ["low", "Low"] },
        { idKey: "medium", label: "Medium", alias: ["medium", "Medium"] },
        { idKey: "high", label: "High", alias: ["high", "High"] },
      ])
    : [
        { name: "Low", value: Number(priorityMap?.low) || 0 },
        { name: "Medium", value: Number(priorityMap?.medium) || 0 },
        { name: "High", value: Number(priorityMap?.high) || 0 },
      ];

  const safeTrend = Array.isArray(trend) ? trend : [];

  const showStatus = hasNonZero(statusData);
  const showPriority = hasNonZero(priorityData);

  if (loading) return <p className="chartsState">Loading charts...</p>;

  return (
    <div className="chartsGrid">
      {/* Status */}
      <div className="chartPanel">
        <h3 className="chartTitle">Bugs by Status</h3>

        {!showStatus ? (
          <p className="chartsState">No status data to display</p>
        ) : (
          <div className="chartBox">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                  labelLine={false}
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={`status-cell-${index}`}
                      fill={STATUS_COLORS[entry.name] || "#9ca3af"}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Priority */}
      <div className="chartPanel">
        <h3 className="chartTitle">Bugs by Priority</h3>

        {!showPriority ? (
          <p className="chartsState">No priority data to display</p>
        ) : (
          <div className="chartBox">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value">
                  {priorityData.map((entry, index) => (
                    <Cell
                      key={`priority-cell-${index}`}
                      fill={PRIORITY_COLORS[entry.name] || "#9ca3af"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Trend */}
      <div className="chartPanel chartWide">
        <h3 className="chartTitle">Bugs Created (Last 7 Days)</h3>

        {safeTrend.length === 0 ? (
          <p className="chartsState">Trend data not available</p>
        ) : (
          <div className="chartBox">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={safeTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="created"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardCharts;