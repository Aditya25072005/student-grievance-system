import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllGrievances,
  submitGrievance,
  updateGrievance,
  deleteGrievance,
  searchGrievances,
} from "../api";

function Dashboard() {
  const navigate = useNavigate();
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingGrievance, setEditingGrievance] = useState(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Academic",
    status: "Pending",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const student = JSON.parse(localStorage.getItem("student") || "{}");

  const fetchGrievances = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await getAllGrievances();
      setGrievances(data);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    fetchGrievances();
  }, [navigate, fetchGrievances]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    navigate("/login");
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchGrievances();
      return;
    }
    try {
      setLoading(true);
      const { data } = await searchGrievances(searchTerm);
      setGrievances(data);
    } catch {
      setError("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const openCreateModal = () => {
    setEditingGrievance(null);
    setForm({ title: "", description: "", category: "Academic", status: "Pending" });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (grievance) => {
    setEditingGrievance(grievance);
    setForm({
      title: grievance.title,
      description: grievance.description,
      category: grievance.category,
      status: grievance.status,
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      if (editingGrievance) {
        await updateGrievance(editingGrievance._id, form);
        setSuccess("Grievance updated successfully!");
      } else {
        await submitGrievance(form);
        setSuccess("Grievance submitted successfully!");
      }
      setShowModal(false);
      fetchGrievances();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this grievance?")) return;
    try {
      await deleteGrievance(id);
      setSuccess("Grievance deleted successfully!");
      fetchGrievances();
    } catch {
      setError("Failed to delete grievance");
    }
  };

  const totalGrievances = grievances.length;
  const pendingCount = grievances.filter((g) => g.status === "Pending").length;
  const resolvedCount = grievances.filter((g) => g.status === "Resolved").length;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="brand-icon">📋</div>
          <span>GrievanceHub</span>
        </div>
        <div className="navbar-right">
          <span className="navbar-user">
            Hello, <strong>{student.name || "Student"}</strong>
          </span>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard">
        {/* Alerts */}
        {success && <div className="alert alert-success">✅ {success}</div>}
        {error && <div className="alert alert-error">⚠️ {error}</div>}

        {/* Header */}
        <div className="dashboard-header">
          <h2>My Grievances</h2>
          <div className="dashboard-actions">
            <button className="btn btn-primary" onClick={openCreateModal}>
              + Submit Grievance
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">📊</div>
            <div className="stat-info">
              <h3>{totalGrievances}</h3>
              <p>Total Grievances</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon amber">⏳</div>
            <div className="stat-info">
              <h3>{pendingCount}</h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">✅</div>
            <div className="stat-info">
              <h3>{resolvedCount}</h3>
              <p>Resolved</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="search-bar">
          <input
            className="form-input"
            type="text"
            placeholder="Search grievances by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            id="search-input"
          />
          <button className="btn btn-secondary" onClick={handleSearch}>
            🔍 Search
          </button>
          {searchTerm && (
            <button
              className="btn btn-secondary"
              onClick={() => {
                setSearchTerm("");
                fetchGrievances();
              }}
            >
              ✕ Clear
            </button>
          )}
        </div>

        {/* Grievance List */}
        {loading ? (
          <div className="loading-screen">
            <div className="spinner"></div>
            <p>Loading grievances...</p>
          </div>
        ) : grievances.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No grievances found</h3>
            <p>
              {searchTerm
                ? "Try a different search term"
                : "Click 'Submit Grievance' to create your first one"}
            </p>
          </div>
        ) : (
          <div className="grievance-list">
            {grievances.map((g) => (
              <div className="grievance-item" key={g._id}>
                <div className="grievance-content">
                  <h3>{g.title}</h3>
                  <p>{g.description}</p>
                  <div className="grievance-meta">
                    <span className="badge badge-category">{g.category}</span>
                    <span
                      className={`badge ${
                        g.status === "Pending"
                          ? "badge-pending"
                          : "badge-resolved"
                      }`}
                    >
                      {g.status}
                    </span>
                    <span className="badge badge-date">
                      {formatDate(g.date)}
                    </span>
                  </div>
                </div>
                <div className="grievance-actions">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEditModal(g)}
                    title="Edit"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(g._id)}
                    title="Delete"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {editingGrievance ? "Edit Grievance" : "Submit New Grievance"}
              </h2>
              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="grievance-title">
                  Title
                </label>
                <input
                  id="grievance-title"
                  className="form-input"
                  type="text"
                  name="title"
                  placeholder="Brief title for your grievance"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="grievance-description">
                  Description
                </label>
                <textarea
                  id="grievance-description"
                  className="form-textarea"
                  name="description"
                  placeholder="Describe your grievance in detail..."
                  value={form.description}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="grievance-category">
                  Category
                </label>
                <select
                  id="grievance-category"
                  className="form-select"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option value="Academic">Academic</option>
                  <option value="Hostel">Hostel</option>
                  <option value="Transport">Transport</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {editingGrievance && (
                <div className="form-group">
                  <label className="form-label" htmlFor="grievance-status">
                    Status
                  </label>
                  <select
                    id="grievance-status"
                    className="form-select"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? (
                    <span className="spinner"></span>
                  ) : editingGrievance ? (
                    "Update Grievance"
                  ) : (
                    "Submit Grievance"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
