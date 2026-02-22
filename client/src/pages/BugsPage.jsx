import { useEffect, useMemo, useState, useContext, useCallback } from "react";
import Header from "../components/Header";
import AddBugModal from "../components/AddBugModal";
import BugsFilterBar from "../components/BugsFilterBar";
import BugCard from "../components/BugCard";
import BugsPagination from "../components/BugsPagination";
import BugDetailsDrawer from "../components/BugDetailsDrawer";
import { AuthContext } from "../context/AuthContext";
import "./BugsPage.css";

import {
  getBugs,
  deleteBug,
  createBug,
  updateBugStatus,
  assignBug,
  addComment,
} from "../services/bugService";

import { getUsers } from "../services/userService";

const BugsPage = () => {
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === "admin";

  const [showAddModal, setShowAddModal] = useState(false);
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const limit = 6;
  const [totalPages, setTotalPages] = useState(1);

  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [users, setUsers] = useState([]);
  const [commentText, setCommentText] = useState({});

  const [selectedBug, setSelectedBug] = useState(null);

  const fetchBugs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getBugs(page, limit, status, debouncedSearch);
      setBugs(res.data.bugs || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Failed to load bugs");
    } finally {
      setLoading(false);
    }
  }, [page, limit, status, debouncedSearch]);

  const fetchUsers = useCallback(async () => {
    try {
      const data = await getUsers();
      setUsers(data || []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 450);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    fetchBugs();
  }, [fetchBugs]);

  useEffect(() => {
    if (isAdmin) fetchUsers();
  }, [isAdmin, fetchUsers]);

  const handleCreateBug = async (bugData) => {
    try {
      await createBug(bugData);
      setShowAddModal(false);
      setPage(1);
      fetchBugs();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Create bug failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bug?")) return;
    try {
      await deleteBug(id);
      if (selectedBug?._id === id) setSelectedBug(null);
      fetchBugs();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Delete failed");
    }
  };

  const handleStatusChange = async (bugId, newStatus) => {
    try {
      await updateBugStatus(bugId, newStatus);
      fetchBugs();
      if (selectedBug?._id === bugId) {
        setSelectedBug((prev) => (prev ? { ...prev, status: newStatus } : prev));
      }
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Status update failed");
    }
  };

  const handleAssign = async (bugId, userId) => {
    try {
      await assignBug(bugId, userId);
      fetchBugs();
      if (selectedBug?._id === bugId) {
        const u = users.find((x) => x._id === userId) || null;
        setSelectedBug((prev) =>
          prev ? { ...prev, assignedTo: u ? { _id: u._id, name: u.name, email: u.email } : null } : prev
        );
      }
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Assign failed");
    }
  };

  const handleAddComment = async (bugId) => {
    try {
      const text = (commentText[bugId] || "").trim();
      if (!text) return alert("Comment cannot be empty");

      await addComment(bugId, text);
      setCommentText((prev) => ({ ...prev, [bugId]: "" }));
      fetchBugs();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Failed to add comment");
    }
  };

  const subtitle = useMemo(() => {
    if (!user?.name) return "";
    return `Logged in as ${user.name}${isAdmin ? " (Admin)" : ""}`;
  }, [user?.name, isAdmin]);

  const selectedId = selectedBug?._id;

  return (
    <>
      <Header />

      <div className="bpPage">
        <div className="bpHeader">
          <div className="bpHeaderLeft">
            <h2 className="bpTitle">All Bugs</h2>
            {subtitle && <div className="bpSubtitle">{subtitle}</div>}
          </div>

          <div className="bpHeaderRight">
            <button className="bpBtn bpBtnSecondary" onClick={fetchBugs} disabled={loading}>
              <span className={`bpIcon ${loading ? "bpSpin" : ""}`}>⟳</span>
              {loading ? "Refreshing…" : "Refresh"}
            </button>

            <button className="bpBtn bpBtnPrimary" onClick={() => setShowAddModal(true)}>
              <span className="bpIcon">＋</span>
              Add Bug
            </button>
          </div>
        </div>

        <div className="bpToolbar">
          <BugsFilterBar
            status={status}
            onStatusChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
            search={search}
            onSearchChange={(val) => setSearch(val)}
          />
        </div>

        {loading ? (
          <div className="bpState">
            <div className="bpStateTitle">Loading bugs…</div>
            <div className="bpStateSub">Fetching latest results</div>
          </div>
        ) : bugs.length === 0 ? (
          <div className="bpState">
            <div className="bpStateTitle">No bugs found</div>
            <div className="bpStateSub">Try changing filters or add a new bug.</div>
            <button className="bpBtn bpBtnPrimary" onClick={() => setShowAddModal(true)}>
              <span className="bpIcon">＋</span>
              Add Bug
            </button>
          </div>
        ) : (
          <div className="bpGrid">
            {bugs.map((bug) => (
              <BugCard
                key={bug._id}
                bug={bug}
                isAdmin={isAdmin}
                users={users}
                onDelete={() => handleDelete(bug._id)}
                onStatusChange={(newStatus) => handleStatusChange(bug._id, newStatus)}
                onAssign={(userId) => handleAssign(bug._id, userId)}
                commentValue={commentText[bug._id] || ""}
                onCommentChange={(val) => setCommentText((prev) => ({ ...prev, [bug._id]: val }))}
                onAddComment={() => handleAddComment(bug._id)}
                onOpenDetails={() => setSelectedBug(bug)}
              />
            ))}
          </div>
        )}

        <div className="bpFooter">
          <BugsPagination
            page={page}
            totalPages={totalPages}
            onPrev={() => setPage((prev) => Math.max(prev - 1, 1))}
            onNext={() => setPage((prev) => Math.min(prev + 1, totalPages))}
          />
        </div>
      </div>

      <BugDetailsDrawer
        open={!!selectedBug}
        bug={selectedBug}
        isAdmin={isAdmin}
        users={users}
        onClose={() => setSelectedBug(null)}
        onDelete={() => (selectedId ? handleDelete(selectedId) : null)}
        onStatusChange={(v) => (selectedId ? handleStatusChange(selectedId, v) : null)}
        onAssign={(uid) => (selectedId ? handleAssign(selectedId, uid) : null)}
        commentValue={selectedId ? commentText[selectedId] || "" : ""}
        onCommentChange={(val) =>
          selectedId ? setCommentText((prev) => ({ ...prev, [selectedId]: val })) : null
        }
        onAddComment={() => (selectedId ? handleAddComment(selectedId) : null)}
      />

      <AddBugModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreate={handleCreateBug}
      />
    </>
  );
};

export default BugsPage;