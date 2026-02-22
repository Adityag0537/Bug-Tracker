import { useState } from "react";
import "./AddBugModal.css";

const AddBugModal = ({ open, onClose, onCreate }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const t = title.trim();
    const d = description.trim();

    if (!t || !d) {
      setError("Title and description are required");
      return;
    }

    try {
      await onCreate({ title: t, description: d, priority });
      setTitle("");
      setDescription("");
      setPriority("medium");
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create bug");
    }
  };

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalCard" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h3 className="modalTitle">Add Bug</h3>
          <button className="iconBtn" onClick={onClose} type="button">
            ✕
          </button>
        </div>

        {error && <p className="errorText">{error}</p>}

        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label className="label">Title</label>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label">Description</label>
            <textarea
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label">Priority</label>
            <select
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="actions">
            <button className="btn btnPrimary" type="submit">
              Create
            </button>
            <button className="btn" type="button" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBugModal;
