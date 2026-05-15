import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TopBar from "../sections/TopBar";
import Sidebar from "../sections/Sidebar";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import Spinner from "../sections/Spinner";
import { IconButton, Tooltip } from "@mui/material";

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
import { TaskList } from "@tiptap/extension-task-list";
import { TaskItem } from "@tiptap/extension-task-item";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableCell } from "@tiptap/extension-table-cell";

import html2pdf from "html2pdf.js";
import "../customCss/ManageOfficers.css";

const Memo = () => {
    const navigate = useNavigate();
    const { siteId } = useParams();

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [loading, setLoading] = useState(false);
    const [btnLoading, setBtnLoading] = useState(false);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [initialContent, setInitialContent] = useState("");
    const [htmlContent, setHtmlContent] = useState("");
    const [siteName, setSiteName] = useState("");

    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            TextAlign.configure({ types: ["heading", "paragraph"] }),
            Highlight.configure({ multicolor: true }),
            TextStyle,
            Color,
            Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-primary' } }),
            Subscript,
            Superscript,
            TaskList,
            TaskItem.configure({ nested: true }),
            Table.configure({ resizable: true }),
            TableRow,
            TableHeader,
            TableCell,
        ],
        content: "",
        onUpdate: ({ editor }) => {
            setHtmlContent(editor.getHTML());
        },
    });

    useEffect(() => {
        document.title = "Memo || Officer Apps";
        window.scrollTo(0, 0);

        const handleResize = () => {
            if (window.innerWidth < 768) {
                setIsSidebarOpen(false);
            }
        };
        window.addEventListener("resize", handleResize);
        handleResize();

        if (siteId) {
            fetchSiteData();
        }

        return () => window.removeEventListener("resize", handleResize);
    }, [siteId]);

    useEffect(() => {
        if (editor && htmlContent && editor.getHTML() !== htmlContent) {
            editor.commands.setContent(htmlContent);
        }
    }, [htmlContent, editor]);

    const fetchSiteData = () => {
        setLoading(true);
        DataService.getSitesById(siteId)
            .then((res) => {
                const site = res.data?.data || res.data;
                if (site) {
                    setSiteName(site.siteName || "");
                    const editorContent = site.memoContent || "";
                    setHtmlContent(editorContent);
                    setInitialContent(editorContent);
                    editor?.commands.setContent(editorContent);
                }
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error fetching site data:", err);
                toast.error("Failed to load site data");
                setLoading(false);
            });
    };

    const toggleSidebar = () => {
        setIsSidebarOpen((prev) => !prev);
    };

    const handleSave = () => {
        setBtnLoading(true);

        let finalContent = htmlContent;
        const signatureSection = `
            <p>&nbsp;</p>
            <p>&nbsp;</p>
            <p>&nbsp;</p>
            <p>Officer Name: __________________________</p>
            <p>Signature: _____________________________</p>
            <p>Date: _______________________</p>
            <p>&nbsp;</p>
            <p>Security Base Group, Inc</p>
        `;

        if (!finalContent.includes("Officer Name:") || !finalContent.includes("Security Base Group, Inc")) {
            finalContent = finalContent + signatureSection;
        }

        const payload = {
            memoContent: finalContent,
        };

        if (finalContent !== initialContent) {
            payload.isMemoChanged = true;
        }

        DataService.updateSitesById(siteId, payload)
            .then(() => {
                toast.success("Memo updated successfully!");
                navigate(-1);
            })
            .catch(() => toast.error("Failed to update memo"))
            .finally(() => setBtnLoading(false));
    };

    const generatePreviewPdf = () => {
        if (!htmlContent) return;
        setPdfLoading(true);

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
                    ${htmlContent}
                </div>
            </div>
        `;

        const opt = {
            margin: [0.5, 0.5],
            filename: `${siteName || 'Memo'}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                logging: false,
                scrollY: 0,
                windowWidth: 800
            },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
            pagebreak: { mode: ['css', 'legacy'] }
        };

        html2pdf().set(opt).from(pdfHtml).save().then(() => setPdfLoading(false));
    };

    const setLink = useCallback(() => {
        const previousUrl = editor.getAttributes('link').href;
        const url = window.prompt('URL', previousUrl);

        if (url === null) {
            return;
        }

        if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }

        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }, [editor]);

    const ToolbarButton = ({ onClick, isActive, icon, label, disabled = false }) => (
        <Tooltip title={label}>
            <IconButton
                onClick={onClick}
                disabled={disabled}
                size="small"
                sx={{
                    borderRadius: '4px',
                    color: isActive ? '#fff' : 'inherit',
                    backgroundColor: isActive ? '#084e8a !important' : 'transparent',
                    '&:hover': { backgroundColor: isActive ? '#063d6b' : '#f0f0f0' }
                }}
            >
                <i className={`fas ${icon} fa-xs`} />
            </IconButton>
        </Tooltip>
    );

    if (loading) {
        return (
            <div style={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
                <Spinner />
            </div>
        );
    }

    return (
        <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
            <Sidebar isSidebarOpen={isSidebarOpen} />
            <div className="innerRight">
                <TopBar
                    title="Memo"
                    menu="Setup"
                    toggleSidebar={toggleSidebar}
                />
                <div className="officersSec">
                    <div className="row mb-4 align-items-center">
                        <div className="col-sm-6">
                            <h3 className="colorHeadThree mb-0">{siteName ? `Memo: ${siteName}` : "Edit Memo"}</h3>
                        </div>
                        <div className="col-sm-6 text-end">
                            <button className="btn btn-secondary me-2" onClick={() => navigate(-1)}>Back</button>
                            <button
                                className="btn btn-info me-2 text-white"
                                onClick={generatePreviewPdf}
                                disabled={!htmlContent || pdfLoading}
                            >
                                {pdfLoading ? <Spinner /> : <><i className="fas fa-file-pdf me-2" /> PDF Preview</>}
                            </button>
                            <button className="btn btn-primary" onClick={handleSave} disabled={btnLoading}>
                                {btnLoading ? <Spinner /> : "Update Memo"}
                            </button>
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded shadow-sm">
                        <div className="col-12">
                            <label className="form-label fw-bold mb-2">Editor Toolbar</label>
                            <div className="tiptap-toolbar border p-2 bg-light rounded-top d-flex flex-wrap gap-1 align-items-center">
                                <div className="btn-group border-end pe-1">
                                    <ToolbarButton label="Bold" icon="fa-bold" onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor?.isActive('bold')} />
                                    <ToolbarButton label="Italic" icon="fa-italic" onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor?.isActive('italic')} />
                                    <ToolbarButton label="Underline" icon="fa-underline" onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor?.isActive('underline')} />
                                    <ToolbarButton label="Strike" icon="fa-strikethrough" onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor?.isActive('strike')} />
                                    <ToolbarButton label="Code" icon="fa-code" onClick={() => editor.chain().focus().toggleCode().run()} isActive={editor?.isActive('code')} />
                                </div>

                                <div className="btn-group border-end px-1">
                                    <ToolbarButton label="Align Left" icon="fa-align-left" onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor?.isActive({ textAlign: 'left' })} />
                                    <ToolbarButton label="Align Center" icon="fa-align-center" onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor?.isActive({ textAlign: 'center' })} />
                                    <ToolbarButton label="Align Right" icon="fa-align-right" onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor?.isActive({ textAlign: 'right' })} />
                                    <ToolbarButton label="Justify" icon="fa-align-justify" onClick={() => editor.chain().focus().setTextAlign('justify').run()} isActive={editor?.isActive({ textAlign: 'justify' })} />
                                </div>

                                <div className="btn-group border-end px-1">
                                    <ToolbarButton label="H1" icon="fa-heading" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor?.isActive('heading', { level: 1 })} />
                                    <ToolbarButton label="H2" icon="fa-heading" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor?.isActive('heading', { level: 2 })} />
                                    <ToolbarButton label="Blockquote" icon="fa-quote-right" onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor?.isActive('blockquote')} />
                                    <ToolbarButton label="Horizontal Rule" icon="fa-minus" onClick={() => editor.chain().focus().setHorizontalRule().run()} />
                                </div>

                                <div className="btn-group border-end px-1">
                                    <ToolbarButton label="Bullet List" icon="fa-list-ul" onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor?.isActive('bulletList')} />
                                    <ToolbarButton label="Ordered List" icon="fa-list-ol" onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor?.isActive('orderedList')} />
                                    <ToolbarButton label="Task List" icon="fa-tasks" onClick={() => editor.chain().focus().toggleTaskList().run()} isActive={editor?.isActive('taskList')} />
                                </div>

                                <div className="btn-group border-end px-1">
                                    <ToolbarButton label="Link" icon="fa-link" onClick={setLink} isActive={editor?.isActive('link')} />
                                    <ToolbarButton label="Highlight" icon="fa-highlighter" onClick={() => editor.chain().focus().toggleHighlight().run()} isActive={editor?.isActive('highlight')} />
                                    <ToolbarButton label="Subscript" icon="fa-subscript" onClick={() => editor.chain().focus().toggleSubscript().run()} isActive={editor?.isActive('subscript')} />
                                    <ToolbarButton label="Superscript" icon="fa-superscript" onClick={() => editor.chain().focus().toggleSuperscript().run()} isActive={editor?.isActive('superscript')} />
                                </div>

                                <div className="btn-group border-end px-1">
                                    <input
                                        type="color"
                                        className="form-control form-control-color border-0 p-0 overflow-hidden"
                                        style={{ width: '24px', height: '24px', background: 'transparent' }}
                                        onInput={e => editor.chain().focus().setColor(e.target.value).run()}
                                        value={editor?.getAttributes('textStyle').color || '#000000'}
                                        title="Text Color"
                                    />
                                </div>

                                <div className="btn-group px-1">
                                    <ToolbarButton label="Insert Table" icon="fa-table" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
                                    {editor?.isActive('table') && (
                                        <>
                                            <ToolbarButton label="Add Row After" icon="fa-arrow-down" onClick={() => editor.chain().focus().addRowAfter().run()} />
                                            <ToolbarButton label="Add Col After" icon="fa-arrow-right" onClick={() => editor.chain().focus().addColumnAfter().run()} />
                                            <ToolbarButton label="Delete Table" icon="fa-trash-alt" onClick={() => editor.chain().focus().deleteTable().run()} />
                                        </>
                                    )}
                                </div>

                                <div className="btn-group ms-auto">
                                    <ToolbarButton label="Undo" icon="fa-undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor?.can().undo()} />
                                    <ToolbarButton label="Redo" icon="fa-redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor?.can().redo()} />
                                </div>
                            </div>

                            <div className="border border-top-0 rounded-bottom p-3 min-vh-50 bg-light tiptap-content-wrapper d-flex justify-content-center overflow-auto">
                                <div className="bg-white shadow-sm" style={{ width: '8.5in', maxWidth: '100%', minHeight: '11in', padding: '0.5in' }}>
                                    <EditorContent editor={editor} className="h-100" />
                                </div>
                            </div>
                            <style>{`
                 .ProseMirror { 
                   min-height: 10in; 
                   outline: 1px dashed rgba(255, 0, 0, 0.4);
                   background-image: linear-gradient(to bottom, transparent 959px, rgba(255, 0, 0, 0.4) 959px, rgba(255, 0, 0, 0.4) 960px, transparent 960px);
                   background-size: 100% 960px; /* 10 inches at 96 DPI is 960px */
                 }
                 .ProseMirror:focus { outline: none; }
                 /* Table Styles for Editor */
                 .ProseMirror table { border-collapse: collapse; table-layout: fixed; width: 100%; margin: 0; overflow: hidden; }
                 .ProseMirror td, .ProseMirror th { border: 2px solid #ced4da; box-sizing: border-box; min-width: 1em; padding: 3px 5px; position: relative; vertical-align: top; }
                 .ProseMirror th { background-color: #f1f3f5; font-weight: bold; text-align: left; }
                 .ProseMirror .selectedCell:after { background: rgba(200, 200, 255, 0.4); content: ""; left: 0; right: 0; top: 0; bottom: 0; pointer-events: none; position: absolute; z-index: 2; }
                 .ProseMirror .column-resize-handle { background-color: #adf; bottom: -2px; position: absolute; right: -2px; top: 0; width: 4px; }
                 .ProseMirror p { margin-bottom: 0; }
                 /* Task List Styles */
                 .ProseMirror ul[data-type="taskList"] { list-style: none; padding: 0; }
                 .ProseMirror ul[data-type="taskList"] li { display: flex; align-items: start; margin-bottom: 0.5rem; }
                 .ProseMirror ul[data-type="taskList"] li > label { flex: 0 0 auto; margin-right: 0.5rem; user-select: none; }
                 .ProseMirror ul[data-type="taskList"] li > div { flex: 1 1 auto; }
               `}</style>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Memo;