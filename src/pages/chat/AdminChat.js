import React, { useState, useEffect, useRef } from "react";
import {
    TextField,
    IconButton,
    Avatar,
    Badge,
    InputAdornment,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import SearchIcon from "@mui/icons-material/Search";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import InsertEmoticonIcon from "@mui/icons-material/InsertEmoticon";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import CloseIcon from "@mui/icons-material/Close";
import DescriptionIcon from "@mui/icons-material/Description";
import EmojiPicker from "emoji-picker-react";
import io from "socket.io-client";
import moment from "moment";
import DataService from "../../services/data.service";
import AuthService from "../../services/auth.service";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import "./AdminChat.css";

const SOCKET_SERVER_URL = "https://sbgbackend.ingenioushitech.site/";

const AdminChat = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [officers, setOfficers] = useState([]);
    const [activeOfficers, setActiveOfficers] = useState([]);
    const [selectedOfficer, setSelectedOfficer] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [showPicker, setShowPicker] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    const onEmojiClick = (emojiObject) => {
        setNewMessage((prev) => prev + emojiObject.emoji);
        setShowPicker(false);
    };
    const [socketConnected, setSocketConnected] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [loadingHistory, setLoadingHistory] = useState(false);

    const socketRef = useRef();
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        const user = AuthService.getCurrentUser();
        if (user) {
            setCurrentUser(user);
        }

        fetchOfficers();

        // Socket Connection
        const token = AuthService.getCurrentUserTokken();
        socketRef.current = io(SOCKET_SERVER_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
            query: { token }
        });

        socketRef.current.on("connect", () => {
            console.log("🔌 Admin Socket Connected:", socketRef.current.id);
            setSocketConnected(true);
            const rawUserId = user?.id || user?._id || Date.now();
            console.log("📤 Admin joining with ID:", rawUserId);
            socketRef.current.emit("admin-chat-join", rawUserId);
        });

        socketRef.current.on("disconnect", () => setSocketConnected(false));

        // Listen for active officers list
        socketRef.current.on("active-officers-list", (data) => {
            console.log("🌐 Active Officers List received (full data):", JSON.stringify(data));
            const activeIds = data.map(o => o.officerId || o._id);
            console.log("📍 Active Officer IDs extracted:", activeIds);
            setActiveOfficers(activeIds);
        });

        // Listen for incoming messages
        socketRef.current.on("receive-officer-message", (payload) => {
            console.log("📩 Admin received officer message:", payload);
            setMessages((prev) => {
                return [...prev, { ...payload, createdAt: payload.createdAt || new Date().toISOString() }];
            });
        });

        socketRef.current.on("admin-message-sent", (payload) => {
            console.log("✅ Admin message send confirmed by server:", payload);
        });

        // Listen for incoming files
        socketRef.current.on("receive-officer-file", (payload) => {
            console.log("📩 Admin received officer FILE:", payload);
            setMessages((prev) => [
                ...prev,
                { ...payload, createdAt: payload.createdAt || new Date().toISOString() }
            ]);
        });

        socketRef.current.on("admin-file-sent", (payload) => {
            console.log("✅ Admin FILE send confirmed:", payload);
        });

        handleResize();
        window.addEventListener("resize", handleResize);

        return () => {
            if (socketRef.current) socketRef.current.disconnect();
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Fetch Officers
    const fetchOfficers = async () => {
        try {
            const response = await DataService.getOfficers();
            const officersList = response.data?.data || response.data?.officers || [];
            setOfficers(officersList);
        } catch (error) {
            console.error("Error fetching officers:", error);
        }
    };

    const handleResize = () => {
        if (window.innerWidth < 768) setIsSidebarOpen(false);
    };

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const handleOfficerClick = async (officer) => {
        setSelectedOfficer(officer);
        // Fetch History
        if (currentUser) {
            setLoadingHistory(true);
            try {
                const officerId = officer._id || officer.id;
                const adminId = currentUser._id || currentUser.id;
                const res = await DataService.getChatHistory(adminId, officerId);

                if (res.data) {
                    // Determine structure. Assuming array of messages.
                    setMessages(res.data.messages || res.data || []);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoadingHistory(false);
            }
        }
    };

    const handleSendMessage = () => {
        if (!newMessage.trim() || !selectedOfficer || !currentUser) return;

        const officerId = selectedOfficer._id || selectedOfficer.id;
        const adminId = currentUser._id || currentUser.id;

        const payload = {
            message: newMessage,
            from: { _id: adminId },
            to: { _id: officerId },
            createdAt: new Date().toISOString()
        };

        console.log("📤 Admin sending message to:", officerId, "payload:", { officerId, adminId, message: newMessage });
        // Emit socket event
        socketRef.current.emit("admin-send-message", {
            officerId,
            adminId,
            message: newMessage
        });

        // Optimistic UI update
        setMessages((prev) => [...prev, payload]);
        setNewMessage("");
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSendFile = async () => {
        if (!selectedFile || !selectedOfficer || !currentUser) return;

        setIsUploading(true);
        const officerId = selectedOfficer._id || selectedOfficer.id;
        const adminId = currentUser._id || currentUser.id;

        try {
            const formData = new FormData();
            formData.append("file", selectedFile);

            // 1. Upload API
            const res = await DataService.uploadChatFile(formData);
            const fileUrl = res.data?.url || res.data?.fileUrl; // Adjust based on actual API response

            if (fileUrl) {
                const payload = {
                    file: fileUrl,  // This matches backend requirement
                    from: { _id: adminId },
                    to: { _id: officerId },
                    createdAt: new Date().toISOString()
                };

                // 2. Socket Emit
                socketRef.current.emit("admin-send-file", {
                    officerId,
                    adminId,
                    file: fileUrl
                });

                // Optimistic UI
                setMessages((prev) => [...prev, payload]);
                handleClosePreview();
            }
        } catch (err) {
            console.error("File upload failed:", err);
            alert("Failed to send file.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleClosePreview = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    // Helper to determine file type
    const filteredOfficers = officers.filter((officer) => {
        const name = `${officer.firstName} ${officer.lastName}`.toLowerCase();
        return name.includes(searchTerm.toLowerCase());
    });

    const getFileType = (fileUrlOrName) => {
        if (!fileUrlOrName) return 'unknown';
        const lower = fileUrlOrName.toLowerCase();
        if (lower.match(/\.(jpeg|jpg|gif|png|webp)$/)) return 'image';
        if (lower.match(/\.(mp4|webm|ogg|mov)$/)) return 'video';
        if (lower.match(/\.(pdf)$/)) return 'pdf';
        return 'file';
    };

    const renderMessageContent = (msg) => {
        if (msg.file) {
            const type = getFileType(msg.file);

            if (type === 'image') {
                return (
                    <div style={{ maxWidth: '250px' }}>
                        <img
                            src={msg.file}
                            alt="attachment"
                            style={{ width: '100%', borderRadius: '8px', cursor: 'pointer' }}
                            onClick={() => window.open(msg.file, '_blank')}
                        />
                    </div>
                );
            }

            if (type === 'video') {
                return (
                    <div style={{ maxWidth: '300px' }}>
                        <video controls style={{ width: '100%', borderRadius: '8px' }}>
                            <source src={msg.file} />
                            Your browser does not support the video tag.
                        </video>
                    </div>
                );
            }

            if (type === 'pdf') {
                return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '5px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
                        <DescriptionIcon sx={{ color: '#E15759', fontSize: 40 }} />
                        <div>
                            <div style={{ fontWeight: 500, fontSize: '13px' }}>Document.pdf</div>
                            <a href={msg.file} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline', fontSize: '12px' }}>
                                View PDF
                            </a>
                        </div>
                    </div>
                );
            }

            return (
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <DescriptionIcon />
                    <a href={msg.file} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
                        Download File
                    </a>
                </div>
            );
        }
        return msg.message;
    };

    const renderPreview = () => {
        if (!selectedFile) return null;

        if (selectedFile.type.startsWith('image/')) {
            return <img src={previewUrl} alt="Preview" style={{ width: '100%', borderRadius: '8px', objectFit: 'contain', maxHeight: '300px' }} />;
        }

        if (selectedFile.type.startsWith('video/')) {
            return (
                <video controls style={{ width: '100%', borderRadius: '8px', maxHeight: '300px' }}>
                    <source src={previewUrl} />
                </video>
            );
        }

        if (selectedFile.type === 'application/pdf') {
            return (
                <div className="text-center p-4" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px dashed #ccc' }}>
                    <DescriptionIcon sx={{ fontSize: 60, color: '#E15759', mb: 1 }} />
                    <p className="mb-0 font-weight-bold">{selectedFile.name}</p>
                    <small className="text-muted">PDF Document</small>
                </div>
            );
        }

        return (
            <div className="text-center p-4" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px dashed #ccc' }}>
                <DescriptionIcon sx={{ fontSize: 60, color: '#6c757d', mb: 1 }} />
                <p className="mb-0">{selectedFile.name}</p>
            </div>
        );
    };

    return (
        <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
            <Sidebar isSidebarOpen={isSidebarOpen} />
            <div className="innerRight">
                <TopBar title="Chat" toggleSidebar={toggleSidebar} />

                <div className="chat-container">
                    {/* Chat Sidebar */}
                    <div className="chat-sidebar">
                        <div className="sidebar-header">
                            <TextField
                                fullWidth
                                placeholder="Search or start new chat"
                                variant="outlined"
                                size="small"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon color="action" />
                                        </InputAdornment>
                                    ),
                                    style: { borderRadius: 20, backgroundColor: '#f0f2f5' }
                                }}
                            />
                        </div>
                        <div className="officer-list">
                            {filteredOfficers.map((officer) => {
                                const officerId = officer._id || officer.id;
                                const isOnline = activeOfficers.includes(officerId);
                                const isSelected = selectedOfficer && (selectedOfficer._id === officerId);

                                return (
                                    <div
                                        key={officerId}
                                        className={`officer-item p-3 d-flex align-items-center ${isSelected ? 'active' : ''}`}
                                        onClick={() => handleOfficerClick(officer)}
                                        style={{ cursor: 'pointer', borderBottom: '1px solid #f0f2f5' }}
                                    >
                                        <div style={{ position: 'relative', marginRight: 15 }}>
                                            <Avatar src={officer.profileImage} alt={officer.firstName}>
                                                {officer.firstName?.charAt(0)}
                                            </Avatar>
                                            {isOnline && (
                                                <span style={{
                                                    position: 'absolute',
                                                    bottom: 0,
                                                    right: 0,
                                                    width: 12,
                                                    height: 12,
                                                    backgroundColor: '#25d366',
                                                    borderRadius: '50%',
                                                    border: '2px solid white'
                                                }} />
                                            )}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div className="d-flex justify-content-between">
                                                <h6 className="mb-0" style={{ fontSize: 15 }}>
                                                    {officer.firstName} {officer.lastName}
                                                </h6>
                                                {/* Optional: Last message time */}
                                            </div>
                                            <p className="mb-0 text-muted small text-truncate">
                                                {officer.role || 'Officer'}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Chat Window */}
                    <div className="chat-window">
                        {selectedOfficer ? (
                            <>
                                {/* Header */}
                                <div className="chat-header">
                                    <Avatar src={selectedOfficer.profileImage} sx={{ mr: 2 }}>
                                        {selectedOfficer.firstName?.charAt(0)}
                                    </Avatar>
                                    <div>
                                        <h6 className="mb-0">{selectedOfficer.firstName} {selectedOfficer.lastName}</h6>
                                        <small className="text-muted">
                                            {activeOfficers.includes(selectedOfficer._id || selectedOfficer.id) ?
                                                <span className="text-success">● Online</span> :
                                                'Offline'
                                            }
                                        </small>
                                    </div>
                                    <div style={{ marginLeft: 'auto' }}>
                                        {/* <IconButton><SearchIcon /></IconButton>
                                        <IconButton><MoreVertIcon /></IconButton> */}
                                    </div>
                                </div>

                                {/* Messages */}
                                <div className="messages-container">
                                    {loadingHistory && (
                                        <div className="text-center mt-3">
                                            <CircularProgress size={24} />
                                        </div>
                                    )}

                                    {!loadingHistory && messages.map((msg, index) => {
                                        const getMsgId = (field) => {
                                            if (!field) return null;
                                            if (typeof field === 'string') return field;
                                            return field._id || field.id;
                                        };

                                        const fromId = getMsgId(msg.from);
                                        const toId = getMsgId(msg.to);
                                        const officerId = selectedOfficer._id || selectedOfficer.id;
                                        const currentUserId = currentUser?._id || currentUser?.id;

                                        const isRelated = (fromId === officerId) || (toId === officerId);
                                        if (!isRelated) return null;

                                        const isAdmin = fromId === currentUserId;

                                        return (
                                            <div
                                                key={index}
                                                className={`message-bubble ${isAdmin ? 'outgoing' : 'incoming'}`}
                                            >
                                                {renderMessageContent(msg)}
                                                <span className="message-time">
                                                    {moment(msg?.createdAt).fromNow()}
                                                </span>
                                            </div>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Input Area */}
                                <div className="chat-input-area" style={{ position: 'relative' }}>
                                    {showPicker && (
                                        <div style={{ position: 'absolute', bottom: '60px', left: '10px', zIndex: 100 }}>
                                            <EmojiPicker onEmojiClick={onEmojiClick} />
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        hidden
                                        ref={fileInputRef}
                                        onChange={handleFileSelect}
                                    />
                                    <IconButton onClick={() => fileInputRef.current?.click()}>
                                        <AttachFileIcon />
                                    </IconButton>
                                    <IconButton onClick={() => setShowPicker(val => !val)}>
                                        <InsertEmoticonIcon />
                                    </IconButton>
                                    <TextField
                                        fullWidth
                                        placeholder="Type a message"
                                        variant="outlined"
                                        size="small"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        sx={{
                                            backgroundColor: '#fff',
                                            borderRadius: 1,
                                            '& fieldset': { border: 'none' }
                                        }}
                                    />
                                    <IconButton
                                        color="primary"
                                        onClick={handleSendMessage}
                                        disabled={!newMessage.trim()}
                                    >
                                        <SendIcon />
                                    </IconButton>
                                </div>
                            </>
                        ) : (
                            <div className="d-flex flex-column align-items-center justify-content-center h-100 text-muted">
                                <img
                                    src="https://img.freepik.com/free-vector/typing-concept-illustration_114360-3581.jpg"
                                    alt="Select Chat"
                                    style={{ maxWidth: '300px', opacity: 0.8 }}
                                />
                                <h5 className="mt-3">Select an officer to start chatting</h5>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* File Preview Modal with Fixed Width */}
            <Dialog
                open={!!selectedFile}
                onClose={handleClosePreview}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    style: { width: '500px', maxWidth: '95%' }
                }}
            >
                <DialogTitle>Send File</DialogTitle>
                <DialogContent dividers>
                    {renderPreview()}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClosePreview}>Cancel</Button>
                    <Button onClick={handleSendFile} disabled={isUploading} variant="contained">
                        {isUploading ? <CircularProgress size={24} /> : "Send"}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default AdminChat;
