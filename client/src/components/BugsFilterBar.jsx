import "./BugsFilterBar.css";

const BugsFilterBar = ({ status, onStatusChange, search, onSearchChange }) => {
  return (
    <div className="filterBar">
      <div className="filterGroup">
        <label>Status:</label>
        <select
          className="select"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="">All</option>
          <option value="open">Open</option>
          <option value="in-progress">In Progress</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <input
        className="searchInput"
        type="text"
        placeholder="Search title/description..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  );
};

export default BugsFilterBar;
