import React, { useEffect, useState, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Underline } from "@tiptap/extension-underline";
import { TextAlign } from "@tiptap/extension-text-align";
import { Highlight } from "@tiptap/extension-highlight";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import { Link } from "@tiptap/extension-link";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { IconButton, Tooltip } from "@mui/material";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import Loader from "../../common/Loader";

// ─── shift hour → send-before-shift-end mapping ──────────────────────────────
const SHIFT_HOURS = [8, 9, 10, 11, 12];
const SHIFT_TIMING_MAP = { 8: 2, 9: 3, 10: 4, 11: 5, 12: 6 };

const DEFAULT_SHIFT_TIMINGS = SHIFT_HOURS.map((hr) => ({
  shiftHour: hr,
  sendBeforeEndShift: SHIFT_TIMING_MAP[hr],
}));

// ─── Shared Toolbar Button ────────────────────────────────────────────────────
const ToolbarButton = ({ onClick, isActive, icon, label, disabled = false, children }) => (
  <Tooltip title={label}>
    <IconButton
      onClick={onClick}
      disabled={disabled}
      size="small"
      sx={{
        borderRadius: "4px",
        color: isActive ? "#fff" : "inherit",
        backgroundColor: isActive ? "#084e8a !important" : "transparent",
        "&:hover": { backgroundColor: isActive ? "#063d6b" : "#f0f0f0" },
        fontSize: "11px",
        padding: "4px 6px",
      }}
    >
      {children || <i className={`fas ${icon} fa-xs`} />}
    </IconButton>
  </Tooltip>
);

// ─── Reusable Rich Text Editor ────────────────────────────────────────────────
const RichTextEditor = ({ value, onChange, placeholder, editorRef }) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      Link.configure({ openOnClick: false }),
      Subscript,
      Superscript,
    ],
    content: value || "",
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Expose editor instance via ref callback
  useEffect(() => {
    if (editorRef) editorRef.current = editor;
  }, [editor, editorRef]);

  // Sync content when value changes from outside (e.g. API load)
  useEffect(() => {
    if (editor && value !== undefined && editor.getHTML() !== value) {
      editor.commands.setContent(value || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, editor]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("URL", previousUrl);
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  const insertOfficerName = () => {
    if (!editor) return;
    editor.chain().focus().insertContent("{officerName}").run();
  };

  if (!editor) return null;

  return (
    <div>
      {/* Toolbar */}
      <div
        className="border p-2 bg-light rounded-top d-flex flex-wrap gap-1 align-items-center"
        style={{ borderBottom: "none" }}
      >
        {/* Formatting */}
        <div className="btn-group border-end pe-1">
          <ToolbarButton label="Bold" icon="fa-bold" onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive("bold")} />
          <ToolbarButton label="Italic" icon="fa-italic" onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive("italic")} />
          <ToolbarButton label="Underline" icon="fa-underline" onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive("underline")} />
          <ToolbarButton label="Strike" icon="fa-strikethrough" onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive("strike")} />
        </div>

        {/* Alignment */}
        <div className="btn-group border-end px-1">
          <ToolbarButton label="Align Left" icon="fa-align-left" onClick={() => editor.chain().focus().setTextAlign("left").run()} isActive={editor.isActive({ textAlign: "left" })} />
          <ToolbarButton label="Align Center" icon="fa-align-center" onClick={() => editor.chain().focus().setTextAlign("center").run()} isActive={editor.isActive({ textAlign: "center" })} />
          <ToolbarButton label="Align Right" icon="fa-align-right" onClick={() => editor.chain().focus().setTextAlign("right").run()} isActive={editor.isActive({ textAlign: "right" })} />
        </div>

        {/* Headings */}
        <div className="btn-group border-end px-1">
          <ToolbarButton label="H1" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor.isActive("heading", { level: 1 })}>
            <span style={{ fontWeight: 700, fontSize: "11px" }}>H1</span>
          </ToolbarButton>
          <ToolbarButton label="H2" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive("heading", { level: 2 })}>
            <span style={{ fontWeight: 700, fontSize: "11px" }}>H2</span>
          </ToolbarButton>
          <ToolbarButton label="Blockquote" icon="fa-quote-right" onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive("blockquote")} />
        </div>

        {/* Lists */}
        <div className="btn-group border-end px-1">
          <ToolbarButton label="Bullet List" icon="fa-list-ul" onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive("bulletList")} />
          <ToolbarButton label="Ordered List" icon="fa-list-ol" onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive("orderedList")} />
        </div>

        {/* Link & Extras */}
        <div className="btn-group border-end px-1">
          <ToolbarButton label="Link" icon="fa-link" onClick={setLink} isActive={editor.isActive("link")} />
          <ToolbarButton label="Highlight" icon="fa-highlighter" onClick={() => editor.chain().focus().toggleHighlight().run()} isActive={editor.isActive("highlight")} />
          <ToolbarButton label="Subscript" icon="fa-subscript" onClick={() => editor.chain().focus().toggleSubscript().run()} isActive={editor.isActive("subscript")} />
          <ToolbarButton label="Superscript" icon="fa-superscript" onClick={() => editor.chain().focus().toggleSuperscript().run()} isActive={editor.isActive("superscript")} />
        </div>

        {/* Color */}
        <div className="btn-group border-end px-1">
          <Tooltip title="Text Color">
            <input
              type="color"
              className="form-control form-control-color border-0 p-0 overflow-hidden"
              style={{ width: "24px", height: "24px", background: "transparent", cursor: "pointer" }}
              onInput={(e) => editor.chain().focus().setColor(e.target.value).run()}
              value={editor.getAttributes("textStyle").color || "#000000"}
            />
          </Tooltip>
        </div>

        {/* Undo/Redo */}
        <div className="btn-group border-end px-1">
          <ToolbarButton label="Undo" icon="fa-undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} />
          <ToolbarButton label="Redo" icon="fa-redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} />
        </div>

        {/* Insert {officerName} Placeholder */}
        <div className="ms-auto">
          <Tooltip title="Insert officer name placeholder into content">
            <button
              type="button"
              onClick={insertOfficerName}
              style={{
                background: "#084e8a",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                padding: "4px 12px",
                fontSize: "12px",
                cursor: "pointer",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: "5px",
                whiteSpace: "nowrap",
              }}
            >
              <i className="fas fa-user" style={{ fontSize: "10px" }} />
              Insert &#123;officerName&#125;
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Editor Area */}
      <div
        className="border rounded-bottom"
        style={{ minHeight: "260px", background: "#fff", cursor: "text" }}
        onClick={() => editor.commands.focus()}
      >
        <EditorContent
          editor={editor}
          style={{ padding: "12px", minHeight: "260px" }}
        />
      </div>

      {/* Placeholder note */}
      <small style={{ color: "#6c757d", marginTop: "5px", display: "block" }}>
        <i className="fas fa-info-circle me-1" style={{ color: "#084e8a" }} />
        Use <strong>&#123;officerName&#125;</strong> and it will be replaced with the officer's actual name when the email is sent.
      </small>

      <style>{`
        .ProseMirror { min-height: 230px; outline: none; }
        .ProseMirror p { margin-bottom: 4px; }
        .ProseMirror:focus { outline: none; }
        .ProseMirror ul, .ProseMirror ol { padding-left: 1.4rem; }
      `}</style>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const ManageAutomatedEmails = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("lunch");

  // Lunch
  const [lunchSubject, setLunchSubject] = useState("");
  const [lunchContent, setLunchContent] = useState("");
  const [lunchId, setLunchId] = useState(null);
  const [lunchTimings, setLunchTimings] = useState(DEFAULT_SHIFT_TIMINGS);

  // Break
  const [breakSubject, setBreakSubject] = useState("");
  const [breakContent, setBreakContent] = useState("");
  const [breakId, setBreakId] = useState(null);

  // Hourly Report
  const [hourlyReportSubject, setHourlyReportSubject] = useState("");
  const [hourlyReportContent, setHourlyReportContent] = useState("");
  const [hourlyReportId, setHourlyReportId] = useState(null);

  // Daily Activity Report (DAR)
  const [darReportSubject, setDarReportSubject] = useState("");
  const [darReportContent, setDarReportContent] = useState("");
  const [darReportId, setDarReportId] = useState(null);

  useEffect(() => {
    document.title = "Manage Automated Emails || Officer Apps";
    window.scrollTo(0, 0);
    const handleResize = () => {
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    fetchExistingTemplates();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const fetchExistingTemplates = () => {
    setLoading(true);
    Promise.all([
      DataService.getAutomatedEmails("lunch"),
      DataService.getAutomatedEmails("break"),
      DataService.getAutomatedEmails("hourly-report"),
      DataService.getAutomatedEmails("dar-report"),
    ])
      .then(([lunchRes, breakRes, hourlyRes, darRes]) => {
        const lunch = lunchRes?.data?.data;
        const brk = breakRes?.data?.data;
        const hourly = hourlyRes?.data?.data;
        const dar = darRes?.data?.data;

        if (lunch) {
          setLunchId(lunch._id);
          setLunchSubject(lunch.subject || "");
          setLunchContent(lunch.emailContent || "");
          if (lunch.shiftHourTimings && lunch.shiftHourTimings.length) {
            // Merge API timings with our SHIFT_HOURS list (keeps 12hr even if old API omits it)
            const merged = SHIFT_HOURS.map((hr) => {
              const found = lunch.shiftHourTimings.find((t) => t.shiftHour === hr);
              return found || { shiftHour: hr, sendBeforeEndShift: SHIFT_TIMING_MAP[hr] };
            });
            setLunchTimings(merged);
          }
        } else {
          setLunchId(null);
          setLunchSubject("");
          setLunchContent("");
          setLunchTimings(DEFAULT_SHIFT_TIMINGS);
        }

        if (brk) {
          setBreakId(brk._id);
          setBreakSubject(brk.subject || "");
          setBreakContent(brk.emailContent || "");
        } else {
          setBreakId(null);
          setBreakSubject("");
          setBreakContent("");
        }

        if (hourly) {
          setHourlyReportId(hourly._id);
          setHourlyReportSubject(hourly.subject || "");
          setHourlyReportContent(hourly.emailContent || "");
        } else {
          setHourlyReportId(null);
          setHourlyReportSubject("");
          setHourlyReportContent("");
        }

        if (dar) {
          setDarReportId(dar._id);
          setDarReportSubject(dar.subject || "");
          setDarReportContent(dar.emailContent || "");
        } else {
          setDarReportId(null);
          setDarReportSubject("");
          setDarReportContent("");
        }
      })
      .catch((err) => console.error("Error fetching automated emails:", err))
      .finally(() => setLoading(false));
  };

  // ── Validation ──────────────────────────────────────────────────────────────
  const isEmptyHtml = (html) => {
    if (!html) return true;
    const stripped = html.replace(/<[^>]*>/g, "").trim();
    return stripped.length === 0;
  };

  // ── Lunch Submit ────────────────────────────────────────────────────────────
  const handleLunchSubmit = (e) => {
    e.preventDefault();
    if (!lunchSubject.trim()) {
      toast.error("Subject is required.");
      return;
    }
    if (isEmptyHtml(lunchContent)) {
      toast.error("Email Content is required.");
      return;
    }
    const payload = {
      type: "lunch",
      subject: lunchSubject,
      emailContent: lunchContent,
      shiftHourTimings: lunchTimings,
    };
    setLoading(true);
    DataService.addAutomatedEmail(payload)
      .then(() => {
        toast.success(lunchId ? "Lunch Break email updated!" : "Lunch Break email saved!");
        fetchExistingTemplates();
      }) 
      .catch((err) => { 
        const msg = err?.response?.data?.message || err.message || err.toString();
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  };

  // ── Break Submit ─────────────────────────────────────────────────────────────
  const handleBreakSubmit = (e) => {
    e.preventDefault();
    if (!breakSubject.trim()) {
      toast.error("Subject is required.");
      return;
    }
    if (isEmptyHtml(breakContent)) {
      toast.error("Email Content is required.");
      return;
    }
    const payload = {
      type: "break",
      subject: breakSubject,
      emailContent: breakContent,
    };
    setLoading(true);
    DataService.addAutomatedEmail(payload)
      .then(() => {
        toast.success(breakId ? "Break email updated!" : "Break email saved!");
        fetchExistingTemplates();
      })
      .catch((err) => {
        const msg = err?.response?.data?.message || err.message || err.toString();
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  };

  // ── Hourly Report Submit ─────────────────────────────────────────────────────
  const handleHourlyReportSubmit = (e) => {
    e.preventDefault();
    if (!hourlyReportSubject.trim()) {
      toast.error("Subject is required.");
      return;
    }
    if (isEmptyHtml(hourlyReportContent)) {
      toast.error("Email Content is required.");
      return;
    }
    const payload = {
      type: "hourly-report",
      subject: hourlyReportSubject,
      emailContent: hourlyReportContent,
    };
    setLoading(true);
    DataService.addAutomatedEmail(payload)
      .then(() => {
        toast.success(hourlyReportId ? "Hourly Report email updated!" : "Hourly Report email saved!");
        fetchExistingTemplates();
      })
      .catch((err) => {
        const msg = err?.response?.data?.message || err.message || err.toString();
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  };

  // ── Daily Activity Report Submit ─────────────────────────────────────────────
  const handleDarReportSubmit = (e) => {
    e.preventDefault();
    if (!darReportSubject.trim()) {
      toast.error("Subject is required.");
      return;
    }
    if (isEmptyHtml(darReportContent)) {
      toast.error("Email Content is required.");
      return;
    }
    const payload = {
      type: "dar-report",
      subject: darReportSubject,
      emailContent: darReportContent,
    };
    setLoading(true);
    DataService.addAutomatedEmail(payload)
      .then(() => {
        toast.success(darReportId ? "Daily Activity Report email updated!" : "Daily Activity Report email saved!");
        fetchExistingTemplates();
      })
      .catch((err) => {
        const msg = err?.response?.data?.message || err.message || err.toString();
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  };

  const handleShiftTimingChange = (shiftHour, value) => {
    setLunchTimings((prev) =>
      prev.map((t) =>
        t.shiftHour === shiftHour ? { ...t, sendBeforeEndShift: Number(value) } : t
      )
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <>
      <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Manage Automated Emails" toggleSidebar={toggleSidebar} />
          {loading && <Loader />}
          <div className="main-sec-allpage">
              <div className="top-bar-sec-flex mb-3">
                <h1 style={{ fontSize: "22px", fontWeight: 700, color: "#084e8a", marginTop: 20, marginBottom: 0 }}>
                  Manage Automated Emails
                </h1>
              </div>

              {/* ── Tabs ── */}
              <div style={{ display: "flex", gap: "0", marginBottom: "24px", borderBottom: "2px solid #dee2e6", flexWrap: "wrap" }}>
                {[
                  { key: "lunch", label: "🍽️ Lunch Break Email", saved: !!lunchId },
                  { key: "break", label: "☕ Break Email", saved: !!breakId },
                  { key: "hourly-report", label: "📋 Hourly Report Email", saved: !!hourlyReportId },
                  { key: "dar-report", label: "📅 Daily Activity Report Email", saved: !!darReportId },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    style={{
                      padding: "10px 24px",
                      border: "none",
                      borderBottom: activeTab === tab.key ? "3px solid #084e8a" : "3px solid transparent",
                      background: "transparent",
                      fontWeight: activeTab === tab.key ? 700 : 500,
                      color: activeTab === tab.key ? "#084e8a" : "#6c757d",
                      cursor: "pointer",
                      fontSize: "14px",
                      transition: "all 0.2s",
                      marginBottom: "-2px",
                    }}
                  >
                    {tab.label}
                    {tab.saved && (
                      <span style={{ marginLeft: "6px", color: "#28a745", fontSize: "11px" }}>
                        <i className="fas fa-check-circle" />
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* ══════════ LUNCH BREAK FORM ══════════ */}
              {activeTab === "lunch" && (
                <div style={{ background: "#fff", borderRadius: "10px", padding: "28px", boxShadow: "0 2px 12px rgba(8,78,138,0.08)", maxWidth: "860px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                    <span style={{ background: "#084e8a", color: "#fff", borderRadius: "8px", padding: "5px 14px", fontSize: "13px", fontWeight: 600 }}>
                      🍽️ Lunch Break
                    </span>
                    <p style={{ margin: 0, color: "#6c757d", fontSize: "13px" }}>
                      Sent to officers who haven't taken their lunch break. Send time is based on shift duration.
                    </p>
                  </div>

                  <form onSubmit={handleLunchSubmit}>
                    {/* Subject */}
                    <div className="mb-4">
                      <label className="form-label" style={{ fontWeight: 600 }}>
                        Subject <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        value={lunchSubject}
                        onChange={(e) => setLunchSubject(e.target.value)}
                        placeholder="e.g. Lunch Break Reminder"
                        required
                      />
                    </div>

                    {/* Email Content — Rich Text Editor */}
                    <div className="mb-4">
                      <label className="form-label" style={{ fontWeight: 600 }}>
                        Email Content <span className="text-danger">*</span>
                      </label>
                      <RichTextEditor
                        value={lunchContent}
                        onChange={setLunchContent}
                      />
                    </div>

                    {/* Shift Hour Timings */}
                    <div className="mb-4">
                      <label className="form-label" style={{ fontWeight: 700, fontSize: "15px", color: "#084e8a" }}>
                        <i className="fas fa-clock me-2" />
                        Shift Hour Timings <span className="text-danger">*</span>
                      </label>
                      <p style={{ color: "#6c757d", fontSize: "13px", marginBottom: "12px" }}>
                        Set how many hours <em>before</em> shift end the reminder email should be sent.
                      </p>
                      <div style={{ border: "1px solid #dee2e6", borderRadius: "8px", overflow: "hidden" }}>
                        <table className="table table-bordered mb-0" style={{ fontSize: "14px" }}>
                          <thead style={{ background: "#084e8a", color: "#fff" }}>
                            <tr>
                              <th style={{ padding: "10px 16px", fontWeight: 600 }}>Shift Duration (hrs)</th>
                              <th style={{ padding: "10px 16px", fontWeight: 600 }}>Send Before Shift End (hrs)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {lunchTimings.map((timing, idx) => (
                              <tr key={timing.shiftHour} style={{ background: idx % 2 === 0 ? "#fff" : "#f8faff" }}>
                                <td style={{ padding: "10px 16px", verticalAlign: "middle" }}>
                                  <span style={{ fontWeight: 600, color: "#084e8a", background: "#e8f0fb", borderRadius: "6px", padding: "3px 14px" }}>
                                    {timing.shiftHour} hrs
                                  </span>
                                </td>
                                <td style={{ padding: "8px 16px" }}>
                                  <input
                                    type="number"
                                    min={1}
                                    max={timing.shiftHour - 1}
                                    className="form-control"
                                    style={{ maxWidth: "100px" }}
                                    value={timing.sendBeforeEndShift}
                                    required
                                    onChange={(e) => handleShiftTimingChange(timing.shiftHour, e.target.value)}
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <small style={{ color: "#6c757d", marginTop: "6px", display: "block" }}>
                        Default: 8hr→2hrs, 9hr→3hrs, 10hr→4hrs, 11hr→5hrs, 12hr→6hrs before end of shift.
                      </small>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      style={{ background: "#084e8a", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 28px", fontWeight: 600, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                    >
                      <i className="fas fa-save" />
                      {lunchId ? "Update" : "Save"} Lunch Break Email
                    </button>
                  </form>
                </div>
              )}

              {/* ══════════ BREAK FORM ══════════ */}
              {activeTab === "break" && (
                <div style={{ background: "#fff", borderRadius: "10px", padding: "28px", boxShadow: "0 2px 12px rgba(8,78,138,0.08)", maxWidth: "860px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                    <span style={{ background: "#6c757d", color: "#fff", borderRadius: "8px", padding: "5px 14px", fontSize: "13px", fontWeight: 600 }}>
                      ☕ Break
                    </span>
                    <p style={{ margin: 0, color: "#6c757d", fontSize: "13px" }}>
                      Sent to officers who haven't taken their break. Send time is managed statically by the backend.
                    </p>
                  </div>

                  <form onSubmit={handleBreakSubmit}>
                    {/* Subject */}
                    <div className="mb-4">
                      <label className="form-label" style={{ fontWeight: 600 }}>
                        Subject <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        value={breakSubject}
                        onChange={(e) => setBreakSubject(e.target.value)}
                        placeholder="e.g. Break Reminder"
                        required
                      />
                    </div>

                    {/* Email Content — Rich Text Editor */}
                    <div className="mb-4">
                      <label className="form-label" style={{ fontWeight: 600 }}>
                        Email Content <span className="text-danger">*</span>
                      </label>
                      <RichTextEditor
                        value={breakContent}
                        onChange={setBreakContent}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      style={{ background: "#084e8a", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 28px", fontWeight: 600, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                    >
                      <i className="fas fa-save" />
                      {breakId ? "Update" : "Save"} Break Email
                    </button>
                  </form>
                </div>
              )}

              {/* ══════════ HOURLY REPORT FORM ══════════ */}
              {activeTab === "hourly-report" && (
                <div style={{ background: "#fff", borderRadius: "10px", padding: "28px", boxShadow: "0 2px 12px rgba(8,78,138,0.08)", maxWidth: "860px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                    <span style={{ background: "#17a2b8", color: "#fff", borderRadius: "8px", padding: "5px 14px", fontSize: "13px", fontWeight: 600 }}>
                      📋 Hourly Report
                    </span>
                    <p style={{ margin: 0, color: "#6c757d", fontSize: "13px" }}>
                      Sent to officers regarding Hourly Report submission. Send time is managed statically by the backend.
                    </p>
                  </div>

                  <form onSubmit={handleHourlyReportSubmit}>
                    {/* Subject */}
                    <div className="mb-4">
                      <label className="form-label" style={{ fontWeight: 600 }}>
                        Subject <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        value={hourlyReportSubject}
                        onChange={(e) => setHourlyReportSubject(e.target.value)}
                        placeholder="e.g. Hourly Report Reminder"
                        required
                      />
                    </div>

                    {/* Email Content — Rich Text Editor */}
                    <div className="mb-4">
                      <label className="form-label" style={{ fontWeight: 600 }}>
                        Email Content <span className="text-danger">*</span>
                      </label>
                      <RichTextEditor
                        value={hourlyReportContent}
                        onChange={setHourlyReportContent}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      style={{ background: "#084e8a", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 28px", fontWeight: 600, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                    >
                      <i className="fas fa-save" />
                      {hourlyReportId ? "Update" : "Save"} Hourly Report Email
                    </button>
                  </form>
                </div>
              )}

              {/* ══════════ DAR FORM ══════════ */}
              {activeTab === "dar-report" && (
                <div style={{ background: "#fff", borderRadius: "10px", padding: "28px", boxShadow: "0 2px 12px rgba(8,78,138,0.08)", maxWidth: "860px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                    <span style={{ background: "#28a745", color: "#fff", borderRadius: "8px", padding: "5px 14px", fontSize: "13px", fontWeight: 600 }}>
                      📅 DAR Email
                    </span>
                    <p style={{ margin: 0, color: "#6c757d", fontSize: "13px" }}>
                      Sent to officers regarding Daily Activity Report submission. Send time is managed statically by the backend.
                    </p>
                  </div>

                  <form onSubmit={handleDarReportSubmit}>
                    {/* Subject */}
                    <div className="mb-4">
                      <label className="form-label" style={{ fontWeight: 600 }}>
                        Subject <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        value={darReportSubject}
                        onChange={(e) => setDarReportSubject(e.target.value)}
                        placeholder="e.g. Daily Activity Report Reminder"
                        required
                      />
                    </div>

                    {/* Email Content — Rich Text Editor */}
                    <div className="mb-4">
                      <label className="form-label" style={{ fontWeight: 600 }}>
                        Email Content <span className="text-danger">*</span>
                      </label>
                      <RichTextEditor
                        value={darReportContent}
                        onChange={setDarReportContent}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      style={{ background: "#084e8a", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 28px", fontWeight: 600, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                    >
                      <i className="fas fa-save" />
                      {darReportId ? "Update" : "Save"} Daily Activity Report Email
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
    </>
  );
};

export default ManageAutomatedEmails;
