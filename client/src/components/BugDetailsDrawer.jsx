import "./BugDetailsDrawer.css";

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

const fmtTime = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
};

const BugDetailsDrawer = ({
  open,
  bug,
  isAdmin,
  users,
  onClose,
  onDelete,
  onStatusChange,
  onAssign,
  commentValue,
  onCommentChange,
  onAddComment,
}) => {
  if (!open) return null;

  const safeUsers = Array.isArray(users) ? users : [];

  return (
    <div
      className="bdOverlay"
      onClick={() => onClose?.()}
      role="dialog"
      aria-modal="true"
    >
      <div className="bdDrawer" onClick={(e) => e.stopPropagation()}>
        <div className="bdHeader">
          <div>
            <div className="bdTitle">{bug?.title || "Bug Details"}</div>
            <div className="bdSub">
              <span
                className={`bdChip bdStatus bdStatus--${String(
                  bug?.status || "open"
                )
                  .toLowerCase()
                  .replace(/\s+/g, "-")
                  .replace(/_/g, "-")}`}
              >
                {prettyStatus(bug?.status)}
              </span>

              <span
                className={`bdChip bdPriority bdPriority--${String(
                  bug?.priority || ""
                )
                  .toLowerCase()
                  .replace(/\s+/g, "-")
                  .replace(/_/g, "-")}`}
              >
                {prettyPriority(bug?.priority)}
              </span>

              {bug?._id ? (
                <span className="bdMono" title={bug._id}>
                  #{String(bug._id).slice(-6)}
                </span>
              ) : null}
            </div>
          </div>

          <div className="bdHeaderRight">
            <button
              className="bdBtn bdBtnDanger"
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.();
              }}
            >
              Delete
            </button>
            <button
              className="bdBtn bdBtnGhost"
              onClick={(e) => {
                e.stopPropagation();
                onClose?.();
              }}
            >
              Close
            </button>
          </div>
        </div>

        <div className="bdBody">
          <div className="bdSection">
            <div className="bdSectionTitle">Description</div>
            <div className="bdText">
              {bug?.description || "No description provided."}
            </div>
          </div>

          <div className="bdSection bdGrid2">
            <div className="bdInfo">
              <div className="bdLabel">Created</div>
              <div className="bdValue">{fmtTime(bug?.createdAt)}</div>
            </div>

            <div className="bdInfo">
              <div className="bdLabel">Assigned</div>
              <div className="bdValue">
                {bug?.assignedTo
                  ? `${bug.assignedTo.name} (${bug.assignedTo.email})`
                  : "Unassigned"}
              </div>
            </div>
          </div>

          {isAdmin ? (
            <div className="bdSection">
              <div className="bdSectionTitle">Admin Controls</div>

              <div className="bdAdminRow">
                <div className="bdField">
                  <label className="bdLabel">Status</label>
                  <select
                    className="bdSelect"
                    value={bug?.status || "open"}
                    onChange={(e) => onStatusChange?.(e.target.value)}
                  >
                    <option value="open">Open</option>
                    <option value="in-progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div className="bdField">
                  <label className="bdLabel">Assign</label>
                  <select
                    className="bdSelect"
                    value={bug?.assignedTo?._id || ""}
                    onChange={(e) => onAssign?.(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {safeUsers.map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ) : null}

          <div className="bdSection">
            <div className="bdSectionTitle">Add Comment</div>
            <div className="bdComposer">
              <input
                className="bdInput"
                placeholder="Write a comment…"
                value={commentValue || ""}
                onChange={(e) => onCommentChange?.(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onAddComment?.();
                }}
              />
              <button
                className="bdBtn bdBtnPrimary"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddComment?.();
                }}
              >
                Add
              </button>
            </div>
          </div>

          <div className="bdSection">
            <div className="bdSectionTitle">
              Comments{" "}
              <span className="bdCount">{bug?.comments?.length || 0}</span>
            </div>

            {bug?.comments && bug.comments.length > 0 ? (
              <div className="bdThread">
                {bug.comments.map((c) => (
                  <div key={c._id} className="bdComment">
                    <div className="bdCommentTop">
                      <span className="bdAuthor">{c.user?.name || "Unknown"}</span>
                      <span className="bdDot">•</span>
                      <span className="bdMuted">{fmtTime(c.createdAt)}</span>
                    </div>
                    <div className="bdCommentBody">{c.text}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bdEmpty">No comments yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BugDetailsDrawer;