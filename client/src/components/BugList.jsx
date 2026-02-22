import "./BugList.css";

const BugList = ({ loading, bugs, emptyText, showMeta }) => {
  if (loading) return <p className="buglist-empty">Loading…</p>;
  if (!bugs || bugs.length === 0) return <p className="buglist-empty">{emptyText}</p>;

  return (
    <div className="buglist">
      {bugs.map((b) => (
        <div key={b._id} className="bugrow">
          <div className="bugrow-left">
            <div className="bugrow-title">{b.title}</div>

            {showMeta && (
              <div className="bugrow-meta">
                <span>Status: {b.status}</span>
                <span>•</span>
                <span>Priority: {b.priority}</span>
                <span>•</span>
                <span>Assigned: {b.assignedTo ? b.assignedTo.name : "None"}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default BugList;
