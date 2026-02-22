import { useEffect, useMemo, useState, useContext } from "react";
import Header from "../components/Header";
import AddBugModal from "../components/AddBugModal";
import BugsFilterBar from "../components/BugsFilterBar";
import BugCard from "../components/BugCard";
import BugsPagination from "../components/BugsPagination";
import BugDetailsDrawer from "../components/BugDetailsDrawer";
import BugCardSkeleton from "../components/BugCardSkeleton";
import { AuthContext } from "../context/AuthContext";
import "./BugsPage.css";

import toast, { Toaster } from "react-hot-toast";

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

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedBug, setSelectedBug] = useState(null);

  const openDrawer = (bug) => {
    setSelectedBug(bug);
    setDrawerOpen(true);
  };

  const closeDrawer = () => setDrawerOpen(false);

  const fetchBugs = async (showToast = false) => {
    setLoading(true);
    try {
      const p = getBugs(page, limit, status, debouncedSearch);

      if (showToast) {
        const res = await toast.promise(p, {
          loading: "Loading bugs…",
          success: "Loaded",
          error: "Failed to load bugs",
        });
        setBugs(res.data.bugs || []);
        setTotalPages(res.data.totalPages || 1);
      } else {
        const res = await p;
        setBugs(res.data.bugs || []);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Failed to load bugs");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const p = getUsers();
      const data = await toast.promise(p, {
        loading: "Loading users…",
        success: "Users loaded",
        error: "Failed to load users",
      });
      setUsers(data || []);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Failed to load users");
    }
  };

 
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 450);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    fetchBugs(false);
    
  }, [page, status, debouncedSearch]);

  useEffect(() => {
    if (isAdmin) fetchUsers();
   
  }, [isAdmin]);

  
  useEffect(() => {
    if (!selectedBug?._id) return;
    const updated = bugs.find((b) => b._id === selectedBug._id);
    if (updated) setSelectedBug(updated);
  }, [bugs, selectedBug?._id]);

  const handleCreateBug = async (bugData) => {
    try {
      const p = createBug(bugData);
      await toast.promise(p, {
        loading: "Creating bug…",
        success: "Bug created",
        error: "Create failed",
      });
      setShowAddModal(false);
      setPage(1);
      fetchBugs(false);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Create bug failed");
    }
  };

  
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bug?")) return;

    const prev = bugs;
    setBugs((arr) => arr.filter((b) => b._id !== id));
    if (selectedBug?._id === id) closeDrawer();

    try {
      const p = deleteBug(id);
      await toast.promise(p, {
        loading: "Deleting…",
        success: "Deleted",
        error: "Delete failed",
      });
      fetchBugs(false);
    } catch (err) {
      console.error(err);
      setBugs(prev);
      toast.error(err?.response?.data?.message || "Delete failed");
    }
  };

  
  const handleStatusChange = async (bugId, newStatus) => {
    const prev = bugs;
    setBugs((arr) => arr.map((b) => (b._id === bugId ? { ...b, status: newStatus } : b)));

    try {
      const p = updateBugStatus(bugId, newStatus);
      await toast.promise(p, {
        loading: "Updating status…",
        success: "Status updated",
        error: "Status update failed",
      });
      fetchBugs(false);
    } catch (err) {
      console.error(err);
      setBugs(prev);
      toast.error(err?.response?.data?.message || "Status update failed");
    }
  };

  
  const handleAssign = async (bugId, userId) => {
    const prev = bugs;
    const assignedUser = users.find((u) => u._id === userId) || null;

    setBugs((arr) =>
      arr.map((b) =>
        b._id === bugId ? { ...b, assignedTo: assignedUser ? { ...assignedUser } : null } : b
      )
    );

    try {
      const p = assignBug(bugId, userId);
      await toast.promise(p, {
        loading: "Assigning…",
        success: "Assigned",
        error: "Assign failed",
      });
      fetchBugs(false);
    } catch (err) {
      console.error(err);
      setBugs(prev);
      toast.error(err?.response?.data?.message || "Assign failed");
    }
  };

 
  const handleAddComment = async (bugId) => {
    const text = (commentText[bugId] || "").trim();
    if (!text) return toast.error("Comment cannot be empty");

    const prev = bugs;
    const fakeComment = {
      _id: `temp-${Date.now()}`,
      text,
      createdAt: new Date().toISOString(),
      user: { name: user?.name || "You" },
    };

    setCommentText((p) => ({ ...p, [bugId]: "" }));
    setBugs((arr) =>
      arr.map((b) =>
        b._id === bugId ? { ...b, comments: [...(b.comments || []), fakeComment] } : b
      )
    );

    try {
      const p = addComment(bugId, text);
      await toast.promise(p, {
        loading: "Adding comment…",
        success: "Comment added",
        error: "Failed to add comment",
      });
      fetchBugs(false);
    } catch (err) {
      console.error(err);
      setBugs(prev);
      toast.error(err?.response?.data?.message || "Failed to add comment");
    }
  };

  const subtitle = useMemo(() => {
    if (!user?.name) return "";
    return `Logged in as ${user.name}${isAdmin ? " (Admin)" : ""}`;
  }, [user?.name, isAdmin]);

  return (
    <>
      <Header />
      <Toaster position="top-right" toastOptions={{ duration: 2200 }} />

      <div className="bpPage">
        <div className="bpHeader">
          <div className="bpHeaderLeft">
            <h2 className="bpTitle">All Bugs</h2>
            {subtitle && <div className="bpSubtitle">{subtitle}</div>}
          </div>

          <div className="bpHeaderRight">
            <button
              className="bpBtn bpBtnSecondary"
              onClick={() => fetchBugs(true)}
              disabled={loading}
            >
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
          <div className="bpGrid">
            {Array.from({ length: limit }).map((_, i) => (
              <BugCardSkeleton key={i} />
            ))}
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
                onCommentChange={(val) =>
                  setCommentText((prev) => ({ ...prev, [bug._id]: val }))
                }
                onAddComment={() => handleAddComment(bug._id)}
                onOpenDetails={() => openDrawer(bug)}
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

      <AddBugModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreate={handleCreateBug}
      />

      <BugDetailsDrawer
        open={drawerOpen}
        bug={selectedBug}
        isAdmin={isAdmin}
        users={users}
        onClose={closeDrawer}
        onDelete={() => selectedBug?._id && handleDelete(selectedBug._id)}
        onStatusChange={(val) => selectedBug?._id && handleStatusChange(selectedBug._id, val)}
        onAssign={(uid) => selectedBug?._id && handleAssign(selectedBug._id, uid)}
        commentValue={selectedBug?._id ? commentText[selectedBug._id] || "" : ""}
        onCommentChange={(val) => {
          if (!selectedBug?._id) return;
          setCommentText((prev) => ({ ...prev, [selectedBug._id]: val }));
        }}
        onAddComment={() => selectedBug?._id && handleAddComment(selectedBug._id)}
      />
    </>
  );
};

export default BugsPage;