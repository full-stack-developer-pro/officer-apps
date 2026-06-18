import React, { useState, useRef, useCallback, useEffect } from "react";
import { Modal } from "react-bootstrap";
import { TextField } from "@mui/material";
import { toast } from "react-toastify";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import DataService from "../services/data.service";

// ─── SVG Icons ────────────────────────────────────────────────────────────────

const IconMail = ({ size = 18, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const IconUpload = ({ size = 32, color = "#94a3b8" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const IconImage = ({ size = 26, color = "#4CAF50" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="m21 15-5-5L5 21" />
  </svg>
);

const IconFileDoc = ({ size = 26, color = "#2196F3" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const IconFilePdf = ({ size = 26, color = "#F44336" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <path d="M9 13h1a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H9v-3z" />
    <path d="M13 13h2M13 16h2M13 13v3" />
  </svg>
);

const IconFileXls = ({ size = 26, color = "#388E3C" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="9" y1="13" x2="15" y2="17" />
    <line x1="15" y1="13" x2="9" y2="17" />
  </svg>
);

const IconFile = ({ size = 26, color = "#9C27B0" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const IconX = ({ size = 10, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const IconSend = ({ size = 16, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

// ─── File Icon Resolver ───────────────────────────────────────────────────────

const getFileIconInfo = (file) => {
  const ext = file.name.split(".").pop().toLowerCase();
  if (["jpg","jpeg","png","gif","bmp","webp","svg"].includes(ext)) return { type: "image", color: "#4CAF50" };
  if (["doc","docx"].includes(ext))                                return { type: "doc",   color: "#2196F3" };
  if (["pdf"].includes(ext))                                       return { type: "pdf",   color: "#F44336" };
  if (["xls","xlsx","csv"].includes(ext))                          return { type: "xls",   color: "#388E3C" };
  return                                                                  { type: "file",  color: "#9C27B0" };
};

const FileTypeIcon = ({ type, color, size = 26 }) => {
  if (type === "image") return <IconImage   size={size} color={color} />;
  if (type === "doc")   return <IconFileDoc size={size} color={color} />;
  if (type === "pdf")   return <IconFilePdf size={size} color={color} />;
  if (type === "xls")   return <IconFileXls size={size} color={color} />;
  return                       <IconFile    size={size} color={color} />;
};

// ─── Component ────────────────────────────────────────────────────────────────

const SendEmailModal = ({
  show,
  onHide,
  contextId,
  contextModel,
  recipientEmail,
  onEmailSent,
  threadId,
  inReplyTo,
  references,
  isReply,
  parentSubject,
  isToEditable = false,
  notificationLinkType,
}) => {
  const [formData, setFormData] = useState({
    to: recipientEmail || "",
    subject: "",
  });
  const [body, setBody] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [sending, setSending] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef();
  const editorRef = useRef(null);
  const quillRef = useRef(null);

  // Sync to/subject when modal becomes visible
  useEffect(() => {
    if (show) {
      let initialSubject = "";
      if (isReply && parentSubject) {
        initialSubject = parentSubject.toLowerCase().startsWith("re:")
          ? parentSubject
          : `Re: ${parentSubject}`;
      }
      setFormData({
        to: recipientEmail || "",
        subject: initialSubject,
      });
    }
  }, [show, recipientEmail, isReply, parentSubject]);

  // Initialize Quill when modal opens and container becomes available
  useEffect(() => {
    if (show && editorRef.current && !quillRef.current) {
      const quill = new Quill(editorRef.current, {
        theme: "snow",
        modules: {
          toolbar: [
            [{ header: [1, 2, 3, false] }],
            ["bold", "italic", "underline", "strike"],
            [{ color: [] }, { background: [] }],
            [{ list: "ordered" }, { list: "bullet" }],
            [{ align: [] }],
            ["link"],
            ["clean"],
          ]
        },
        placeholder: "Write your email message here...",
      });

      quillRef.current = quill;

      quill.on("text-change", () => {
        setBody(quill.root.innerHTML);
      });
    }

    return () => {
      if (!show) {
        quillRef.current = null;
      }
    };
  }, [show]);

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const processFiles = useCallback((files) => {
    const fileList = Array.from(files);
    const newPreviews = fileList.map((file) => {
      const info = getFileIconInfo(file);
      if (info.type === "image")
        return { file, type: "image", url: URL.createObjectURL(file), name: file.name, color: info.color };
      return { file, type: info.type, url: null, name: file.name, color: info.color };
    });
    setAttachments((prev) => [...prev, ...fileList]);
    setPreviews((prev) => [...prev, ...newPreviews]);
  }, []);

  const handleFileChange = (e) => { processFiles(e.target.files); e.target.value = ""; };
  const handleDrop = (e) => { e.preventDefault(); setIsDragging(false); processFiles(e.dataTransfer.files); };
  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);

  const removeAttachment = (index) => {
    if (previews[index].url) URL.revokeObjectURL(previews[index].url);
    setAttachments((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClose = () => {
    setFormData({ to: recipientEmail || "", subject: "" });
    setBody("");
    setAttachments([]);
    setPreviews([]);
    setSending(false);
    quillRef.current = null;
    onHide();
  };

  // Strip Quill's empty placeholder "<p><br></p>"
  const isBodyEmpty = (html) => !html || html.replace(/<[^>]*>/g, "").trim() === "";
  const handleSend = async () => {
    const emailTo = formData.to.trim();
    if (!emailTo) { toast.error("Recipient (To) is required!"); return; }
    
    // Regular expression for validating standard email formats
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailTo)) {
      toast.error("Please enter a valid email address!");
      return;
    }
    if (!formData.subject.trim()) { toast.error("Subject is required!"); return; }
    if (isBodyEmpty(body))    { toast.error("Email body is required!"); return; }

    setSending(true);
    const data = new FormData();
    data.append("to", formData.to.trim());
    data.append("subject", formData.subject.trim());
    data.append("body", body);
    if (contextId) {
      data.append("contextId", contextId);
    }
    data.append("contextModel", contextModel || "Officer");
    if (notificationLinkType) {
      data.append("notificationLinkType", notificationLinkType);
    }
    attachments.forEach((file) => data.append("attachments", file));

    if (threadId) {
      data.append("thread", threadId);
      data.append("threadId", threadId);
    }
    if (inReplyTo) {
      data.append("inReplyTo", inReplyTo);
    }
    if (references) {
      const refStr = Array.isArray(references) ? JSON.stringify(references) : references;
      data.append("references", refStr);
    }

    try {
      const res = await DataService.sendOfficerEmail(data);
      if (res.data.success) {
        toast.success("Email sent successfully!");
        onEmailSent && onEmailSent();
        handleClose();
      } else {
        toast.error(res.data.message || "Failed to send email");
      }
    } catch (err) {
      console.error("Send email error", err);
      toast.error("Failed to send email. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <style>{`
        .sem-modal .modal-content { border-radius: 16px; border: 1px solid rgba(0,0,0,0.12); box-shadow: 0 30px 90px rgba(0,0,0,0.28); overflow: hidden; }
        .sem-modal .modal-header .btn-close { filter: invert(1) grayscale(100%) brightness(200%); }
        .sem-body-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #5a6778; margin-bottom: 6px; display: block; }

        /* Quill editor styling to match MUI outlined look */
        .sem-quill-wrap .ql-toolbar { border-radius: 8px 8px 0 0 !important; border: 1px solid rgba(0,0,0,0.23) !important; background: #fafafa; }
        .sem-quill-wrap .ql-container { border-radius: 0 0 8px 8px !important; border: 1px solid rgba(0,0,0,0.23) !important; border-top: none !important; background: #fff; font-size: 14px; min-height: 160px; }
        .sem-quill-wrap .ql-editor { min-height: 140px; font-family: inherit; }
        .sem-quill-wrap .ql-container:hover,
        .sem-quill-wrap .ql-toolbar:hover { border-color: rgba(0,0,0,0.87) !important; }
        .sem-quill-wrap:focus-within .ql-toolbar,
        .sem-quill-wrap:focus-within .ql-container { border-color: #084E8A !important; box-shadow: none; }
        .sem-quill-wrap:focus-within .ql-toolbar { box-shadow: 0 -0px 0 1px #084E8A inset; border-radius: 8px 8px 0 0; }
        .sem-quill-wrap:focus-within .ql-container { box-shadow: 0 0 0 1px #084E8A inset; border-radius: 0 0 8px 8px; }

        .sem-attach-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #5a6778; margin-bottom: 6px; display: block; }
        .sem-dropzone { border: 2px dashed #c8d6e5; border-radius: 10px; padding: 18px 16px; text-align: center; cursor: pointer; transition: all 0.2s; background: #fff; }
        .sem-dropzone.dragging { border-color: #084E8A; background: rgba(8,78,138,0.04); }
        .sem-dropzone:hover { border-color: #084E8A; background: rgba(8,78,138,0.02); }
        .sem-dropzone-hint { font-size: 13px; color: #64748b; margin: 6px 0 0; }
        .sem-dropzone-hint span { color: #084E8A; font-weight: 600; }
        .sem-dropzone-sub { font-size: 11px; color: #94a3b8; margin: 3px 0 0; }
        .sem-preview-grid { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
        .sem-preview-item { position: relative; width: 82px; }
        .sem-preview-thumb { width: 82px; height: 82px; border-radius: 10px; object-fit: cover; border: 2px solid #e2e8f0; display: block; }
        .sem-preview-icon-box { width: 82px; height: 82px; border-radius: 10px; border: 2px solid #e2e8f0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #f1f5f9; gap: 3px; }
        .sem-preview-ext { font-size: 9px; font-weight: 700; text-transform: uppercase; }
        .sem-preview-name { font-size: 9px; color: #64748b; text-align: center; margin-top: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; width: 82px; }
        .sem-preview-remove { position: absolute; top: -6px; right: -6px; width: 20px; height: 20px; border-radius: 50%; background: #ef4444; border: none; color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; }
        .sem-preview-remove:hover { background: #dc2626; }
        .sem-btn-cancel { padding: 9px 22px; border-radius: 8px; border: 1.5px solid #e0e0e0; background: #fff; color: #64748b; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.15s; }
        .sem-btn-cancel:hover { background: #f5f5f5; }
        .sem-btn-send { padding: 9px 24px; border-radius: 8px; border: none; background: linear-gradient(135deg, #084E8A 0%, #0d6efd 100%); color: #fff; font-weight: 700; font-size: 14px; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.2s; box-shadow: 0 4px 12px rgba(8,78,138,0.25); }
        .sem-btn-send:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(8,78,138,0.35); }
        .sem-btn-send:disabled { opacity: 0.65; cursor: not-allowed; transform: none; }
        .sem-spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.4); border-top-color: #fff; border-radius: 50%; animation: sem-spin 0.7s linear infinite; flex-shrink: 0; }
        @keyframes sem-spin { to { transform: rotate(360deg); } }
      `}</style>

      <Modal show={show} onHide={handleClose} centered size="md" className="sem-modal" backdrop="static">

        {/* Header */}
        <Modal.Header
          closeButton
          style={{ background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)", padding: "18px 24px", border: "none" }}
        >
          <Modal.Title style={{ color: "#fff", fontWeight: 700, display: "flex", alignItems: "center", gap: 10 }}>
            <IconMail size={20} color="#fff" />
            {isReply ? "Reply to Thread" : "Compose Email"}
          </Modal.Title>
        </Modal.Header>

        {/* Body */}
        <Modal.Body style={{ background: "#f8fafd", padding: "24px" }}>

          {/* To */}
          <TextField
            label="To (Recipient Email)"
            name="to"
            type="email"
            fullWidth
            size="small"
            required
            value={formData.to}
            onChange={handleChange}
            placeholder="recipient@example.com"
            InputProps={{ readOnly: !isToEditable }}
            sx={{ background: "#fff", mb: 2.5, borderRadius: "8px" }}
          />

          {/* Subject */}
          <TextField
            label="Subject"
            name="subject"
            fullWidth
            size="small"
            required
            value={formData.subject}
            onChange={handleChange}
            placeholder="Enter email subject..."
            sx={{ background: "#fff", mb: 2.5, borderRadius: "8px" }}
          />

          {/* Body — Rich Text Editor */}
          <div className="mb-3">
            <span className="sem-body-label">Body *</span>
            <div className="sem-quill-wrap">
              <div ref={editorRef} style={{ minHeight: "140px" }} />
            </div>
          </div>

          {/* Attachments */}
          <div className="mb-1">
            <span className="sem-attach-label">Attachments (Optional)</span>
            <div
              className={`sem-dropzone ${isDragging ? "dragging" : ""}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              <IconUpload size={30} color="#94a3b8" />
              <p className="sem-dropzone-hint mb-0">Drag & drop files here, or <span>browse</span></p>
              <p className="sem-dropzone-sub mb-0">Images, PDF, Word, Excel — any file type</p>
            </div>

            <input ref={fileInputRef} type="file" multiple hidden onChange={handleFileChange} />

            {previews.length > 0 && (
              <div className="sem-preview-grid">
                {previews.map((p, i) => (
                  <div key={i} className="sem-preview-item">
                    <button className="sem-preview-remove" onClick={() => removeAttachment(i)} title="Remove">
                      <IconX size={9} />
                    </button>
                    {p.type === "image" ? (
                      <img src={p.url} alt={p.name} className="sem-preview-thumb" />
                    ) : (
                      <div className="sem-preview-icon-box">
                        <FileTypeIcon type={p.type} color={p.color} size={26} />
                        <span className="sem-preview-ext" style={{ color: p.color }}>
                          {p.name.split(".").pop().toUpperCase()}
                        </span>
                      </div>
                    )}
                    <p className="sem-preview-name" title={p.name}>{p.name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal.Body>

        {/* Footer */}
        <Modal.Footer style={{ background: "#fff", padding: "14px 24px", borderTop: "1px solid #e0e0e0", display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button className="sem-btn-cancel" onClick={handleClose} disabled={sending}>Cancel</button>
          <button className="sem-btn-send" onClick={handleSend} disabled={sending}>
            {sending
              ? <><div className="sem-spinner" /> Sending...</>
              : <><IconSend size={15} /> Send Email</>}
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default SendEmailModal;
