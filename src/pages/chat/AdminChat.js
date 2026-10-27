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
import DoneAllIcon from "@mui/icons-material/DoneAll";
import DoneIcon from "@mui/icons-material/Done";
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

const SOCKET_SERVER_URL = "https://sbg.ingenioushitech.com/";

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
    const [unreadCounts, setUnreadCounts] = useState({});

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
    const selectedOfficerRef = useRef(null); // Track selected officer for socket
    const officersRef = useRef([]);

    useEffect(() => {
        officersRef.current = officers;
    }, [officers]);

    useEffect(() => {
        if ("Notification" in window) {
            Notification.requestPermission();
        }
    }, []);

    const showNotification = (title, body) => {
        if ("Notification" in window && Notification.permission === "granted" && !document.hasFocus()) {
            try {
                const notification = new Notification(title, {
                    body: body,
                    icon: "/favicon.ico" // You can change this to a specific chat icon if available
                });
                notification.onclick = () => {
                    window.focus();
                };
            } catch (err) {
                console.error("Error showing notification:", err);
            }
        }
    };

    useEffect(() => {
        selectedOfficerRef.current = selectedOfficer;
    }, [selectedOfficer]);

    useEffect(() => {
        const user = AuthService.getCurrentUser();
        if (user) {
            setCurrentUser(user);
        }

        fetchOfficers();

        socketRef.current = io(SOCKET_SERVER_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
        });

        socketRef.current.on("connect", () => {
            const rawUserId = user?.id || user?._id || Date.now();
            socketRef.current.emit("admin-chat-join", rawUserId);

            setTimeout(() => {
                socketRef.current.emit("officer-chat-join", rawUserId);
            }, 1000);
        });

        socketRef.current.on("disconnect", () => setSocketConnected(false));

        socketRef.current.on("active-officers-list", (data) => {
            const activeIds = data.map(o => o.officerId || o._id);
            setActiveOfficers(activeIds);
        });

        socketRef.current.on("receive-officer-message", (payload) => {
            setMessages((prev) => {
                return [...prev, { ...payload, createdAt: payload.createdAt || new Date().toISOString() }];
            });

            // Trigger notification
            const senderId = payload.from?._id || payload.from;
            const officer = officersRef.current.find(o => (o._id === senderId || o.id === senderId));
            const senderName = officer ? `${officer.firstName} ${officer.lastName}` : "New Message";
            showNotification(senderName, payload.message || "Sent a message");

            // Update Unread Counts if not active chat
            const currentOfficer = selectedOfficerRef.current;
            const isCurrentlySelected = currentOfficer && (currentOfficer._id === senderId || currentOfficer.id === senderId);

            if (!isCurrentlySelected) {
                setUnreadCounts((prev) => ({
                    ...prev,
                    [senderId]: (prev[senderId] || 0) + 1
                }));
            }

            if (isCurrentlySelected) {
                const adminId = user?.id || user?._id;
                socketRef.current.emit("mark-messages-read", {
                    fromUserId: senderId,
                    toUserId: adminId
                });
            }
        });

        socketRef.current.on("admin-message-sent", (payload) => {
        });

        socketRef.current.on("receive-officer-file", (payload) => {
            setMessages((prev) => [
                ...prev,
                { ...payload, createdAt: payload.createdAt || new Date().toISOString() }
            ]);

            // Trigger notification
            const senderId = payload.from?._id || payload.from;
            const officer = officersRef.current.find(o => (o._id === senderId || o.id === senderId));
            const senderName = officer ? `${officer.firstName} ${officer.lastName}` : "New Message";
            showNotification(senderName, "Sent a file");

            // Update Unread Counts if not active chat
            const currentOfficer = selectedOfficerRef.current;
            const isCurrentlySelected = currentOfficer && (currentOfficer._id === senderId || currentOfficer.id === senderId);

            if (!isCurrentlySelected) {
                setUnreadCounts((prev) => ({
                    ...prev,
                    [senderId]: (prev[senderId] || 0) + 1
                }));
            }

            if (isCurrentlySelected) {
                const adminId = user?.id || user?._id;
                socketRef.current.emit("mark-messages-read", {
                    fromUserId: senderId,
                    toUserId: adminId
                });
            }
        });

        socketRef.current.on("admin-file-sent", (payload) => {
        });

        // Listen for message read status
        socketRef.current.on("messages-read", ({ from, to }) => {
            setMessages((prev) =>
                prev.map((msg) => {
                    const msgToId = msg.to?._id || msg.to;
                    if (msgToId === to) {
                        return { ...msg, isRead: true };
                    }
                    return msg;
                })
            );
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
            const response = await DataService.getOfficers({ dropdown: true });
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
        const officerId = officer._id || officer.id;
        setSelectedOfficer(officer);

        // Reset unread count for this officer
        setUnreadCounts((prev) => ({
            ...prev,
            [officerId]: 0
        }));

        // Mark messages as read immediately
        if (currentUser && officer) {
            const adminId = currentUser._id || currentUser.id;

            // Emit mark-messages-read
            // I am reading messages FROM Officer.
            // Payload expects { fromUserId: SENDER, toUserId: RECEIVER (Me) }
            socketRef.current.emit("mark-messages-read", {
                fromUserId: officerId,
                toUserId: adminId
            });
        }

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
    // Sorting is now dynamic based on unread counts and online status
    const filteredOfficers = officers
        .filter((officer) => {
            const name = `${officer.firstName} ${officer.lastName}`.toLowerCase();
            return name.includes(searchTerm.toLowerCase());
        })
        .sort((a, b) => {
            const idA = a._id || a.id;
            const idB = b._id || b.id;
            const countA = unreadCounts[idA] || 0;
            const countB = unreadCounts[idB] || 0;

            // 1. Sort by Unread Count (descending)
            if (countB !== countA) return countB - countA;

            // 2. Sort by Online Status
            const onlineA = activeOfficers.includes(idA);
            const onlineB = activeOfficers.includes(idB);
            if (onlineA !== onlineB) return onlineB ? 1 : -1;

            return 0;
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
                                            <div className="d-flex justify-content-between align-items-center">
                                                <h6 className="mb-0" style={{ fontSize: 15 }}>
                                                    {officer.firstName} {officer.lastName}
                                                </h6>
                                                {unreadCounts[officerId] > 0 && (
                                                    <Badge
                                                        badgeContent={unreadCounts[officerId]}
                                                        color="error"
                                                        sx={{ ml: 1 }}
                                                    />
                                                )}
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
                                                <div className="message-meta d-flex justify-content-end align-items-center gap-1" style={{ marginTop: '4px' }}>
                                                    <span className="message-time" style={{ fontSize: '10px', color: '#999' }}>
                                                        {moment(msg?.createdAt).fromNow()}
                                                    </span>
                                                    {isAdmin && (
                                                        msg.isRead ?
                                                            <DoneAllIcon sx={{ fontSize: 16, color: '#34b7f1' }} /> :
                                                            <DoneAllIcon sx={{ fontSize: 16, color: 'grey' }} />
                                                    )}
                                                </div>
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
