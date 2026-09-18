import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import TopBar from "../../../sections/TopBar";
import Sidebar from "../../../sections/Sidebar";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import Spinner from "../../../sections/Spinner";
import { Modal } from "react-bootstrap";
import html2pdf from "html2pdf.js";
import "../../../customCss/ManageOfficers.css";
import "./SiteMemos.css";

const SiteMemosList = () => {
  const navigate = useNavigate();
  const { siteId } = useParams();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [siteName, setSiteName] = useState("");
  const [memos, setMemos] = useState([]);

  // Delete modal state
  const [memoToDelete, setMemoToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Signatures modal state
  const [signaturesModalOpen, setSignaturesModalOpen] = useState(false);
  const [selectedMemoForSignatures, setSelectedMemoForSignatures] = useState(null);

  // PDF loading state per memo ID
  const [pdfLoadingId, setPdfLoadingId] = useState(null);

  useEffect(() => {
    document.title = "Site Memos || Officer Apps";
    window.scrollTo(0, 0);

    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();

    if (siteId) {
      loadSiteAndMemos();
    }

    return () => window.removeEventListener("resize", handleResize);
  }, [siteId]);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const loadSiteAndMemos = async () => {
    setLoading(true);
    try {
      // 1. Fetch site name
      const siteRes = await DataService.getSitesById(siteId);
      const siteData = siteRes.data?.data || siteRes.data;
      if (siteData) {
        setSiteName(siteData.siteName || "Site");
      }

      // 2. Fetch memos for this site
      try {
        const memosRes = await DataService.getSiteMemoContentBySite(siteId);
        const list = memosRes.data?.data || [];
        setMemos(Array.isArray(list) ? list : []);
      } catch (memoErr) {
        // Backend returns 404 when no memos exist yet for this site
        if (memoErr.response?.status === 404) {
          setMemos([]);
        } else {
          console.error("Error fetching site memos:", memoErr);
          toast.error("Failed to load site memos");
        }
      }
    } catch (err) {
      console.error("Error loading site details:", err);
      toast.error("Failed to load site information");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!memoToDelete) return;
    setDeleteLoading(true);
    try {
      await DataService.deleteSiteMemoContent(memoToDelete._id);
      toast.success("Memo deleted successfully");
      setMemos((prev) => prev.filter((m) => m._id !== memoToDelete._id));
      setMemoToDelete(null);
    } catch (err) {
      console.error("Error deleting memo:", err);
      toast.error(err.response?.data?.message || "Failed to delete memo");
    } finally {
      setDeleteLoading(false);
    }
  };

  const downloadMemoPdf = (memo, index) => {
    if (!memo?.memoContent) return;
    setPdfLoadingId(memo._id);

    const pdfHtml = `
      <div style="width: 100%; margin: 0; padding: 0; font-family: Helvetica, Arial, sans-serif; position: relative;">
        <style>
          * { box-sizing: border-box; }
          .pdf-content { width: 100%; }
          p, h1, h2, h3, h4, h5, h6, li, tr, blockquote {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          p { margin-bottom: 8px; }
          table { border-collapse: collapse; width: 100%; margin-bottom: 1rem; }
          th, td { border: 1px solid #dee2e6; padding: 8px; vertical-align: top; word-break: break-word; }
          ul, ol { padding-left: 20px; margin-bottom: 1rem; }
          .text-primary { color: #007bff; }
          img { max-width: 100%; height: auto; }
        </style>
        <div class="pdf-content">
          ${memo.memoContent}
        </div>
      </div>
    `;

    const opt = {
      margin: [0.5, 0.5],
      filename: `Memo_${index + 1}_${siteName || "Site"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        scrollY: 0,
        windowWidth: 800,
      },
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"] },
    };

    html2pdf()
      .set(opt)
      .from(pdfHtml)
      .save()
      .then(() => setPdfLoadingId(null))
      .catch((e) => {
        console.error("PDF generation failed:", e);
        toast.error("Failed to generate PDF");
        setPdfLoadingId(null);
      });
  };

  const getCleanSnippet = (html, length = 180) => {
    if (!html) return "No content";
    const div = document.createElement("div");
    div.innerHTML = html;
    const text = div.textContent || div.innerText || "";
    return text.length > length ? text.substring(0, length) + "..." : text;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div
      className={`main_layout ${
        isSidebarOpen ? "sidebar-open" : "sidebar-closed"
      }`}
    >
      <Sidebar isSidebarOpen={isSidebarOpen} />
      <div className="innerRight">
        <TopBar
          title="Site Memos"
          menu="Setup"
          toggleSidebar={toggleSidebar}
        />

        <div className="officersSec">
          {/* Header Bar */}
          <div className="site-memo-list-header">
            <div>
              <div className="site-memo-list-header__title-area">
                <button
                  className="site-memo-btn site-memo-btn-secondary"
                  onClick={() => navigate("/sites")}
                  title="Back to Sites"
                >
                  <i className="fas fa-arrow-left" />
                  <span>Back</span>
                </button>
                <h3 className="site-memo-list-header__title">
                  {siteName ? `Memos — ${siteName}` : "Site Memos"}
                </h3>
              </div>
              <p className="text-muted small mt-1 mb-0">
                Manage multiple memos, rich text notices, and view officer acknowledgements for this site.
              </p>
            </div>

            <div>
              <Link
                to={`/sites/${siteId}/memos/new`}
                className="site-memo-btn site-memo-btn-primary"
              >
                <i className="fas fa-plus" />
                <span>Add Memo</span>
              </Link>
            </div>
          </div>

          {/* Body Content */}
          {loading ? (
            <div
              style={{
                minHeight: "350px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Spinner />
            </div>
          ) : memos.length === 0 ? (
            <div className="bg-white p-5 rounded shadow-sm text-center border">
              <div
                style={{
                  width: "70px",
                  height: "70px",
                  borderRadius: "50%",
                  backgroundColor: "#fff4ec",
                  color: "#ef671a",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "30px",
                  marginBottom: "16px",
                }}
              >
                <i className="fas fa-sticky-note" />
              </div>
              <h5 className="fw-bold mb-2">No Memos Added Yet</h5>
              <p className="text-muted mb-4" style={{ maxWidth: "450px", margin: "0 auto" }}>
                This site does not have any memos yet. Click the button below to compose a new rich text memo.
              </p>
              <Link
                to={`/sites/${siteId}/memos/new`}
                className="site-memo-btn site-memo-btn-primary"
              >
                <i className="fas fa-plus" />
                <span>Add First Memo</span>
              </Link>
            </div>
          ) : (
            <div className="row g-3">
              {memos.map((memo, idx) => {
                const signaturesCount = memo.signatures?.length || 0;
                return (
                  <div className="col-12 col-lg-6" key={memo._id}>
                    <div className="site-memo-card h-100">
                      {/* Card Header */}
                      <div className="site-memo-card__header">
                        <div className="d-flex align-items-center gap-2">
                          <span className="site-memo-card__icon">
                            <i className="fas fa-file-alt" />
                          </span>
                          <div>
                            <h6 className="mb-0 fw-bold text-dark">
                              Memo #{idx + 1}
                            </h6>
                            <span className="text-muted" style={{ fontSize: "11px" }}>
                              Created: {formatDate(memo.createdAt)}
                            </span>
                          </div>
                        </div>

                        {/* Signatures badge */}
                        <button
                          type="button"
                          className={`site-memo-sig-badge ${signaturesCount > 0 ? "signed" : ""}`}
                          onClick={() => {
                            setSelectedMemoForSignatures(memo);
                            setSignaturesModalOpen(true);
                          }}
                          title="View officer signatures"
                        >
                          <i className="fas fa-signature" />
                          <span>{signaturesCount} Signed</span>
                        </button>
                      </div>

                      {/* Card Body / Preview */}
                      <div className="site-memo-card__body">
                        <div className="site-memo-card__snippet">
                          {getCleanSnippet(memo.memoContent, 220)}
                        </div>

                        {memo.updatedAt && memo.updatedAt !== memo.createdAt && (
                          <div className="mt-2 text-muted" style={{ fontSize: "11px" }}>
                            <i className="fas fa-clock me-1" />
                            Updated: {formatDate(memo.updatedAt)}
                          </div>
                        )}
                      </div>

                      {/* Card Footer / Actions */}
                      <div className="site-memo-card__footer">
                        <div className="d-flex align-items-center gap-2">
                          <Link
                            to={`/sites/${siteId}/memos/${memo._id}/edit`}
                            className="site-memo-btn site-memo-btn-edit"
                          >
                            <i className="far fa-edit" />
                            <span>Edit</span>
                          </Link>

                          <button
                            type="button"
                            className="site-memo-btn site-memo-btn-pdf"
                            onClick={() => downloadMemoPdf(memo, idx)}
                            disabled={pdfLoadingId === memo._id}
                          >
                            {pdfLoadingId === memo._id ? (
                              <Spinner />
                            ) : (
                              <>
                                <i className="fas fa-file-pdf" />
                                <span>PDF</span>
                              </>
                            )}
                          </button>
                        </div>

                        <button
                          type="button"
                          className="site-memo-btn site-memo-btn-delete"
                          onClick={() => setMemoToDelete(memo)}
                        >
                          <i className="far fa-trash-alt" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Signatures Modal ── */}
      <Modal
        show={signaturesModalOpen}
        onHide={() => {
          setSignaturesModalOpen(false);
          setSelectedMemoForSignatures(null);
        }}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title style={{ fontSize: "16px", fontWeight: "bold" }}>
            <i className="fas fa-signature text-success me-2" />
            Officer Signatures
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {!selectedMemoForSignatures?.signatures ||
          selectedMemoForSignatures.signatures.length === 0 ? (
            <div className="text-center py-4 text-muted">
              <i className="fas fa-info-circle fa-2x mb-2" />
              <p className="mb-0">No officers have signed this memo yet.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Officer Name</th>
                    <th>Email</th>
                    <th>Signed At</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedMemoForSignatures.signatures.map((sig, i) => {
                    const officer = sig.officerId;
                    const name = officer
                      ? `${officer.firstName || ""} ${officer.lastName || ""}`.trim() || "—"
                      : "—";
                    return (
                      <tr key={sig._id || i}>
                        <td>{i + 1}</td>
                        <td className="fw-semibold">{name}</td>
                        <td>{officer?.emailAddress || "—"}</td>
                        <td>{formatDate(sig.signedAt)}</td>
                        <td>
                          <span className="badge bg-success">Signed</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="site-memo-btn site-memo-btn-secondary"
            onClick={() => {
              setSignaturesModalOpen(false);
              setSelectedMemoForSignatures(null);
            }}
          >
            <span>Close</span>
          </button>
        </Modal.Footer>
      </Modal>

      {/* ── Delete Confirmation Modal ── */}
      <Modal
        show={Boolean(memoToDelete)}
        onHide={() => !deleteLoading && setMemoToDelete(null)}
        centered
        size="sm"
      >
        <Modal.Header closeButton={!deleteLoading}>
          <Modal.Title style={{ fontSize: "16px", fontWeight: "bold", color: "#dc3545" }}>
            <i className="fas fa-exclamation-triangle me-2" />
            Confirm Deletion
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-0" style={{ fontSize: "14px" }}>
            Are you sure you want to delete this memo? Any associated officer signatures will also be removed. This action cannot be undone.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="site-memo-btn site-memo-btn-secondary"
            onClick={() => setMemoToDelete(null)}
            disabled={deleteLoading}
          >
            <span>Cancel</span>
          </button>
          <button
            type="button"
            className="site-memo-btn site-memo-btn-delete"
            onClick={handleDeleteConfirm}
            disabled={deleteLoading}
          >
            {deleteLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <i className="fas fa-trash-alt" />
                <span>Delete</span>
              </>
            )}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default SiteMemosList;
