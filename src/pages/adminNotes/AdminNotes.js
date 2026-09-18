import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import { Autocomplete, TextField } from "@mui/material";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import Loader from "../../common/Loader";
import DataService from "../../services/data.service";
import "./AdminNotes.css";

const LIMIT = 10;

const AdminNotes = () => {
  // ─── Sidebar ─────────────────────────────────────────────────────────────────
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const toggleSidebar = () => setIsSidebarOpen((p) => !p);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ─── Global loader ────────────────────────────────────────────────────────────
  const [preLoader, setPreLoader] = useState(false);

  // ─── Admins list (for the "To Admin" dropdown) ────────────────────────────────
  const [admins, setAdmins] = useState([]);

  const fetchAdmins = useCallback(() => {
    DataService.getAdminsList()
      .then((res) => {
        if (res.data.success) {
          setAdmins(res.data.data || []);
        }
      })
      .catch((err) => {
        console.error("Error fetching admins:", err);
      });
  }, []);

  // ─── All notes (sent + received) ─────────────────────────────────────────────
  // Backend returns a single array; each note has noteType: "sent" | "received"
  const [allNotes, setAllNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);

  // Paginated slices derived from allNotes
  const [sentPage, setSentPage] = useState(0);
  const [receivedPage, setReceivedPage] = useState(0);

  const sentNotes = allNotes.filter((n) => n.noteType === "sent");
  const receivedNotes = allNotes.filter((n) => n.noteType === "received");

  const sentPaged = sentNotes.slice(
    sentPage * LIMIT,
    sentPage * LIMIT + LIMIT
  );
  const receivedPaged = receivedNotes.slice(
    receivedPage * LIMIT,
    receivedPage * LIMIT + LIMIT
  );

  const fetchNotes = useCallback(() => {
    setNotesLoading(true);
    DataService.getAdminNotes()
      .then((res) => {
        if (res.data.success) {
          setAllNotes(res.data.data || []);
        }
      })
      .catch((err) => {
        console.error("Error fetching admin notes:", err);
        toast.error(
          err?.response?.data?.message || "Failed to load notes."
        );
      })
      .finally(() => setNotesLoading(false));
  }, []);

  useEffect(() => {
    document.title = "Admin Notes";
    fetchAdmins();
    fetchNotes();
  }, [fetchAdmins, fetchNotes]);

  // ─── Add Note Modal ───────────────────────────────────────────────────────────
  const [showAddModal, setShowAddModal] = useState(false);
  const [noteAdminId, setNoteAdminId] = useState(null); // selected admin object
  const [noteContent, setNoteContent] = useState("");
  const [addLoading, setAddLoading] = useState(false);

  const resetAddForm = () => {
    setNoteAdminId(null);
    setNoteContent("");
  };

  const handleOpenAddModal = () => {
    resetAddForm();
    setShowAddModal(true);
  };

  const handleAddNote = (e) => {
    e.preventDefault();

    if (!noteAdminId) {
      return toast.error("Please select an Admin to send the note to.");
    }
    if (!noteContent.trim()) {
      return toast.error("Note content cannot be empty.");
    }

    setAddLoading(true);
    setPreLoader(true);

    DataService.addAdminNote({
      adminId: noteAdminId._id,
      content: noteContent.trim(),
    })
      .then((res) => {
        if (res.data.success) {
          toast.success("Note sent successfully!");
          setShowAddModal(false);
          resetAddForm();
          setSentPage(0);
          fetchNotes(); // refresh both lists
        } else {
          toast.error(res.data.message || "Something went wrong.");
        }
      })
      .catch((err) => {
        toast.error(
          err?.response?.data?.message ||
            err.message ||
            "Something went wrong"
        );
      })
      .finally(() => {
        setAddLoading(false);
        setPreLoader(false);
      });
  };

  // ─── Pagination helpers ────────────────────────────────────────────────────────
  const renderPagination = (page, setPage, total) => {
    const totalPages = Math.ceil(total / LIMIT);
    if (total === 0) return null;
    const from = page * LIMIT + 1;
    const to = Math.min((page + 1) * LIMIT, total);

    return (
      <div className="custom-pagination">
        <button
          className="pag-btn"
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
          type="button"
          aria-label="Previous Page"
        >
          <i className="fas fa-chevron-left" />
        </button>
        <span className="pag-text">
          {from}–{to} of {total}
        </span>
        <button
          className="pag-btn"
          disabled={page + 1 >= totalPages}
          onClick={() => setPage(page + 1)}
          type="button"
          aria-label="Next Page"
        >
          <i className="fas fa-chevron-right" />
        </button>
      </div>
    );
  };

  // ─── Note card renderer ────────────────────────────────────────────────────────
  const renderNoteCard = (note, isSent) => {
    // "sent"     → toAdmin   = note.adminId   (populated)
    // "received" → fromAdmin = note.senderId  (populated)
    const person = isSent ? note?.adminId : note?.senderId;
    const adminName = person?.firstName
      ? `${person.firstName} ${person.lastName || ""}`.trim()
      : person?.userName || person?._id || "—";

    const date = note?.createdAt
      ? new Date(note.createdAt).toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
      : "—";

    return (
      <div key={note._id} className="admin-note-card">
        <div className="admin-note-card__header">
          <div className="admin-note-card__avatar">
            <i className="fas fa-user-shield" />
          </div>
          <div className="admin-note-card__meta">
            <span className="admin-note-card__label">
              {isSent ? "To:" : "From:"}
            </span>
            <span className="admin-note-card__name">{adminName}</span>
          </div>
          <div className="admin-note-card__date">{date}</div>

          {/* isRead badge for received notes */}
          {!isSent && (
            <span
              className={`admin-note-card__read-badge ${
                note.isRead ? "read" : "unread"
              }`}
            >
              {note.isRead ? "Read" : "New"}
            </span>
          )}
        </div>
        <div className="admin-note-card__body">
          <p>{note?.content || "—"}</p>
        </div>
      </div>
    );
  };

  const renderEmptyState = (message) => (
    <div className="admin-notes-empty">
      <i className="fas fa-sticky-note admin-notes-empty__icon" />
      <p>{message}</p>
    </div>
  );

  // ─── JSX ──────────────────────────────────────────────────────────────────────
  return (
    <>
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Admin Notes" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}

          <div className="admin-notes-container">
            <div className="admin-notes-topbar">
              <h3 className="colorHeadThree mb-0">Admin Notes</h3>
              <button
                id="admin-notes-add-btn"
                className="filter-btn admin-notes-add-btn"
                onClick={handleOpenAddModal}
                type="button"
              >
                <i className="fas fa-plus" />
                Add Note
              </button>
            </div>

            {/* ── Two-panel layout ── */}
            <div className="admin-notes-panels">
            {/* ══ Panel 1: My Sent Notes ══ */}
            <div className="admin-notes-panel">
              <div className="admin-notes-panel__header">
                <span className="admin-notes-panel__icon sent">
                  <i className="fas fa-paper-plane" />
                </span>
                <h2>My Notes</h2>
                <span className="admin-notes-panel__count">
                  {sentNotes.length} note{sentNotes.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="admin-notes-panel__body">
                {notesLoading ? (
                  <div className="admin-notes-spinner">
                    <div className="admin-notes-spinner__dot" />
                    <div className="admin-notes-spinner__dot" />
                    <div className="admin-notes-spinner__dot" />
                  </div>
                ) : sentPaged.length === 0 ? (
                  renderEmptyState("You haven't sent any notes yet.")
                ) : (
                  sentPaged.map((note) => renderNoteCard(note, true))
                )}
              </div>

              <div className="admin-notes-panel__footer">
                {renderPagination(sentPage, setSentPage, sentNotes.length)}
              </div>
            </div>

            {/* ══ Panel 2: Notes Received ══ */}
            <div className="admin-notes-panel">
              <div className="admin-notes-panel__header">
                <span className="admin-notes-panel__icon received">
                  <i className="fas fa-inbox" />
                </span>
                <h2>Notes Received</h2>
                <span className="admin-notes-panel__count">
                  {receivedNotes.length} note
                  {receivedNotes.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="admin-notes-panel__body">
                {notesLoading ? (
                  <div className="admin-notes-spinner">
                    <div className="admin-notes-spinner__dot" />
                    <div className="admin-notes-spinner__dot" />
                    <div className="admin-notes-spinner__dot" />
                  </div>
                ) : receivedPaged.length === 0 ? (
                  renderEmptyState("No notes received yet.")
                ) : (
                  receivedPaged.map((note) => renderNoteCard(note, false))
                )}
              </div>

              <div className="admin-notes-panel__footer">
                {renderPagination(
                  receivedPage,
                  setReceivedPage,
                  receivedNotes.length
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* ════════════════════════════════════════════════════
          Add Note Modal
      ════════════════════════════════════════════════════ */}
      <Modal
        show={showAddModal}
        onHide={() => {
          if (!addLoading) setShowAddModal(false);
        }}
        centered
        size="md"
        id="admin-notes-add-modal"
      >
        <Modal.Header>
          <div className="top-bar-flex w-100">
            <h4 className="modal-title-custom">
              <i className="fas fa-sticky-note me-2" />
              Add Admin Note
            </h4>
            <i
              className="fas fa-times modal-close-icon"
              onClick={() => {
                if (!addLoading) setShowAddModal(false);
              }}
              role="button"
              aria-label="Close modal"
            />
          </div>
        </Modal.Header>

        <form onSubmit={handleAddNote}>
          <Modal.Body>
            <div className="admin-notes-form">
              {/* Admin dropdown */}
              <div className="admin-notes-form__group">
                <label
                  htmlFor="admin-notes-admin-select"
                  className="admin-notes-form__label"
                >
                  <i className="fas fa-user-shield me-1" />
                  Select Admin
                  <span className="required-star"> *</span>
                </label>
                <Autocomplete
                  id="admin-notes-admin-select"
                  options={admins}
                  getOptionLabel={(opt) =>
                    opt?.firstName
                      ? `${opt.firstName} ${opt.lastName || ""}`.trim()
                      : opt?.userName || opt?._id || ""
                  }
                  value={noteAdminId}
                  onChange={(_, newValue) => setNoteAdminId(newValue)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="-- Select Admin --"
                      size="small"
                      variant="outlined"
                    />
                  )}
                  sx={{ background: "#fff" }}
                  isOptionEqualToValue={(o, v) => o?._id === v?._id}
                  noOptionsText="No admins found"
                />
              </div>

              {/* Note content */}
              <div className="admin-notes-form__group">
                <label
                  htmlFor="admin-notes-content"
                  className="admin-notes-form__label"
                >
                  <i className="fas fa-align-left me-1" />
                  Note
                  <span className="required-star"> *</span>
                </label>
                <textarea
                  id="admin-notes-content"
                  className="admin-notes-form__textarea"
                  rows={5}
                  placeholder="Write your note here..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  maxLength={2000}
                />
                <span className="admin-notes-form__char-count">
                  {noteContent.length} / 2000
                </span>
              </div>
            </div>
          </Modal.Body>

          <Modal.Footer>
            <button
              type="button"
              className="btn btn-secondary admin-notes-modal-btn"
              onClick={() => {
                if (!addLoading) {
                  setShowAddModal(false);
                  resetAddForm();
                }
              }}
              disabled={addLoading}
              id="admin-notes-cancel-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary admin-notes-modal-btn admin-notes-submit-btn"
              disabled={addLoading}
              id="admin-notes-submit-btn"
            >
              {addLoading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-1"
                    role="status"
                    aria-hidden="true"
                  />
                  Sending…
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane me-1" />
                  Send Note
                </>
              )}
            </button>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  );
};

export default AdminNotes;
