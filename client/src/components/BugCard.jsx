import "./BugCard.css";

const prettyStatus = (s) => {
  const v = (s || "").toLowerCase();
  if (v === "in-progress") return "In Progress";
  if (!v) return "—";
  return v.charAt(0).toUpperCase() + v.slice(1);
};

const prettyPriority = (p) => {
  const v = (p || "").toLowerCase();
  if (!v) return "—";
  return v.charAt(0).toUpperCase() + v.slice(1);
};

const statusTone = (s) => {
  const v = (s || "").toLowerCase();
  if (v === "open") return "toneGreen";
  if (v === "in-progress") return "toneAmber";
  return "toneRed";
};

const priorityTone = (p) => {
  const v = (p || "").toLowerCase();
  if (v === "low") return "toneBlue";
  if (v === "medium") return "toneAmber";
  return "toneRed";
};

const fmtTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString();
};

const BugCard = ({
  bug,
  isAdmin,
  users,
  onDelete,
  onStatusChange,
  onAssign,
  commentValue,
  onCommentChange,
  onAddComment,
  onOpenDetails,
}) => {
  const statusLabel = prettyStatus(bug.status);
  const priorityLabel = prettyPriority(bug.priority);

  const assignedTo = bug.assignedTo
    ? `${bug.assignedTo.name}${
        bug.assignedTo.email ? ` (${bug.assignedTo.email})` : ""
      }`
    : "Unassigned";

  const createdBy = bug.createdBy
    ? `${bug.createdBy.name}${
        bug.createdBy.email ? ` (${bug.createdBy.email})` : ""
      }`
    : "";

  const createdAt = fmtTime(bug.createdAt);

  return (
    <article
      className="bcCard"
      role="button"
      tabIndex={0}
      onClick={onOpenDetails}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpenDetails?.();
      }}
    >
      
      <div className="bcTop">
        <div className="bcMain">
          <h4 className="bcTitle" title={bug.title}>
            {bug.title || "Untitled bug"}
          </h4>

          
          <div className="bcMetaLine">
            <span className={`bcPill ${statusTone(bug.status)}`}>
              {statusLabel}
            </span>

            <span className={`bcPill ${priorityTone(bug.priority)}`}>
              {priorityLabel}
            </span>

            
            <span className="bcCommentsBadge">
              💬 {bug.comments?.length || 0}
            </span>

            {bug._id ? (
              <span className="bcMuted bcMono" title={bug._id}>
                #{String(bug._id).slice(-6)}
              </span>
            ) : null}

            {createdAt ? <span className="bcDot">•</span> : null}
            {createdAt ? (
              <span className="bcMuted">{createdAt}</span>
            ) : null}
          </div>

          
          {bug.description ? (
            <p className="bcDesc">{bug.description}</p>
          ) : (
            <p className="bcDesc bcDescMuted">
              No description provided.
            </p>
          )}
        </div>

        
        <div className="bcActions">
          <button
            className="bcBtn bcBtnDanger"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            title="Delete"
          >
            Delete
          </button>
        </div>
      </div>

      
      <div className="bcPeople" onClick={(e) => e.stopPropagation()}>
        <div className="bcPeopleItem">
          <span className="bcLabel">Assigned</span>
          <span className="bcValue" title={assignedTo}>
            {assignedTo}
          </span>
        </div>

        {createdBy ? (
          <div className="bcPeopleItem">
            <span className="bcLabel">Created</span>
            <span className="bcValue" title={createdBy}>
              {createdBy}
            </span>
          </div>
        ) : null}
      </div>

      
      {isAdmin ? (
        <div className="bcAdmin" onClick={(e) => e.stopPropagation()}>
          <div className="bcField">
            <label className="bcFieldLabel">Status</label>
            <select
              className="bcSelect"
              value={bug.status}
              onChange={(e) => onStatusChange(e.target.value)}
            >
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className="bcField">
            <label className="bcFieldLabel">Assign</label>
            <select
              className="bcSelect"
              value={bug.assignedTo?._id || ""}
              onChange={(e) => onAssign(e.target.value)}
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      
      <div className="bcComposer" onClick={(e) => e.stopPropagation()}>
        <input
          className="bcInput"
          type="text"
          placeholder="Add a quick comment…"
          value={commentValue}
          onChange={(e) => onCommentChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onAddComment();
          }}
        />
        <button className="bcBtn bcBtnPrimary" onClick={onAddComment}>
          Add
        </button>
      </div>
    </article>
  );
};

export default BugCard;