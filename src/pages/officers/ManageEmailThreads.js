import React, { useEffect, useState, useRef } from "react";
import DataService from "../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import Loader from "../../common/Loader";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import EmailThread from "../../components/EmailThread";
import SendEmailModal from "../../components/SendEmailModal";
import { TextField, Button, IconButton, Tooltip } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import ForumIcon from "@mui/icons-material/Forum";
import MailOutlineIcon from "@mui/icons-material/MailOutline";

const ManageEmailThreads = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showEmailThreadModal, setShowEmailThreadModal] = useState(false);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [selectedThread, setSelectedThread] = useState(null);
  const [deleteThread, setDeleteThread] = useState(null);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 15,
  });

  useEffect(() => {
    document.title = "Manage Email Threads || Officer Apps";
    window.scrollTo(0, 0);
    const queryParams = new URLSearchParams(window.location.search);
    const openId = queryParams.get("open");
    if (openId) {
      setSelectedThread({ _id: openId, thread: openId });
      setShowEmailThreadModal(true);
    }
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchThreads(1, searchTerm);
    }, 450);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const fetchThreads = (page = 1, search = searchTerm) => {
    setLoading(true);
    DataService.getEmailThreads(page, pagination.limit, search)
      .then((res) => {
        setData(res?.data?.data || []);
        setPagination({
          total: res?.data?.pagination?.total || (res?.data?.data || []).length,
          page: res?.data?.pagination?.page || page,
          limit: res?.data?.pagination?.limit || pagination.limit,
        });
      })
      .catch((err) => {
        console.error("Error fetching email threads", err);
        // Fallback mock data in case API is not fully deployed on backend yet
        if (!data.length) {
          setData([]);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleOpenThread = (thread) => {
    setSelectedThread(thread);
    setShowEmailThreadModal(true);
  };

  const handleDelete = (id) => {
    setLoading(true);
    DataService.deleteEmailThread(id)
      .then(() => {
        toast.success("Email thread deleted successfully");
        fetchThreads(pagination.page);
      })
      .catch((err) => {
        console.error("Error deleting email thread", err);
        const resMessage =
          (err.response && err.response.data && err.response.data.message) ||
          err.message ||
          err.toString();
        toast.error(resMessage);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const confirmDelete = (item) => {
    setDeleteThread(item);
  };

  const cancelDelete = () => {
    setDeleteThread(null);
  };

  const executeDelete = () => {
    if (deleteThread) {
      handleDelete(deleteThread.thread || deleteThread._id);
      setDeleteThread(null);
    }
  };

  const handlePageChange = (newPage) => {
    fetchThreads(newPage);
  };

  const filteredData = data;

  const getRecipientEmail = (item) => {
    if (item.recipientEmail) return item.recipientEmail;
    if (Array.isArray(item.participants)) {
      const external = item.participants.find(
        (p) =>
          p &&
          !p.toLowerCase().includes("teamsupport@") &&
          !p.toLowerCase().endsWith("@securitybasegroup.com"),
      );
      return external || item.participants[0] || "";
    }
    if (Array.isArray(item.to)) return item.to.join(", ");
    return item.to || "";
  };

  return (
    <div
      className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
    >
      <Sidebar isSidebarOpen={isSidebarOpen} />
      <div className="innerRight">
        <TopBar title="Manage Email Threads" toggleSidebar={toggleSidebar} />
        <div className="officersSec">
          <div className="row align-items-center mb-3 gy-2">
            <div className="col-12 col-md-5">
              <h3 className="colorHeadThree mb-0">Manage Email Threads</h3>
            </div>
            <div className="col-12 col-md-7 text-md-right d-flex flex-wrap justify-content-start justify-content-md-end align-items-center gap-2 mt-2 mt-md-0">
              <TextField
                label="Search by recipient or subject"
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ width: { xs: "100%", sm: 260 }, backgroundColor: "white" }}
              />
              <button
                className="btn btn-primary d-flex align-items-center gap-2"
                onClick={() => setShowComposeModal(true)}
              >
                <MailOutlineIcon sx={{ fontSize: 18 }} /> Compose Email
              </button>
            </div>
          </div>

          <div className="tableScroller">
            <table className="table table-striped table-bordered">
              <thead style={{ whiteSpace: "nowrap" }}>
                <tr style={{ background: "#084E8A", color: "#fff" }}>
                  <th scope="col">Recipient Email</th>
                  <th scope="col">Subject</th>
                  <th scope="col">Last Message Date</th>
                  <th scope="col" className="text-center" style={{ width: "150px" }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody style={{ whiteSpace: "nowrap" }}>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="text-center py-4">
                      <Loader />
                    </td>
                  </tr>
                ) : filteredData && filteredData.length > 0 ? (
                  filteredData.map((item, i) => (
                    <tr key={item._id || i}>
                      <td>
                        <p className="tData fw-bold">{getRecipientEmail(item)}</p>
                      </td>
                      <td>
                        <p className="tData">{item.subject || "(No Subject)"}</p>
                      </td>
                      <td>
                        <p className="tData text-muted">
                          {item.lastMessageAt || item.updatedAt || item.createdAt
                            ? moment(item.lastMessageAt || item.updatedAt || item.createdAt).format("MMM D, YYYY [at] h:mm A")
                            : ""}
                        </p>
                      </td>
                      <td className="text-center">
                        <div className="d-flex gap-2 justify-content-center">
                          <button
                            className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                            onClick={() => handleOpenThread(item)}
                            title="Open Conversation"
                            style={{ padding: "4px 10px", fontSize: "12px" }}
                          >
                            <ForumIcon sx={{ fontSize: 14 }} /> Open Thread
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => confirmDelete(item)}
                            title="Delete"
                            style={{ padding: "4px 8px" }}
                          >
                            <DeleteIcon sx={{ fontSize: 14 }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="text-center py-4 text-muted">
                      No email threads found. Click "Compose Email" to start a new thread.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {pagination.total > pagination.limit && (
            <div className="d-flex justify-content-center mt-3 gap-2 align-items-center">
              <button
                className="btn btn-sm btn-outline-primary"
                disabled={pagination.page === 1}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                Previous
              </button>
              <span style={{ fontSize: "14px", fontWeight: "600" }}>
                Page {pagination.page} of {Math.ceil(pagination.total / pagination.limit)}
              </span>
              <button
                className="btn btn-sm btn-outline-primary"
                disabled={
                  pagination.page >= Math.ceil(pagination.total / pagination.limit)
                }
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reply/History Thread modal */}
      {showEmailThreadModal && selectedThread && (
        <EmailThread
          contextId={selectedThread.thread || selectedThread._id}
          contextModel="Individual"
          recipientEmail={getRecipientEmail(selectedThread)}
          show={showEmailThreadModal}
          onHide={() => {
            setShowEmailThreadModal(false);
            setSelectedThread(null);
            fetchThreads(pagination.page);
          }}
          notificationLinkType="Individual"
        />
      )}

      {/* Compose Email Modal */}
      {showComposeModal && (
        <SendEmailModal
          show={showComposeModal}
          onHide={() => setShowComposeModal(false)}
          contextId=""
          contextModel="Individual"
          recipientEmail=""
          isToEditable={true}
          onEmailSent={() => {
            setShowComposeModal(false);
            fetchThreads(1);
          }}
          notificationLinkType="Individual"
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteThread && (
        <div className="main_email_outer" style={{ zIndex: 1050 }}>
          <div className="delete_div_a" data-aos="zoom-in">
            <div className="delete_div">
              <i
                id="exclamation_sign"
                className="fas fa-exclamation-triangle"
                style={{ color: "#dc3545" }}
              ></i>
              <h3>Are you sure?</h3>
              <p>
                This action will delete all conversation history for this thread.
                <br />
                You won't be able to revert this!
              </p>
              <div className="button_div mt-3">
                <button
                  onClick={executeDelete}
                  type="button"
                  className="btn btn-danger me-2"
                >
                  Yes, delete it
                </button>
                <button
                  onClick={cancelDelete}
                  type="button"
                  className="btn btn-outline-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageEmailThreads;
