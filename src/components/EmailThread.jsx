import React, { useState, useEffect, useCallback } from "react";
import { Modal } from "react-bootstrap";
import DataService from "../services/data.service";
import SendEmailModal from "./SendEmailModal";
import moment from "moment";

// ─── SVG Icons ────────────────────────────────────────────────────────────────

const IconMail = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const IconSend = ({ size = 15, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const IconCheck = ({ size = 11, color = "#166534" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const IconPaperclip = ({ size = 13, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);

const IconFileDoc = ({ size = 24, color = "#2196F3" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);


const IconFilePdf = ({ size = 24, color = "#F44336" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <path d="M9 13h1a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H9v-3z" />
    <path d="M13 13h2M13 16h2M13 13v3" />
  </svg>
);

const IconFileXls = ({ size = 24, color = "#388E3C" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="9" y1="13" x2="15" y2="17" />
    <line x1="15" y1="13" x2="9" y2="17" />
  </svg>
);

const IconFile = ({ size = 24, color = "#9C27B0" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const IconInbox = ({ size = 11, color = "#475569" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

const IconReply = ({ size = 13, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 17 4 12 9 7" />
    <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
  </svg>
);

const IconRefresh = ({ size = 14, color = "currentColor", ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M21.5 2v6h-6" />
    <path d="M21.34 15.57a10 10 0 1 1-.57-8.38l.73-2.73" />
  </svg>
);

// ─── Attachment Icon Resolver ─────────────────────────────────────────────────

const getAttachmentIconInfo = (contentType = "", name = "") => {
  if (contentType.startsWith("image/"))                                                                  return { isImage: true,  color: "#4CAF50" };
  if (contentType.includes("pdf"))                                                                       return { isImage: false, color: "#F44336", type: "pdf" };
  if (contentType.includes("word") || name.match(/\.docx?$/i))                                          return { isImage: false, color: "#2196F3", type: "doc" };
  if (contentType.includes("sheet") || contentType.includes("excel") || name.match(/\.(xlsx?|csv)$/i)) return { isImage: false, color: "#388E3C", type: "xls" };
  return                                                                                                      { isImage: false, color: "#9C27B0", type: "file" };
};

const AttachmentFileIcon = ({ type, color, size = 24 }) => {
  if (type === "pdf")  return <IconFilePdf size={size} color={color} />;
  if (type === "doc")  return <IconFileDoc size={size} color={color} />;
  if (type === "xls")  return <IconFileXls size={size} color={color} />;
  return                      <IconFile    size={size} color={color} />;
};

const getBodySnippet = (htmlOrText) => {
  if (!htmlOrText) return "";
  const stripped = htmlOrText.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return stripped.length > 80 ? stripped.substring(0, 80) + "..." : stripped;
};

// ─── Component ────────────────────────────────────────────────────────────────

const EmailThread = ({ contextId, contextModel, recipientEmail, show, onHide, notificationLinkType, disableAutoOpen }) => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showThreadModalInternal, setShowThreadModalInternal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [expandedIds, setExpandedIds] = useState({});
  const [replyConfig, setReplyConfig] = useState(null);

  // Dual-mode compatibility resolution
  const isControlled = typeof show === "boolean";
  const isModalVisible = isControlled ? show : showThreadModalInternal;
  const closeModal = isControlled ? onHide : () => setShowThreadModalInternal(false);
  const openModal = isControlled ? () => {} : () => setShowThreadModalInternal(true);

  const fetchEmails = useCallback(() => {
    if (!contextId) return;
    setLoading(true);
    const apiCall = (contextModel === "EmailThread" || contextModel === "Individual")
      ? DataService.getEmailsByThreadId(contextId)
      : DataService.getOfficerEmailsByContextId(contextId);

    apiCall
      .then((res) => { if (res.data.success) setEmails(res.data.data || []); })
      .catch((err) => console.error("Error fetching email thread", err))
      .finally(() => setLoading(false));
  }, [contextId, contextModel]);

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails, isModalVisible]);

  useEffect(() => {
    if (!isControlled && !disableAutoOpen) {
      const queryParams = new URLSearchParams(window.location.search);
      const openId = queryParams.get("open");
      if (openId && openId === contextId) {
        setShowThreadModalInternal(true);
      }
    }
  }, [contextId, isControlled, disableAutoOpen]);

  // Default expand only the latest email
  useEffect(() => {
    if (emails && emails.length > 0) {
      const sorted = [...emails].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      const latest = sorted[sorted.length - 1];
      if (latest && latest._id) {
        setExpandedIds((prev) => ({ ...prev, [latest._id]: true }));
      }
    }
  }, [emails]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOpenReply = (lastEmail) => {
    let to = recipientEmail;
    if (lastEmail.direction === "inbound") {
      const match = lastEmail.from.match(/<([^>]+)>/);
      to = match ? match[1] : lastEmail.from;
    } else if (!to) {
      to = Array.isArray(lastEmail.to) ? lastEmail.to[0] : lastEmail.to;
    }

    setReplyConfig({
      to,
      subject: lastEmail.subject,
      threadId: lastEmail.thread || lastEmail.threadId,
      inReplyTo: lastEmail.messageId,
      references: [
        ...(Array.isArray(lastEmail.references) ? lastEmail.references : []),
        lastEmail.messageId
      ].filter(Boolean),
    });
    setShowSendModal(true);
  };

  const sortedEmails = [...emails].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  return (
    <>
      <style>{`
        .et-trigger-container { margin: 15px 0; }
        .et-trigger-btn { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 12px 16px; border-radius: 12px; border: none; background: linear-gradient(135deg, #084E8A 0%, #0d6efd 100%); color: #fff !important; font-weight: 700; font-size: 13.5px; cursor: pointer; transition: all 0.2s ease-in-out; box-shadow: 0 4px 12px rgba(8,78,138,0.2); }
        .et-trigger-btn span { color: #fff !important; }
        .et-trigger-btn span.et-trigger-badge { color: #084E8A !important; }
        .et-trigger-btn:hover { background: linear-gradient(135deg, #07457a 0%, #0b62e3 100%); transform: translateY(-1.5px); box-shadow: 0 6px 16px rgba(8,78,138,0.3); }
        .et-trigger-badge { background: #fff; color: #084E8A !important; font-size: 10px; font-weight: 850; padding: 2px 7px; border-radius: 10px; margin-left: 2px; }
        
        .et-thread-modal .modal-content { border-radius: 20px; border: none; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); overflow: hidden; background: #f8fafc; }
        .et-thread-modal .modal-header { background: linear-gradient(135deg, #084E8A 0%, #0d6efd 100%); padding: 18px 26px; border: none; color: #fff; }
        .et-thread-modal .modal-header .btn-close { filter: invert(1) grayscale(100%) brightness(200%); }
        .et-thread-modal .modal-footer { border-top: 1.5px solid #e2e8f0; padding: 14px 26px; background: #fff; }
        
        .et-modal-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 0; color: #64748b; gap: 12px; }
        .et-spinner { width: 32px; height: 32px; border: 3px solid #cbd5e1; border-top-color: #084E8A; border-radius: 50%; animation: et-spin 0.8s linear infinite; }
        
        .et-empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 60px 20px; }
        .et-empty-icon { width: 80px; height: 80px; border-radius: 50%; background: #f1f5f9; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; border: 1.5px dashed #cbd5e1; }
        .et-empty-state h5 { font-weight: 700; color: #1e293b; margin-bottom: 6px; }
        .et-empty-state p { font-size: 13.5px; color: #64748b; max-width: 340px; margin-bottom: 22px; }
        
        .et-thread-tip { display: flex; align-items: center; background: rgba(8,78,138,0.04); border: 1px solid rgba(8,78,138,0.1); padding: 8px 14px; border-radius: 8px; font-size: 12px; color: #475569; font-weight: 600; margin-bottom: 16px; }
        
        .et-thread-container { display: flex; flex-direction: column; gap: 16px; padding: 4px 0 4px 32px; position: relative; }
        .et-thread-container::before { content: ''; position: absolute; left: 11px; top: 12px; bottom: 12px; width: 2px; background: #cbd5e1; }
        
        .et-timeline-badge { position: absolute; left: -32px; top: 22px; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.08); z-index: 2; border: 2.5px solid #fff; }
        .et-timeline-badge.outbound { background: linear-gradient(135deg, #084E8A 0%, #0d6efd 100%); }
        .et-timeline-badge.inbound { background: #64748b; }
        
        .et-card { background: #fff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 16px; position: relative; box-shadow: 0 1px 3px rgba(0,0,0,0.02); transition: transform 0.15s, box-shadow 0.15s; }
        .et-card:hover { box-shadow: 0 4px 10px rgba(0,0,0,0.04); }
        .et-card::before { content: ''; position: absolute; left: -1.5px; top: 0; bottom: 0; width: 4.5px; border-radius: 12px 0 0 12px; }
        
        .et-card.outbound { background: linear-gradient(to right, #f4f9fc, #ebf5fa); border-color: #bae6fd; }
        .et-card.outbound::before { background: linear-gradient(180deg, #084E8A, #0d6efd); }
        .et-card.inbound { background: #ffffff; border-color: #e2e8f0; }
        .et-card.inbound::before { background: #64748b; }
        
        .et-card-header { display: flex; justify-content: space-between; align-items: flex-start; }
        .et-card-header-clickable { cursor: pointer; }
        .et-badge-sent { background: #dcfce7; color: #166534; font-size: 9.5px; font-weight: 700; padding: 2.5px 8px; border-radius: 20px; border: 1px solid #bbf7d0; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 4px; }
        .et-badge-inbound { background: #f1f5f9; color: #475569; font-size: 9.5px; font-weight: 700; padding: 2.5px 8px; border-radius: 20px; border: 1px solid #cbd5e1; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 4px; }
        
        .et-timestamp { font-size: 11px; color: #94a3b8; margin-top: 4px; }
        .et-meta-row { display: flex; gap: 6px; margin-bottom: 2px; align-items: flex-start; line-height: 1.3; }
        .et-meta-label { font-size: 11px; font-weight: 700; color: #64748b; min-width: 52px; text-transform: uppercase; }
        .et-meta-value { font-size: 12.5px; color: #334155; word-break: break-all; }
        .et-subject { font-size: 13.5px; font-weight: 700; color: #1e293b; margin: 10px 0 6px; }
        .et-body { font-size: 13px; color: #475569; background: #f8fafd; border-radius: 8px; padding: 12px; border: 1px solid #e9ecef; white-space: pre-wrap; line-height: 1.6; }
        .et-body-collapsed { font-size: 12.5px; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 5px; }
        
        .et-attachments-label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-top: 14px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px; }
        .et-attach-grid { display: flex; flex-wrap: wrap; gap: 8px; }
        .et-attach-item { text-decoration: none !important; display: flex; flex-direction: column; align-items: center; width: 72px; }
        .et-attach-thumb { width: 72px; height: 72px; border-radius: 8px; object-fit: cover; border: 2px solid #e2e8f0; display: block; transition: transform 0.15s; }
        .et-attach-thumb:hover { transform: scale(1.05); }
        .et-attach-icon-box { width: 72px; height: 72px; border-radius: 8px; border: 2px solid #e2e8f0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #f1f5f9; gap: 3px; transition: background 0.15s; }
        .et-attach-icon-box:hover { background: #e2e8f0; }
        .et-attach-ext { font-size: 9px; font-weight: 700; text-transform: uppercase; }
        .et-attach-name { font-size: 9px; color: #64748b; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; width: 72px; margin-top: 4px; }
        
        .et-action-btn { display: inline-flex; align-items: center; gap: 8px; padding: 9px 18px; border-radius: 8px; border: none; background: linear-gradient(135deg, #084E8A 0%, #0d6efd 100%); color: #fff; font-weight: 700; font-size: 13px; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(8,78,138,0.2); }
        .et-action-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(8,78,138,0.3); }
        .et-close-btn { padding: 9px 18px; border-radius: 8px; border: 1.5px solid #cbd5e1; background: #fff; color: #64748b; font-weight: 600; font-size: 13px; cursor: pointer; transition: all 0.15s; }
        .et-close-btn:hover { background: #f8fafc; color: #1e293b; }
        
        .et-inline-reply-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; color: #475569; font-weight: 700; font-size: 11.5px; cursor: pointer; transition: all 0.15s; }
        .et-inline-reply-btn:hover { background: #f1f5f9; border-color: #94a3b8; color: #1e293b; }
        
        .et-sidebar-helper { font-size: 11px; color: #64748b; margin-top: 6px; text-align: center; font-weight: 600; background: rgba(8, 78, 138, 0.04); padding: 6px 10px; border-radius: 8px; border: 1px solid rgba(8, 78, 138, 0.08); line-height: 1.4; }
        
        @keyframes et-spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Button placed inline in sidebar to launch thread conversation pop-up (only in self-controlled mode) */}
      {!isControlled && (
        <div className="et-trigger-container">
          <button 
            className="et-trigger-btn"
            onClick={openModal}
          >
            <IconMail size={16} color="#fff" />
            <span>Email Communication</span>
            {emails.length > 0 && (
              <span className="et-trigger-badge">{emails.length}</span>
            )}
          </button>
          <div className="et-sidebar-helper">
            {emails.length === 0 
              ? "💡 Click above to open the popup and send the first email to this client."
              : "💡 Click above to view email history or reply."
            }
          </div>
        </div>
      )}

      {/* Large Thread History Modal */}
      <Modal 
        show={isModalVisible} 
        onHide={closeModal} 
        centered 
        size="lg" 
        className="et-thread-modal"
        scrollable
      >
        <Modal.Header closeButton>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", marginRight: "16px" }}>
            <Modal.Title style={{ display: "flex", alignItems: "center", gap: "10px", fontWeight: "700", color: "#fff" }}>
              <IconMail size={20} color="#fff" />
              Email Conversations ({emails.length})
            </Modal.Title>
            <button 
              className="et-sync-btn"
              onClick={(e) => {
                e.stopPropagation();
                fetchEmails();
              }}
              disabled={loading}
              title="Sync Emails"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(255, 255, 255, 0.15)",
                border: "none",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                cursor: "pointer",
                transition: "all 0.2s",
                marginLeft: "12px",
                color: "#fff"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.3)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)"}
            >
              <IconRefresh size={16} color="#fff" style={{ animation: loading ? "et-spin 1s linear infinite" : "none" }} />
            </button>
          </div>
        </Modal.Header>
        <Modal.Body style={{ background: "#f8fafc", minHeight: "240px", padding: "24px" }}>
          {loading && emails.length === 0 ? (
            <div className="et-modal-loading">
              <div className="et-spinner" />
              <span>Loading conversations...</span>
            </div>
          ) : emails.length === 0 ? (
            <div className="et-empty-state">
              <div className="et-empty-icon">
                <IconMail size={44} color="#94a3b8" />
              </div>
              <h5>No Email History</h5>
              <p>No emails have been sent or received for this officer.</p>
              <button className="et-action-btn" onClick={() => setShowSendModal(true)}>
                <IconSend size={13} color="#fff" />
                Compose First Email
              </button>
            </div>
          ) : (
            <div>
              <div className="et-thread-tip">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#084E8A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "8px", flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>Tip: Click on any email card header to expand or collapse details.</span>
              </div>
              <div className="et-thread-container">
                {sortedEmails.map((email, idx) => {
                  const emailId = email._id || idx;
                  const isExpanded = !!expandedIds[emailId];
                  const isInbound = email.direction === "inbound";
                  const cardClass = `et-card ${isInbound ? "inbound" : "outbound"}`;

                  return (
                    <div key={emailId} style={{ position: "relative" }}>
                      {/* Timeline Badge icon */}
                      <div className={`et-timeline-badge ${isInbound ? "inbound" : "outbound"}`}>
                        {isInbound ? <IconInbox size={11} color="#fff" /> : <IconSend size={10} color="#fff" />}
                      </div>

                      <div className={cardClass}>
                        {/* Clickable Header to Expand/Collapse */}
                        <div className="et-card-header et-card-header-clickable" onClick={() => toggleExpand(emailId)}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="et-meta-row">
                              <span className="et-meta-label">From:</span>
                              <span className="et-meta-value text-truncate">{email.from}</span>
                            </div>
                            {isExpanded && (
                              <div className="et-meta-row" style={{ marginTop: "2px" }}>
                                <span className="et-meta-label">To:</span>
                                <span className="et-meta-value">{Array.isArray(email.to) ? email.to.join(", ") : email.to}</span>
                              </div>
                            )}
                            {!isExpanded && (
                              <div className="et-body-collapsed">
                                {email.subject && <strong style={{ color: "#1e293b" }}>{email.subject}</strong>}
                                {email.subject && " — "}
                                {getBodySnippet(email.text || email.html)}
                              </div>
                            )}
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", flexShrink: 0, marginLeft: "12px" }}>
                            {isInbound ? (
                              <span className="et-badge-inbound">
                                <IconInbox size={10} color="#475569" /> Received
                              </span>
                            ) : (
                              <span className="et-badge-sent">
                                <IconCheck size={10} color="#166534" /> Sent
                              </span>
                            )}
                            <span className="et-timestamp">{moment(email.createdAt).format("MMM D, YYYY [at] h:mm A")}</span>
                          </div>
                        </div>

                        {/* Expanded Body Details */}
                        {isExpanded && (
                          <div style={{ marginTop: "12px" }}>
                            <div className="et-subject">{email.subject}</div>
                            <div
                              className="et-body"
                              dangerouslySetInnerHTML={{ __html: email.html || email.text || "" }}
                            />

                            {email.attachments && email.attachments.length > 0 && (
                              <div>
                                <div className="et-attachments-label">
                                  <IconPaperclip size={12} color="#64748b" />
                                  Attachments ({email.attachments.length})
                                </div>
                                <div className="et-attach-grid">
                                  {email.attachments.map((att, aIdx) => {
                                    const info = getAttachmentIconInfo(att.contentType, att.name);
                                    const ext = (att.name || "").split(".").pop().toUpperCase();
                                    return (
                                      <a key={att._id || aIdx} href={att.url} target="_blank" rel="noreferrer" className="et-attach-item" title={att.name}>
                                        {info.isImage ? (
                                          <img src={att.url} alt={att.name} className="et-attach-thumb" />
                                        ) : (
                                          <div className="et-attach-icon-box">
                                            <AttachmentFileIcon type={info.type} color={info.color} size={24} />
                                            <span className="et-attach-ext" style={{ color: info.color }}>{ext}</span>
                                          </div>
                                        )}
                                        <span className="et-attach-name">{att.name}</span>
                                      </a>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {/* Inline card-level reply action */}
                            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "12px" }}>
                              <button 
                                className="et-inline-reply-btn" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenReply(email);
                                }}
                              >
                                <IconReply size={12} />
                                <span>Reply</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            {!loading && emails.length > 0 && (
              <button className="et-action-btn" onClick={() => handleOpenReply(sortedEmails[sortedEmails.length - 1])}>
                <IconReply size={13} color="#fff" />
                Reply to Latest
              </button>
            )}
          </div>
          <button className="et-close-btn" onClick={closeModal}>
            Close
          </button>
        </Modal.Footer>
      </Modal>

      {/* Sending/Replying modal */}
      <SendEmailModal
        show={showSendModal}
        onHide={() => {
          setShowSendModal(false);
          setReplyConfig(null);
        }}
        contextId={contextId}
        contextModel={contextModel}
        recipientEmail={replyConfig ? replyConfig.to : recipientEmail}
        onEmailSent={fetchEmails}
        isReply={!!replyConfig}
        threadId={replyConfig?.threadId}
        inReplyTo={replyConfig?.inReplyTo}
        references={replyConfig?.references}
        parentSubject={replyConfig?.subject}
        notificationLinkType={notificationLinkType}
      />
    </>
  );
};

export default EmailThread;
